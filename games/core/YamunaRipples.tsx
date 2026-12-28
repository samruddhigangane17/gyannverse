'use client';
import Stage from './Stage';
import Scenario, { type Item } from './Scenario';

const ITEMS: Item[] = [
  ['🌊 Someone interrupts you again and again.', 'Say calmly that I want to finish', 'Shout at them', 'Stop speaking for the day', 'Patience can still be clear.'],
  ['🌊 Your message has had no reply for hours.', 'Wait, they may be busy', 'Send ten more messages', 'Decide they dislike me', 'Pause before filling in the story.'],
  ['🌊 You spill tea on your notes before class.', 'Dry them and borrow what is missing', 'Call the whole day ruined', 'Blame whoever is nearby', 'Steadiness looks for the next step.'],
  ['🌊 A friend seems quiet and upset.', 'Gently ask if they want to talk', 'Tell them to cheer up', 'Take it personally', 'Compassion starts with listening.'],
  ['🌊 Your work receives criticism.', 'Note what is useful and improve', 'Argue at once', 'Delete the work', 'Let feedback pass through before you respond.'],
  ['🌊 Plans change at the last minute.', 'Take a breath and adjust', 'Refuse to join', 'Complain all day', 'Water finds another way.'],
];

export default function YamunaRipples() {
  return <Stage title="Yamuna Ripples" hint="Pick the balanced response." gameId="emotion-match" render={({ answer, turn }) => <Scenario turn={turn} items={ITEMS} answer={answer} />} />;
}
