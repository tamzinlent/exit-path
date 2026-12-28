# Exit Path

**Tell it what you're building and it plans the road to launch.**

![Exit Path planning a dating app for dogs: a sentence with red words you can change, a winding road with five milestones, and today's timetable](docs/screenshot.png)

You fill in one sentence: what you're making, who it's for, how far along you are, how long you've got and when you work best. Exit Path turns it into five dated milestones and a timetable for today. When your day goes wrong, it makes you a smaller one.

The project is from 2024. This is the 2026 web version.

[Try it](https://tamzincv.com/play/exitpath.html)

## Run it

You need [Node](https://nodejs.org) 22 or later.

```bash
git clone https://github.com/tamzinlent/exit-path.git
cd exit-path
npm install
npm run dev
```

| Command         | What it does                                   |
| --------------- | ---------------------------------------------- |
| `npm run dev`   | Runs it on your computer, updating as you edit |
| `npm test`      | Runs the tests                                 |
| `npm run lint`  | Checks the code for mistakes                   |
| `npm run build` | Checks the types and builds it into `dist/`    |

## How it's organised

```
src/
  content/   The words: goals, milestones, ideas and options
  planner/   Works out the dates and the day. No page needed.
  games/     The rules of the three founder games. No page needed.
  ui/        Draws everything and listens for clicks
  state.ts   What the page knows, and how it's allowed to change
tests/
```

The planner and the games never touch the page, so the tests can check them directly.

## Planning the day

`planner/schedule.ts` works with two lists. Fixed blocks, like lunch and the school run, happen at a set time. Flexible blocks, like deep work and the gym, go in order into whatever time is left.

Three rules shape the day:

1. The hardest job goes wherever you're at your best.
2. A flexible block can push a fixed one back by up to 15 minutes, but no more.
3. Planning tomorrow is always the last thing you do.

The tests run every combination of working hours and commitments, 96 days in all. Each one has to include everything, never double-book you, and end before midnight.

## Decisions

- **No AI model.** The plans come from templates, so they're instant and free, and nothing you type leaves your browser.
- **No framework.** It's one page with a small amount of state, so a store of about 30 lines does the job.
- **The road's shape is separate from its drawing.** `road-shape.ts` only does the maths, so the tests can check that it stays on the screen at any width.
- **It works without a mouse.** Everything can be reached by keyboard, focus stays put when the page updates, and the animation switches off if your device asks for less motion.

## Credits

Idea, design and writing by [Tamzin Lent](https://tamzincv.com).
