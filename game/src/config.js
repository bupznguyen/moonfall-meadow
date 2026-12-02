// MOONFALL MEADOW — tuning constants: crops, season, goal, layout.
// The twist in one line: crops grow only in moonlight, so you tend the
// garden by day and watch it grow by night, unless a storm cloud steals the moon.

export const VIEW = { width: 1280, height: 720 };

export const SEASON_NAME = 'SPRING';
export const SEASON_DAYS = 10;
export const GOAL_COINS = 150; // lifetime market earnings that save the Moonfall Festival
export const START_COINS = 20;
export const CAN_CAPACITY = 6;
export const DAY_SECONDS = 75; // the sun crosses the sky; at sunset the night begins

// Growth stages every crop walks: 0 seed, 1 sprout, 2 leafy, 3 budding, 4 ripe.
export const STAGE_NAMES = ['seed', 'sprout', 'leafy', 'budding', 'ripe'];

// nights: moonlit nights a watered crop needs to ripen. sell: dawn-market price.
export const CROPS = {
  bean: {
    id: 'bean', name: 'Sproutbean', seedCost: 3, sell: 9, nights: 2,
    startStock: 5, leaf: '#3fae5a', dark: '#22703a', fruit: '#7ed957',
    blurb: 'Fast and forgiving: ripe in 2 moonlit nights.',
  },
  tomato: {
    id: 'tomato', name: 'Sun Tomato', seedCost: 5, sell: 18, nights: 3,
    startStock: 3, leaf: '#4da34d', dark: '#2c6e35', fruit: '#e8452c',
    blurb: 'The steady earner: ripe in 3 moonlit nights.',
  },
  melon: {
    id: 'melon', name: 'Moonmelon', seedCost: 9, sell: 38, nights: 4,
    startStock: 2, leaf: '#57b06a', dark: '#35784a', fruit: '#f2d38a',
    blurb: 'Slow, thirsty, precious: ripe in 4 moonlit nights, glows as it grows.',
  },
};
export const CROP_ORDER = ['bean', 'tomato', 'melon'];

// Garden grid: 4 columns by 3 rows of beds.
export const GRID = { cols: 4, rows: 3, x: 168, y: 128, w: 168, h: 148, gapX: 14, gapY: 14 };

// Nights (1-based day numbers) when the moon is full and growth doubles.
export const FULL_MOON_DAYS = [4, 8];

export const TOOLS = [
  { id: 'seed', key: '1', name: 'Seed pouch' },
  { id: 'can', key: '2', name: 'Watering can' },
  { id: 'trowel', key: '3', name: 'Trowel' },
  { id: 'hand', key: '4', name: 'Glove' },
];
