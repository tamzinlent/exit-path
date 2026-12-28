import { MILESTONES_PER_GOAL } from '../content/goals';

const AVERAGE_DAYS_PER_MONTH = 30.4;

export interface Project {
  thing: string;
  audience: string;
}

/** Fills in `{thing}` and `{audience}`, then capitalises the first letter. */
export function fillTemplate(template: string, { thing, audience }: Project): string {
  const text = template
    .replaceAll('{thing}', thing || 'it')
    .replaceAll('{audience}', audience || 'people');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Spreads the milestones evenly between today and the deadline. */
export function milestoneDate(index: number, deadlineInMonths: number, today: Date): Date {
  const totalDays = deadlineInMonths * AVERAGE_DAYS_PER_MONTH;
  const date = new Date(today);
  date.setDate(date.getDate() + Math.round((totalDays * (index + 1)) / MILESTONES_PER_GOAL));
  return date;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
