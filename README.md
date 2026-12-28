# Exit Path

**Tell it what you're building and it plans the road to launch.**

<img src="assets/m-exit1.webp" alt="Exit Path planning a dating app for dogs, with a road winding between milestones" width="320">

You fill in one sentence (what you're making, who it's for, how long you've got, when you work best) and it lays out your milestones as a road, then plans your day.

The project is from 2024, and this is the 2026 web version.

[Try it](https://tamzincv.com/play/exitpath.html)

## What it does

- Turns one sentence into dated milestones, from first conversations to launch, a raise or a sale
- Plans today around when you work best, and fits in classes, the gym or the school run
- Replans when your day goes wrong
- Has three short founder games, including one on working out what an investor's offer says you're worth

## How it works

- Plain JavaScript, with no libraries and no server
- The road is drawn as SVG and redrawn to fit your screen
- Plans come from templates in `js/exit-path.js`. It doesn't use an AI model, so nothing you type leaves your browser

## Run it

There's nothing to build. Clone the repo and serve the folder:

```bash
git clone https://github.com/tamzinlent/exit-path.git
cd exit-path
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Credits

Idea, design and writing by [Tamzin Lent](https://tamzincv.com).
