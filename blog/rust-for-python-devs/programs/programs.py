"""The thirteen programs of the post, in both languages.

In the Rust source, ⟦a¦b¦c⟧ marks a place where the page lets you choose: record.py compiles every
combination. `ask`, `guesses` and `answer` are the question on the Python side; `right` lists the
outputs that count as correct."""

PROGRAMS = []


def program(id, python, rust, ask, guesses, answer, right, interpreter="python3.13"):
    PROGRAMS.append(dict(id=id, python=python.strip("\n"), rust=rust.strip("\n"), ask=ask, guesses=guesses,
                         answer=answer, right=right, interpreter=interpreter))


program("checkpoint", r'''
weights = [0.2, 0.7]
best = weights    # epoch 3, the best so far
weights[0] = 9.9  # epoch 4 goes badly
print("best:", best)
''', r'''
fn main() {
    let mut weights = vec![0.2, 0.7];
    let best = ⟦weights¦&weights¦weights.clone()⟧;  // epoch 3
    weights[0] = 9.9;  // epoch 4 goes badly
    println!("best: {best:?}");
}
''', ask='What does it print?',
    guesses=['best: [0.2, 0.7]', 'best: [9.9, 0.7]', 'best: [9.9, 9.9]'], answer=1,
    right=['best: [0.2, 0.7]'])


program("average", r'''
readings = map(float, ["20", "22", "24"])

total = sum(readings)
count = len(list(readings))

print(total, "over", count, "readings")
''', r'''
fn main() {
    let ⟦readings¦mut readings⟧ = ["20", "22", "24"]
        .iter()
        .map(|s| s.parse::<f64>().unwrap());

    let total: f64 = readings⟦¦.by_ref()¦.clone()⟧.sum();
    let count = readings.count();

    println!("{total} over {count} readings");
}
''', ask='What does it print?',
    guesses=['66.0 over 3 readings', 'an error', '66.0 over 0 readings'], answer=2,
    right=['66 over 3 readings'])


program("median", r'''
def median(xs):
    xs.sort()
    return xs[len(xs) // 2]

laps = [71, 64, 90]  # laps 1, 2 and 3
print("median:", median(laps))
print("lap 1: ", laps[0])
''', r'''
fn median(⟦xs: &Vec<i32>¦xs: &mut Vec<i32>¦mut xs: Vec<i32>⟧) -> i32 {
    xs.sort();
    xs[xs.len() / 2]
}

fn main() {
    let ⟦laps¦mut laps⟧ = vec![71, 64, 90];
    println!("median: {}", median(⟦&laps¦&mut laps¦laps.clone()⟧));
    println!("lap 1:  {}", laps[0]);
}
''', ask='The median is 71. What is lap 1?',
    guesses=['71', '64', '90'], answer=1,
    right=['median: 71\nlap 1:  71'])


program("queue", r'''
queue = ["ok", "bad", "bad", "ok"]

for job in queue:
    if job == "bad":
        queue.remove(job)

print(queue)
''', r'''
fn main() {
    let mut queue = vec!["ok", "bad", "bad", "ok"];

    ⟦for (i, job) in queue.iter().enumerate() {
        if *job == "bad" {
            queue.remove(i);
        }
    }¦for i in 0..queue.len() {
        if queue[i] == "bad" {
            queue.remove(i);
        }
    }¦queue.retain(|job| *job != "bad");⟧

    println!("{queue:?}");
}
''', ask='What is left in the queue?',
    guesses=["['ok', 'ok']", "['ok', 'bad', 'ok']", 'an error'], answer=1,
    right=['["ok", "ok"]'])


program("grid", r'''
row = [0, 0, 0]
grid = [row, row, row]

grid[0][0] = 1
print(grid)
''', r'''
fn main() {
    let mut row = vec![0, 0, 0];
    let mut grid = [
        ⟦row, row, row¦&row, &row, &row¦&mut row, &mut row, &mut row¦row.clone(), row.clone(), row⟧
    ];

    grid[0][0] = 1;
    println!("{grid:?}");
}
''', ask='How many 1s are in the grid?',
    guesses=['one', 'three', 'nine'], answer=1,
    right=['[[1, 0, 0], [0, 0, 0], [0, 0, 0]]'])


program("lift", r'''
buttons = []
for n in [1, 2, 3]:
    buttons.append(lambda: print("floor", n))

for press in buttons:
    press()
''', r'''
fn main() {
    let mut buttons: Vec<Box<dyn Fn()>> = vec![];
    for n in [1, 2, 3] {
        buttons.push(Box::new(⟦||¦move ||⟧ println!("floor {n}")));
    }

    for press in &buttons {
        press();
    }
}
''', ask='Which floors do the buttons print?',
    guesses=['1, 2, 3', '1, 1, 1', '3, 3, 3'], answer=2,
    right=['floor 1\nfloor 2\nfloor 3'])


program("header", r'''
import tracemalloc
tracemalloc.start()

def header():
    image = bytearray(100_000_000)
    return memoryview(image)[:4]

h = header()
held = tracemalloc.get_traced_memory()[0]
print(len(h), "bytes kept,", held // 10**6, "MB held")
''', r'''
fn header() -> ⟦&[u8]¦&'static [u8]¦Vec<u8>⟧ {
    let image = vec![0u8; 100_000_000];
    ⟦&image[..4]¦image[..4].to_vec()⟧
}

fn main() {
    let h = header();
    println!("{} bytes kept", h.len());
}
''', ask='How much memory is still held?',
    guesses=['4 bytes', '100 MB', 'nothing'], answer=1,
    right=['4 bytes kept'])


program("path", r'''
def path_of(url):
    return url[:url.find("?")]

print(path_of("/search?q=rust"))
print(path_of("/index.html"))
''', r'''
fn path_of(url: &str) -> &str {
    let end = url.find('?')⟦¦.unwrap()¦.unwrap_or(url.len())⟧;
    &url[..end]
}

fn main() {
    println!("{}", path_of("/search?q=rust"));
    println!("{}", path_of("/index.html"));
}
''', ask='The first line is /search. And the second?',
    guesses=['/index.html', 'an empty line', '/index.htm'], answer=2,
    right=['/search\n/index.html'])


program("retries", r'''
def connect(retries=None):
    retries = retries or 3
    print("will retry", retries, "times")

connect(5)
connect()
connect(0)
''', r'''
fn connect(retries: Option<u32>) {
    let retries = ⟦retries || 3¦if retries { retries } else { 3 }¦retries.unwrap_or(3)⟧;
    println!("will retry {retries} times");
}

fn main() {
    connect(Some(5));
    connect(None);
    connect(Some(0));
}
''', ask='The last call asks for 0 retries. How many does it get?',
    guesses=['0', '1', '3'], answer=2,
    right=['will retry 5 times\nwill retry 3 times\nwill retry 0 times'])


program("banned", r'''
banned = {"1042", "2071"}  # from a text file
user_id = 1042             # from the database

if user_id in banned:
    print("blocked")
else:
    print("welcome back")
''', r'''
use std::collections::HashSet;

fn main() {
    let banned = HashSet::from([⟦"1042", "2071"¦1042, 2071⟧]);
    let user_id = 1042;

    if banned.contains(⟦&user_id¦user_id.to_string().as_str()⟧) {
        println!("blocked");
    } else {
        println!("welcome back");
    }
}
''', ask='User 1042 is on the list. What happens?',
    guesses=['blocked', 'welcome back', 'an error'], answer=1,
    right=['blocked'])


program("order", r'''
from enum import Enum
Status = Enum("Status", "PAID SHIPPED REFUNDED")

def label(status):
    match status:
        case Status.PAID:    return "being packed"
        case Status.SHIPPED: return "on its way"

print("Your order is", label(Status.REFUNDED))
''', r'''
enum Status { Paid, Shipped, Refunded }

fn label(status: Status) -> &'static str {
    match status {
        Status::Paid => "being packed",
        Status::Shipped => "on its way",
        ⟦// nothing for Refunded¦_ => "somewhere",¦Status::Refunded => "refunded",⟧
    }
}

fn main() {
    println!("Your order is {}", label(Status::Refunded));
}
''', ask='What does the customer read?',
    guesses=['Your order is None', 'an error', 'Your order is REFUNDED'], answer=0,
    right=['Your order is refunded'])


program("hits", r'''
from threading import Thread
hits = 0

def visitor():
    global hits
    for _ in range(100_000):
        hits += 1

threads = [Thread(target=visitor) for _ in range(8)]
for t in threads: t.start()
for t in threads: t.join()
print(hits)
''', r'''
use std::sync::atomic::{AtomicU64, Ordering::Relaxed};
use std::{sync::Mutex, thread};

fn main() {
    let mut hits = ⟦0¦AtomicU64::new(0)¦Mutex::new(0)⟧;

    thread::scope(|s| {
        for _ in 0..8 {
            s.spawn(|| for _ in 0..100_000 {
                ⟦hits += 1¦hits.fetch_add(1, Relaxed)¦*hits.lock().unwrap() += 1⟧;
            });
        }
    });
    println!("{hits:?}");
}
''', ask='Eight times 100,000 is 800,000. On free-threaded Python 3.14, what does it print?',
    guesses=['800000', 'about 700,000', 'about 150,000'], answer=2,
    right=['800000', 'Mutex { data: 800000, poisoned: false, .. }'], interpreter="python3.14t")


program("brightness", r'''
pixels = [200, 100]

total = sum(pixels)
print("brightness:", total // 2)
''', r'''
fn main() {
    let pixels: [u8; 2] = [200, 100];

    let total: ⟦u8¦u32⟧ = pixels.iter()⟦¦.map(|&p| p as u32)⟧.sum();
    println!("brightness: {}", total / 2);
}
''', ask='What does Python print?',
    guesses=['150', '22', 'an error'], answer=0,
    right=['brightness: 150'])

