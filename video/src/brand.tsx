import { loadFont as loadGeist } from '@remotion/google-fonts/Geist';
import { loadFont as loadNewsreader } from '@remotion/google-fonts/Newsreader';

// Same look as the app: ivory, forest green, Newsreader headings and Geist text
export const COLORS = {
  ivory: '#faf7f2',
  linen: '#f2ede5',
  sand: '#e6dfd4',
  forest: '#1f4a3d',
  forestDeep: '#14342a',
  clay: '#9a5a34',
  stone: '#5f6862',
};

export const display = loadNewsreader('normal', { weights: ['400', '500'] }).fontFamily;
export const displayItalic = loadNewsreader('italic', { weights: ['400'] }).fontFamily;
export const sans = loadGeist('normal', { weights: ['400', '500'] }).fontFamily;

export function Mark({ size = 96, light }: { size?: number; light?: boolean }) {
  const [base, door] = light ? [COLORS.ivory, COLORS.forestDeep] : [COLORS.forest, COLORS.ivory];
  return (
    <svg viewBox="0 0 40 40" width={size} height={size}>
      <rect width="40" height="40" rx="10" fill={base} />
      <path d="M10.5 33V19a9.5 9.5 0 0 1 19 0v14z" fill={door} />
      <path d="M20 19.5v8M16 23.5h8" stroke={base} strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
