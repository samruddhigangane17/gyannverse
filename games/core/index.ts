import KrishnasReframe from './KrishnasReframe';
import ChariotsReins from './ChariotsReins';
import FlutesStillness from './FlutesStillness';
import SudarshanaMandala from './SudarshanaMandala';
import CosmicZoomOut from './CosmicZoomOut';
import ArchersChoice from './ArchersChoice';
import ChariotsDilemma from './ChariotsDilemma';
import CreativeThinkingStudio from './CreativeThinkingStudio';
import DecisionLab from './DecisionLab';
import KurukshetraPath from './KurukshetraPath';
import MentalRehearsal from './MentalRehearsal';
import MonsoonFerryman from './MonsoonFerryman';
import RuleSwitchChallenge from './RuleSwitchChallenge';
import VrindavanEchoes from './VrindavanEchoes';
import YamunaRipples from './YamunaRipples';

/** Extra games, reachable only from their own island. */
export const ISLAND_GAMES = [
  { id: 'vrindavan-echoes', island: 'prithvi', title: 'Vrindavan Echoes', Game: VrindavanEchoes },
  { id: 'kurukshetra-path', island: 'prithvi', title: 'Kurukshetra Path', Game: KurukshetraPath },
  { id: 'decision-lab', island: 'agni', title: 'Decision Lab', Game: DecisionLab },
  { id: 'rule-switch', island: 'agni', title: 'Rule Switch Challenge', Game: RuleSwitchChallenge },
  { id: 'chariots-dilemma', island: 'agni', title: 'Chariot’s Dilemma', Game: ChariotsDilemma },
  { id: 'archers-choice', island: 'agni', title: 'The Archer’s Choice', Game: ArchersChoice },
  { id: 'yamuna-ripples', island: 'jal', title: 'Yamuna Ripples', Game: YamunaRipples },
  { id: 'krishnas-reframe', island: 'jal', title: 'Krishna’s Reframe', Game: KrishnasReframe },
  { id: 'monsoon-ferryman', island: 'jal', title: 'Monsoon Ferryman', Game: MonsoonFerryman },
  { id: 'chariots-reins', island: 'vayu', title: 'The Chariot’s Reins', Game: ChariotsReins },
  { id: 'flutes-stillness', island: 'vayu', title: 'Flute’s Stillness', Game: FlutesStillness },
  { id: 'creative-thinking-studio', island: 'akash', title: 'Creative Thinking Studio', Game: CreativeThinkingStudio },
  { id: 'mental-rehearsal', island: 'akash', title: 'Mental Rehearsal', Game: MentalRehearsal },
  { id: 'sudarshana-mandala', island: 'akash', title: 'Sudarshana Mandala', Game: SudarshanaMandala },
  { id: 'cosmic-zoom-out', island: 'akash', title: 'Cosmic Zoom-Out', Game: CosmicZoomOut },
];
