'use client';
import Stage from './Stage';
import Scenario, { type Item } from './Scenario';

const ITEMS: Item[] = [
  ['Your exam is tomorrow and one chapter still feels hard.', 'Revise what I can, then sleep', 'Panic and study all night', 'Give up on the paper', 'Give honest effort to what you can do today.'],
  ['A teammate missed their part of the project.', 'Ask what happened and replan together', 'Blame them in the group chat', 'Silently do everything and stay angry', 'A calm question often opens the way.'],
  ['You are afraid your presentation will fail.', 'Practise once more and begin', 'Ask to skip it', 'Keep imagining the worst', 'Focus on the action, not only the result.'],
  ['You did not get the role you wanted.', 'Ask for feedback and keep learning', 'Decide I am not good enough', 'Criticise the person chosen', 'One result is not the whole journey.'],
  ['A friend scored higher than you.', 'Congratulate them and check my own progress', 'Avoid them', 'Say they only got lucky', 'Compare with who you were yesterday.'],
  ['You feel nervous joining a new group.', 'Say hello and listen', 'Sit apart and leave early', 'Pretend to know everything', 'One small brave step is enough.'],
];

export default function ArchersChoice() {
  return <Stage title="The Archer’s Choice" hint="Choose honest effort." gameId="logic-forge" render={({ answer, turn }) => <Scenario turn={turn} items={ITEMS} answer={answer} />} />;
}
