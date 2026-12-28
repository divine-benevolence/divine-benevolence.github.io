#!/usr/bin/env python3
"""Builds the word counter step by step with Cargo and writes what the terminal said to ../words.js.

    python3 record_words.py [--check]     --check also runs clippy, the Python versions and pytest-style tests

Cargo's own progress lines (Compiling, Finished, Running) and times are left out."""
import json, pathlib, re, subprocess, sys, tempfile
from words import STEPS, STORY

NOISE = re.compile(r"^\s*(Compiling|Finished|Running|Locking|Updating|Downloading|Downloaded|Adding|Blocking|Warning|Features|\+ |- |Doc-tests).*\n?", re.M)
SLOT = re.compile(r"⟦(.*?)¦(.*?)⟧", re.S)


def sh(cmd, cwd):
    r = subprocess.run(cmd, cwd=cwd, shell=True, text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    return r.returncode, r.stdout


def clean(s):
    s = NOISE.sub("", s)
    s = re.sub(r"; finished in [\d.]+s", "", s)
    s = re.sub(r"thread '(.*?)' \(\d+\)", r"thread '\1'", s)
    s = re.sub(r"\n?note: run with `RUST_BACKTRACE=1`.*", "", s)
    s = re.sub(r"\nerror: test failed, to rerun pass.*", "", s)
    return re.sub(r"\n{3,}", "\n\n", s).strip("\n")


FILES = ("Cargo.toml", "Cargo.lock", "src/main.rs", ".gitignore")
TOUR = ["cargo new words", "cargo run", "cargo check", "cargo test", "cargo fmt", "cargo clippy", "cargo add itertools",
        "cargo build --release"]


def tour():
    """The Cargo section: one project, eight commands, with the files each one leaves behind."""
    out = []
    with tempfile.TemporaryDirectory() as d:
        w = pathlib.Path(d, "words")
        for cmd in TOUR:
            code, said = sh(cmd, w if w.exists() else d)
            assert code == 0, said
            said = re.sub(r"(Compiling|Checking|Finished)", r"\1", said.replace(str(w), "~/words"))
            said = re.sub(r"^ *(Updating|Locking|Downloading|Downloaded).*\n", "", said, flags=re.M)
            files = {f: (w / f).read_text() for f in FILES if (w / f).exists()}
            built = [p for p in ("target/debug/words", "target/release/words") if (w / p).exists()]
            out.append(dict(cmd=cmd, out=said.rstrip("\n"), files=files, built=built))
    return out


def pyclean(s, folder):
    s = re.sub(r"\x1b\[[\d;]*m", "", s).replace(str(folder) + "/", "")
    return re.sub(r" in [\d.]+s", "", s).strip("\n")


def main():
    out, check = [], "--check" in sys.argv
    with tempfile.TemporaryDirectory() as d:
        code, said = sh("cargo new words", d)
        w, py = pathlib.Path(d, "words"), pathlib.Path(d, "py")
        py.mkdir()
        assert (w / "src/main.rs").read_text().strip() == STEPS[0]["rust"]["src/main.rs"], "cargo's first program has changed"
        for p in (w, py):
            (p / "story.txt").write_text(STORY)
        for s in STEPS:
            for cmd in s["add"]:
                code, said = sh(cmd, w)
                assert code == 0, said
            choices = (0, 1) if any(SLOT.search(t) for t in s["rust"].values()) else (0,)
            runs = []
            for c in choices:
                for folder, files in ((w, s["rust"]), (py, s["python"])):
                    for f, text in files.items():
                        (folder / f).write_text(SLOT.sub(lambda m: m.group(c + 1), text) + "\n")
                code, said = sh("cargo build", w)
                assert code == 0 and "warning" not in said, said
                if check:
                    code, said = sh("cargo clippy --all-targets -- -D warnings && cargo fmt --check", w)
                    assert code == 0, said
                rust = [dict(cmd=x, out=clean(sh(x, w)[1])) for x in s["run"]]
                python = [dict(cmd=x, out=pyclean(sh(re.sub(r"^python ", "python3.13 ", x), py)[1], py)) for x in s["pyrun"]]
                runs.append(dict(rust=rust, python=python))
            out.append(dict(id=s["id"], python=s["python"], rust=s["rust"], add=s["add"], runs=runs))
        code, said = sh("cargo build --release && ls -l target/release/words", w)
        size = int(said.split()[-5])
        if "--time" in sys.argv:
            timing(w, py)
    data = dict(tour=tour(), story=STORY, steps=out, size=size)
    pathlib.Path(__file__).parent.parent.joinpath("words.js").write_text(
        "/* Written by programs/record_words.py: what the terminal really said. */\nconst WORDS = "
        + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("size", size)


def timing(w, py):
    """The finished word counter against the Python one, on 50 MB of made-up text: best of three."""
    import random, time
    random.seed(1)
    vocab = ["".join(random.choice("abcdefghijklmnopqrstuvwxyz") for _ in range(random.randint(2, 10))) for _ in range(20000)]
    text = " ".join(random.choices(vocab, weights=[1 / (i + 1) for i in range(20000)], k=8_000_000))
    (w / "big.txt").write_text(text)
    print("MB", len(text) / 1e6)
    said = []
    for name, cmd in (("rust", f"{w}/target/release/words {w}/big.txt"), ("python", f"python3.13 {py}/words.py {w}/big.txt")):
        best = min(clock(time, cmd, py) for _ in range(3))
        said.append(sh(cmd, py)[1].strip())
        print(name, round(best, 3), "s")
    assert said[0] == said[1], said


def clock(time, cmd, cwd):
    t = time.perf_counter()
    sh(cmd, cwd)
    return time.perf_counter() - t


if __name__ == "__main__":
    main()
