/**
 * The colours the place drawings share (PlaceArt.jsx): theme mixes for rooms, wood and water, and the
 * real colour of things that have one (a banana is yellow in every look: lib/colloquial/colourSwatches.json).
 */
import swatches from '../../../../../lib/colloquial/colourSwatches.json'
import { BLACK, mix } from '../artStyle'

const real = swatches.swatches

export const METAL = mix('--text-faint', 35)
export const WOOD = mix('--warn', 45, 'var(--text-faint)')
export const SKY = `color-mix(in srgb, ${real['light-blue']} 30%, var(--surface))`
export const GRASS = mix('--success', 40, 'var(--surface)')
export const SAND = mix('--warn', 30, 'var(--surface)')
export const WATER = `color-mix(in srgb, ${real.blue} 55%, var(--surface))`
export const WALL = mix('--primary', 8, 'var(--surface)')
export const STONE = mix('--warn', 20, 'var(--surface)')
export const RED = real.red
export const GREEN = real.green
export const YELLOW = real.yellow
export const ORANGE = real.orange
export const PURPLE = real.purple
export const BROWN = real.brown
export const BLUE_PAIL = mix('--primary', 60)
export const GLASS = mix('--primary', 25, 'var(--surface)')
