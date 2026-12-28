'use client';
import Stage from './Stage';
import Scenario, { type Item } from './Scenario';

const ITEMS: Item[] = [
  ['💭 What if I let everyone down?', 'I can do my honest best and ask for help', 'I always ruin things', 'Better not to try at all', 'Effort is yours to give.'],
  ['💭 Everyone is ahead of me.', 'I can take my own next step', 'There is no point now', 'I must beat every one of them', 'Your path has its own pace.'],
  ['💭 I made a mistake in front of the class.', 'Mistakes help me learn', 'Nobody will ever forget it', 'I should never speak again', 'One moment is not the whole journey.'],
  ['💭 This task is too big.', 'I can begin with one small part', 'I will surely fail', 'I will ignore it completely', 'Small steps move the chariot.'],
  ['💭 I do not understand this yet.', 'I can ask and practise', 'I am simply not smart', 'Asking will look foolish', 'Learning takes time.'],
  ['💭 They did not invite me.', 'I can ask, or enjoy my own time', 'Nobody likes me', 'I will ignore them forever', 'Pause before deciding why.'],
];

export default function KrishnasReframe() {
  return <Stage title="Krishna’s Reframe" hint="Choose the kindest, steadiest thought." gameId="emotion-match" render={({ answer, turn }) => <Scenario turn={turn} items={ITEMS} answer={answer} />} />;
}
