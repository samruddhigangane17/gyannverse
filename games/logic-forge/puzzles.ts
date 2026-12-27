import type { Difficulty } from '@/types';

export interface Puzzle {
  question: string;
  options: string[];
  answer: string;
  explain: string;
}

const p = (question: string, options: string[], answer: string, explain: string): Puzzle => ({ question, options, answer, explain });

export const PUZZLES: Record<Difficulty, Puzzle[]> = {
  easy: [
    p('2, 4, 6, 8, ?', ['9', '10', '12'], '10', 'Add 2 each time.'),
    p('▲ ● ▲ ● ▲ ?', ['▲', '■', '●'], '●', 'The two shapes alternate.'),
    p('5, 10, 15, ?', ['20', '25', '16'], '20', 'Add 5 each time.'),
    p('A, C, E, G, ?', ['H', 'I', 'J'], 'I', 'Skip one letter each time.'),
    p('All lamps here are lit. This is a lamp here. So it is…', ['unlit', 'lit', 'unknown'], 'lit', 'The rule covers every lamp here.'),
  ],
  medium: [
    p('3, 6, 12, 24, ?', ['36', '48', '30'], '48', 'Each number doubles.'),
    p('1, 4, 9, 16, ?', ['25', '20', '24'], '25', 'These are square numbers.'),
    p('20, 17, 14, 11, ?', ['9', '7', '8'], '8', 'Subtract 3 each time.'),
    p('AZ, BY, CX, ?', ['DV', 'DW', 'EW'], 'DW', 'First letter moves forward, second moves back.'),
    p('Asha is taller than Ben. Ben is taller than Chitra. Who is shortest?', ['Asha', 'Ben', 'Chitra'], 'Chitra', 'Order: Asha, Ben, Chitra.'),
  ],
  hard: [
    p('1, 1, 2, 3, 5, 8, ?', ['11', '13', '15'], '13', 'Add the previous two.'),
    p('2, 6, 12, 20, 30, ?', ['40', '42', '36'], '42', 'Gaps grow by 2: the next gap is 12.'),
    p('5, 11, 23, 47, ?', ['95', '94', '71'], '95', 'Double, then add 1.'),
    p('Some seeds are red. All red things here are small. Which must be true?', ['All seeds are small', 'Some seeds are small', 'No seed is small'], 'Some seeds are small', 'The red seeds must be small.'),
    p('P sits left of Q. R sits left of P. Who is in the middle?', ['P', 'Q', 'R'], 'P', 'Order: R, P, Q.'),
  ],
};
