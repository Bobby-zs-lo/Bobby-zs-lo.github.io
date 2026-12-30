// Colours of the approved drawing.
import { hex, type Rgb } from '../render/color.ts';

export { hex, mix, shade, WHITE, type Rgb } from '../render/color.ts';

export const STONE = {
  wall: hex('#e3cdbb'), base: hex('#bda9b8'), tower: hex('#efdac5'), keep: hex('#f6dfc0'), cut: hex('#eed8c4'),
  trim: hex('#9a7fc0'), roof: hex('#2799bd'), roofRed: hex('#f2685a'), wood: hex('#a8703f'), gold: hex('#ffc94d'),
  dark: hex('#4b3f63'), moss: hex('#8fbf6a'),
} as const;

export const FLAG_RED = hex('#f2685a');
export const FLAG_GOLD = hex('#ffc94d');
export const LAMP_COLORS: readonly Rgb[] = [hex('#ffc94d'), hex('#ff7f6b'), hex('#7fd8e8'), hex('#c79bff')];
export const CONFETTI: readonly Rgb[] = ['#ff5f7e', '#ffc94d', '#4fd6e8', '#b57bff', '#6fe08a'].map(hex);

/** The Badger Masons' clothes. */
export const CLOTH = {
  coral: hex('#f0605f'), teal: hex('#1f9fa8'), sun: hex('#f6ae2d'), plum: hex('#8a5bb8'), moss: hex('#6da544'),
} as const;
export type Cloth = keyof typeof CLOTH;
