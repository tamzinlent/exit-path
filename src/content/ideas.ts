export interface Idea {
  thing: string;
  audience: string;
}

export const IDEAS: readonly [Idea, ...Idea[]] = [
  { thing: 'a dating app for dogs', audience: 'dog owners' },
  { thing: 'a library that posts you novels', audience: 'people with long commutes' },
  { thing: 'a cake subscription', audience: 'offices on Mondays' },
  { thing: 'an alarm clock that reads you poetry', audience: 'people who hate mornings' },
  { thing: 'a football league for writers', audience: 'novelists' },
  { thing: 'a shop that only sells red things', audience: 'people with one good coat' },
];
