import './styles.css';
import { shareOfWorkDone } from './planner/schedule';
import { initialState, Store } from './state';
import { getById } from './ui/dom';
import { mountGamesCard } from './ui/games-card';
import { mountMilestoneCard } from './ui/milestone-card';
import { Road } from './ui/road';
import { mountSentence } from './ui/sentence';
import { mountTodayCard, scheduleFor } from './ui/today-card';

const store = new Store(initialState);

mountSentence(getById('sentence'), store);
mountMilestoneCard(getById('milestone'), store);
mountTodayCard(getById('today'), store);
mountGamesCard(getById('games'), store);
new Road(getById('road'), store, () =>
  shareOfWorkDone(scheduleFor(store.state), store.state.finishedBlocks),
);
