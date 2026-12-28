/**
 * The five milestones for each goal.
 *
 * `{thing}` and `{audience}` are filled in from the sentence at the top of the page.
 * See `fillTemplate` in `planner/milestones.ts`.
 */

export type GoalId = 'customers' | 'launch' | 'raise' | 'exit';

export interface Milestone {
  title: string;
  advice: string;
  /** The hard-thinking job that gets this milestone moving. */
  deepWork: string;
  /** The job that means talking to somebody. */
  outreach: string;
}

export interface Goal {
  /** Finishes the sentence "I want …". */
  label: string;
  milestones: readonly Milestone[];
}

export const MILESTONES_PER_GOAL = 5;

export const GOALS: Record<GoalId, Goal> = {
  customers: {
    label: 'my first ten customers',
    milestones: [
      {
        title: 'Talk to twenty {audience}',
        advice: 'Ask what they do about it at the moment and what that costs them.',
        deepWork: 'Write five questions that don’t mention {thing}',
        outreach: 'Ring two {audience}',
      },
      {
        title: 'Build the smallest version',
        advice: 'Only the part people told you they’d pay for.',
        deepWork: 'Build one screen of {thing}',
        outreach: 'Show it to somebody before it’s ready',
      },
      {
        title: 'Get one person using it',
        advice: 'Sit next to them while they do it and try not to help.',
        deepWork: 'Fix whatever confused the last person',
        outreach: 'Watch somebody use it for fifteen minutes',
      },
      {
        title: 'Charge somebody',
        advice: 'Pick a price that makes you slightly nervous.',
        deepWork: 'Write the email with the price in it',
        outreach: 'Ask one person to pay, out loud',
      },
      {
        title: 'Ten customers',
        advice: 'Ask each of them who else they know.',
        deepWork: 'Write down what the first few have in common',
        outreach: 'Ask two customers who else needs this',
      },
    ],
  },
  launch: {
    label: 'to launch',
    milestones: [
      {
        title: 'Decide what’s not in it',
        advice: 'Write down everything you’re leaving out so you can stop thinking about it.',
        deepWork: 'Cut the plan for {thing} in half',
        outreach: 'Ask three {audience} which bit they’d miss',
      },
      {
        title: 'Build it',
        advice: 'You’ll want to add things. Put them on the list from last time.',
        deepWork: 'Get one part of {thing} working all the way through',
        outreach: 'Send a picture of it to somebody you trust',
      },
      {
        title: 'Give it to five honest friends',
        advice: 'The polite ones are no use to you here.',
        deepWork: 'Set it up so five friends can try it',
        outreach: 'Watch one of them use it and write down where they stop',
      },
      {
        title: 'Fix the worst three things',
        advice: 'Only three, or you’ll never launch.',
        deepWork: 'Fix the most embarrassing bug',
        outreach: 'Ask the friend who hated it to try again',
      },
      {
        title: 'Launch day',
        advice: 'Tell everyone you’ve ever met.',
        deepWork: 'Write the launch post for {thing}',
        outreach: 'Message ten {audience} yourself',
      },
    ],
  },
  raise: {
    label: 'to raise some money',
    milestones: [
      {
        title: 'Get your numbers straight',
        advice: 'Users, money in, money out, and how fast they’re all changing.',
        deepWork: 'Put every number about {thing} on one page',
        outreach: 'Get somebody who’s good at maths to check it',
      },
      {
        title: 'Tell the story in ten slides',
        advice: 'Practise it on somebody who doesn’t work in tech.',
        deepWork: 'Write the first three slides',
        outreach: 'Pitch {thing} to a friend and watch their face',
      },
      {
        title: 'Find forty investors',
        advice: 'And work out who could introduce you to each one.',
        deepWork: 'List ten investors who’ve backed something similar',
        outreach: 'Ask two people for an introduction',
      },
      {
        title: 'Do ten meetings',
        advice: 'Start with the ones you mind least about.',
        deepWork: 'Rewrite the slide everyone gets stuck on',
        outreach: 'Send three follow-ups',
      },
      {
        title: 'Money in the bank',
        advice: 'Get a lawyer to read everything before you sign it.',
        deepWork: 'Read the term sheet slowly with a pen',
        outreach: 'Ring a founder who’s done this before',
      },
    ],
  },
  exit: {
    label: 'to sell it',
    milestones: [
      {
        title: 'Put the paperwork in one folder',
        advice: 'Contracts, patents, payroll and who owns what.',
        deepWork: 'Find every contract you’ve signed',
        outreach: 'Ask your lawyer what’s missing',
      },
      {
        title: 'Work out who’d buy it',
        advice: 'And what it does for them that they can’t do themselves.',
        deepWork: 'List ten companies who’d want {thing}',
        outreach: 'Have coffee with somebody who works at one',
      },
      {
        title: 'Take a week off',
        advice: 'Whatever falls over while you’re away is the next thing to fix.',
        deepWork: 'Write down everything only you know how to do',
        outreach: 'Hand one of those things to somebody else',
      },
      {
        title: 'Start the conversations',
        advice: 'More than one at a time, so you’re not stuck with whoever’s first.',
        deepWork: 'Write the one-page version of {thing}',
        outreach: 'Message two of the ten',
      },
      {
        title: 'Sign',
        advice: 'With a lawyer, and then go for a very long lunch.',
        deepWork: 'Make a list of what you want to happen to the team',
        outreach: 'Talk it through with somebody who isn’t being paid',
      },
    ],
  },
};
