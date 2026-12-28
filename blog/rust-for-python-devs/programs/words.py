"""The word counter of "Write your first program", step by step, in both languages.

Each step lists the files that changed. ⟦a¦b⟧ in counter.rs of the test step is a place where the page
lets you choose; record_words.py runs both. `run` lists the commands whose output is recorded."""

STORY = "The cat saw the dog. The dog saw the cat - and the cat ran!\n"

STEPS = []


def step(id, python, rust, run, add=(), pyrun=("python words.py story.txt",)):
    STEPS.append(dict(id=id, python={k: v.strip("\n") for k, v in python.items()},
                      rust={k: v.strip("\n") for k, v in rust.items()}, run=run, add=list(add), pyrun=list(pyrun)))


step("new", {"words.py": '''
print("Hello, world!")
'''}, {"src/main.rs": '''
fn main() {
    println!("Hello, world!");
}
'''}, ["cargo run"], pyrun=["python words.py"])

step("read", {"words.py": '''
import sys

path = sys.argv[1]
with open(path) as f:
    text = f.read()
print(len(text), "characters")
'''}, {"src/main.rs": '''
use std::{env, error::Error, fs};

fn main() -> Result<(), Box<dyn Error>> {
    let path = env::args().nth(1).ok_or("which file?")?;
    let text = fs::read_to_string(path)?;
    println!("{} characters", text.chars().count());
    Ok(())
}
'''}, ["cargo run -- story.txt", "cargo run", "cargo run -- nope.txt"],
     pyrun=["python words.py story.txt", "python words.py", "python words.py nope.txt"])

step("count", {"words.py": '''
import sys
from collections import defaultdict
from string import punctuation

path = sys.argv[1]
with open(path) as f:
    text = f.read()

counts = defaultdict(int)
for word in text.split():
    word = word.strip(punctuation).lower()
    counts[word] += 1
print(dict(counts))
'''}, {"src/main.rs": '''
use std::{collections::HashMap, env, error::Error, fs};

fn main() -> Result<(), Box<dyn Error>> {
    let path = env::args().nth(1).ok_or("which file?")?;
    let text = fs::read_to_string(path)?;

    let mut counts = HashMap::new();
    for word in text.split_whitespace() {
        let word = word.trim_matches(|c: char| c.is_ascii_punctuation());
        *counts.entry(word.to_lowercase()).or_insert(0) += 1;
    }
    println!("{counts:?}");
    Ok(())
}
'''}, ["cargo run -- story.txt", "cargo run -- story.txt  # again"])

step("struct", {"words.py": '''
import sys
from collections import defaultdict
from string import punctuation


class Counter:
    def __init__(self):
        self.counts = defaultdict(int)

    def add(self, text):
        for word in text.split():
            word = word.strip(punctuation).lower()
            self.counts[word] += 1


counter = Counter()
with open(sys.argv[1]) as f:
    counter.add(f.read())
print(len(counter.counts), "different words")
'''}, {"src/main.rs": '''
use std::{collections::HashMap, env, error::Error, fs};

struct Counter {
    counts: HashMap<String, usize>,
}

impl Counter {
    fn new() -> Self {
        Counter {
            counts: HashMap::new(),
        }
    }

    fn add(&mut self, text: &str) {
        for word in text.split_whitespace() {
            let word = word.trim_matches(|c: char| c.is_ascii_punctuation());
            *self.counts.entry(word.to_lowercase()).or_insert(0) += 1;
        }
    }
}

fn main() -> Result<(), Box<dyn Error>> {
    let path = env::args().nth(1).ok_or("which file?")?;
    let mut counter = Counter::new();
    counter.add(&fs::read_to_string(path)?);
    println!("{} different words", counter.counts.len());
    Ok(())
}
'''}, ["cargo run -- story.txt"])

COUNTER_PY = '''
from collections import defaultdict
from string import punctuation


class Counter:
    def __init__(self, show):
        self.counts = defaultdict(int)
        self.show = show

    def add(self, text):
        for word in text.split():
            word = word.strip(punctuation).lower()%s
            self.counts[word] += 1

    def top(self):
        pairs = sorted(self.counts.items(),
                       key=lambda p: (-p[1], p[0]))
        return pairs[:self.show]

    def __str__(self):
        return "\\n".join(f"{n:>4} {word}"
                         for word, n in self.top())
'''
COUNTER_RS = '''
use std::{cmp::Reverse, collections::HashMap, fmt};

pub struct Counter {
    counts: HashMap<String, usize>,
    show: usize,
}

impl Counter {
    pub fn new(show: usize) -> Self {
        Counter {
            counts: HashMap::new(),
            show,
        }
    }

    pub fn add(&mut self, text: &str) {
        for word in text.split_whitespace() {
            let word = word.trim_matches(|c: char| c.is_ascii_punctuation());%s
            *self.counts.entry(word.to_lowercase()).or_insert(0) += 1;
        }
    }

    pub fn top(&self) -> Vec<(&str, usize)> {
        let mut pairs: Vec<_> = self
            .counts
            .iter()
            .map(|(word, n)| (word.as_str(), *n))
            .collect();
        pairs.sort_by_key(|&(word, n)| (Reverse(n), word));
        pairs.truncate(self.show);
        pairs
    }
}

impl fmt::Display for Counter {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        for (word, n) in self.top() {
            writeln!(f, "{n:>4} {word}")?;
        }
        Ok(())
    }
}
'''

step("module", {"counter.py": COUNTER_PY % "", "words.py": '''
import sys
from counter import Counter

counter = Counter(show=3)
with open(sys.argv[1]) as f:
    counter.add(f.read())
print(counter)
'''}, {"src/counter.rs": COUNTER_RS % "", "src/main.rs": '''
mod counter;

use counter::Counter;
use std::{env, error::Error, fs};

fn main() -> Result<(), Box<dyn Error>> {
    let path = env::args().nth(1).ok_or("which file?")?;
    let mut counter = Counter::new(3);
    counter.add(&fs::read_to_string(path)?);
    print!("{counter}");
    Ok(())
}
'''}, ["cargo run -- story.txt"])

FIX = '''
            if word.is_empty() {
                continue;
            }'''
TESTS = '''

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn capitals_do_not_matter() {
        let mut c = Counter::new(1);
        c.add("The the THE");
        assert_eq!(c.top(), [("the", 3)]);
    }

    #[test]
    fn a_dash_is_not_a_word() {
        let mut c = Counter::new(9);
        c.add("cat - dog");
        assert_eq!(c.top(), [("cat", 1), ("dog", 1)]);
    }
}
'''
FIX_PY = '''
            if not word:
                continue'''
step("test", {"counter.py": COUNTER_PY % ("⟦¦" + FIX_PY + "⟧"), "test_counter.py": '''
from counter import Counter


def test_capitals_do_not_matter():
    c = Counter(show=1)
    c.add("The the THE")
    assert c.top() == [("the", 3)]


def test_a_dash_is_not_a_word():
    c = Counter(show=9)
    c.add("cat - dog")
    assert c.top() == [("cat", 1), ("dog", 1)]
'''}, {"src/counter.rs": (COUNTER_RS % ("⟦¦" + FIX + "⟧")).rstrip("\n") + TESTS}, ["cargo test"], pyrun=["pytest -q"])

step("clap", {"words.py": '''
import argparse
from counter import Counter

p = argparse.ArgumentParser(
    description="Count the words in a file.")
p.add_argument("file", help="The file to read")
p.add_argument("--top", type=int, default=3,
               help="How many to show")
args = p.parse_args()

counter = Counter(show=args.top)
with open(args.file) as f:
    counter.add(f.read())
print(counter)
'''}, {"src/main.rs": '''
mod counter;

use clap::Parser;
use counter::Counter;
use std::{error::Error, fs};

/// Count the words in a file.
#[derive(Parser)]
struct Args {
    /// The file to read
    file: String,

    /// How many to show
    #[arg(long, default_value_t = 3)]
    top: usize,
}

fn main() -> Result<(), Box<dyn Error>> {
    let args = Args::parse();
    let mut counter = Counter::new(args.top);
    counter.add(&fs::read_to_string(args.file)?);
    print!("{counter}");
    Ok(())
}
'''}, ["cargo run -- story.txt --top 5", "cargo run -- --help", "cargo run -- story.txt --top lots"],
     add=["cargo add clap --features derive"], pyrun=["python words.py story.txt --top 5"])
