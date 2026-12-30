import KrishnasReframe from './KrishnasReframe';
import ChariotsReins from './ChariotsReins';
import FlutesStillness from './FlutesStillness';
import SudarshanaMandala from './SudarshanaMandala';
import CosmicZoomOut from './CosmicZoomOut';
import ArchersChoice from './ArchersChoice';
import ChariotsDilemma from './ChariotsDilemma';
import KurukshetraPath from './KurukshetraPath';
import MonsoonFerryman from './MonsoonFerryman';
import VrindavanEchoes from './VrindavanEchoes';
import YamunaRipples from './YamunaRipples';

/** Extra games, reachable only from their own island. */
export const ISLAND_GAMES = [
  { id: 'vrindavan-echoes', island: 'prithvi', title: 'Vrindavan Echoes', Game: VrindavanEchoes },
  { id: 'kurukshetra-path', island: 'prithvi', title: 'Kurukshetra Path', Game: KurukshetraPath },
  { id: 'chariots-dilemma', island: 'agni', title: 'Chariot’s Dilemma', Game: ChariotsDilemma },
  { id: 'archers-choice', island: 'agni', title: 'The Archer’s Choice', Game: ArchersChoice },
  { id: 'yamuna-ripples', island: 'jal', title: 'Yamuna Ripples', Game: YamunaRipples },
  { id: 'krishnas-reframe', island: 'jal', title: 'Krishna’s Reframe', Game: KrishnasReframe },
  { id: 'monsoon-ferryman', island: 'jal', title: 'Monsoon Ferryman', Game: MonsoonFerryman },
  { id: 'chariots-reins', island: 'vayu', title: 'The Chariot’s Reins', Game: ChariotsReins },
  { id: 'flutes-stillness', island: 'vayu', title: 'Flute’s Stillness', Game: FlutesStillness },
  { id: 'sudarshana-mandala', island: 'akash', title: 'Sudarshana Mandala', Game: SudarshanaMandala },
  { id: 'cosmic-zoom-out', island: 'akash', title: 'Cosmic Zoom-Out', Game: CosmicZoomOut },
];
