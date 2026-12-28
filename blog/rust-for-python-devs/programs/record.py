#!/usr/bin/env python3
"""Compiles and runs every program of the post and writes what happened to ../verdicts.js.

    python3 record.py

Needs rustc, python3.13 and, for the threads, python3.14t (uv python install 3.13 3.14t)."""
import itertools, json, pathlib, re, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from programs import PROGRAMS

RUSTC = ["rustc", "--edition", "2024", "-O", "-A", "warnings"]
SLOT = re.compile(r"⟦(.*?)⟧", re.S)


def run(cmd, cwd):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=120)


def versions(rust):
    """Every way to fill the slots, as (key, source). Key "02" is choice 0 in the first slot, 2 in the second."""
    parts = SLOT.split(rust)
    slots = [p.split("¦") for p in parts[1::2]]
    for choice in itertools.product(*(range(len(s)) for s in slots)):
        filled = [slots[i][c] + parts[2 * i + 2] for i, c in enumerate(choice)]
        yield "".join(map(str, choice)), parts[0] + "".join(filled)


def build(job):
    program, key, source = job
    name = program["id"] + ".rs"
    with tempfile.TemporaryDirectory() as d:
        pathlib.Path(d, name).write_text(source + "\n")
        r = run([*RUSTC, "--error-format=json", "-o", "prog", name], d)
        if r.returncode:
            found = [json.loads(line) for line in r.stderr.splitlines() if line.startswith("{")]
            found = [m for m in found if m.get("level") == "error" and m.get("spans")]
            lines = sorted({s["line_start"] for m in found for s in m["spans"] if s["is_primary"]})
            return dict(is_="no", code=found[0]["code"]["code"], says=found[0]["message"], lines=lines,
                        full="\n\n".join(m["rendered"].rstrip() for m in found))
        r = run(["./prog"], d)
        out = r.stdout.rstrip("\n")
        if r.returncode:
            panic = re.sub(r"^thread .*? panicked at (.*?):\n", r"panicked at \1: ", r.stderr.strip()).split("\nnote:")[0]
            return dict(is_="crash", out=out, says=panic, exit=r.returncode)
        return dict(is_="right" if out in program["right"] else "wrong", out=out)


def main():
    jobs = [(p, k, s) for p in PROGRAMS for k, s in versions(p["rust"])]
    with ThreadPoolExecutor(4) as pool:
        built = list(pool.map(build, jobs))
    data = {}
    for p in PROGRAMS:
        with tempfile.TemporaryDirectory() as d:
            pathlib.Path(d, p["id"] + ".py").write_text(p["python"] + "\n")
            times = 3 if p["id"] == "hits" else 1
            runs = [run([p["interpreter"], p["id"] + ".py"], d) for _ in range(times)]
        assert all(r.returncode == 0 and not r.stderr for r in runs), p["id"]
        version = run([p["interpreter"], "-c", "import sys; print(sys.version.split()[0])"], ".").stdout.strip()
        data[p["id"]] = dict(python=p["python"], rust=p["rust"], out="\n".join(r.stdout.rstrip("\n") for r in runs),
                             version=version, ask=p["ask"], guesses=p["guesses"], answer=p["answer"], versions={})
    for (p, key, _), v in zip(jobs, built):
        data[p["id"]]["versions"][key] = {k.rstrip("_"): x for k, x in v.items()}
    rustc = run(["rustc", "--version"], ".").stdout.split()[1]
    text = json.dumps(dict(rustc=rustc, programs=data), ensure_ascii=False, separators=(",", ":"))
    pathlib.Path(__file__).parent.parent.joinpath("verdicts.js").write_text(
        "/* Written by programs/record.py: what rustc and Python really said. */\nconst VERDICTS = " + text + ";\n")
    for id, d in data.items():
        print(f"{id:11}", " ".join(f"{k}:{v['is']}" for k, v in d["versions"].items()), "|", repr(d["out"]))
    kinds = [v["is"] for v in built_kinds(data)]
    print(len(kinds), "versions:", {k: kinds.count(k) for k in dict.fromkeys(kinds)})


def built_kinds(data):
    return [v for d in data.values() for v in d["versions"].values()]


if __name__ == "__main__":
    main()
