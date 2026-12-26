export type ThemeId =
  | 'autumn'
  | 'new_york'
  | 'christmas'
  | 'telugu'
  | 'harry_potter'
  | 'stranger_things'
  | 'comfort'
  | 'halloween'
  | 'nostalgic'
  | 'royal_library';

export interface AppTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  emoji: string;
  themeColor: string;
  isDark: boolean;
  bannerImage?: string;
  swatches: [string, string, string, string]; // [bg, card, accent, highlight]
}

export const APP_THEMES: AppTheme[] = [
  {
    id: 'autumn',
    name: 'Autumn',
    tagline: 'Plan a little. Grow a little. Live a lot.',
    emoji: '🍂',
    themeColor: '#C86D3B',
    isDark: false,
    bannerImage: './themes/autumn.jpg',
    swatches: ['#FAF6F0', '#F3ECE1', '#C86D3B', '#E6A23C'],
  },
  {
    id: 'new_york',
    name: 'New York',
    tagline: 'Concrete dreams & golden avenues.',
    emoji: '🗽',
    themeColor: '#2B3A4A',
    isDark: false,
    bannerImage: './themes/new_york.jpg',
    swatches: ['#F6F6F4', '#EAEBE6', '#2B3A4A', '#D9A026'],
  },
  {
    id: 'christmas',
    name: 'Christmas',
    tagline: 'Warm lights, quiet snow, grateful hearts.',
    emoji: '🎄',
    themeColor: '#9E3232',
    isDark: false,
    bannerImage: './themes/christmas.jpg',
    swatches: ['#FAF7F2', '#EFEAE2', '#9E3232', '#2E5A44'],
  },
  {
    id: 'telugu',
    name: 'Telugu',
    tagline: 'Sandalwood warmth & marigold mornings.',
    emoji: '🌼',
    themeColor: '#B8422B',
    isDark: false,
    bannerImage: './themes/telugu.jpg',
    swatches: ['#FCF5E8', '#F4E8D1', '#B8422B', '#E09F1F'],
  },
  {
    id: 'harry_potter',
    name: 'Harry Potter',
    tagline: 'Candlelit pages & quiet magic.',
    emoji: '🪄',
    themeColor: '#6E2626',
    isDark: false,
    bannerImage: './themes/harry_potter.jpg',
    swatches: ['#F4EBDA', '#E9DCC3', '#6E2626', '#C99A2E'],
  },
  {
    id: 'stranger_things',
    name: 'Stranger Things',
    tagline: 'Hawkins nights & retro glow.',
    emoji: '🚲',
    themeColor: '#16141F',
    isDark: true,
    bannerImage: './themes/stranger_things.jpg',
    swatches: ['#16141F', '#221F2F', '#E0434B', '#E8A838'],
  },
  {
    id: 'comfort',
    name: 'Comfort Soft',
    tagline: 'Gentle pace, soft light, safe space.',
    emoji: '☁️',
    themeColor: '#C28A82',
    isDark: false,
    bannerImage: './themes/comfort.jpg',
    swatches: ['#FBF7F5', '#F3EBE8', '#C28A82', '#92AA9B'],
  },
  {
    id: 'halloween',
    name: 'Halloween',
    tagline: 'Cozy shadows & pumpkin spice.',
    emoji: '🎃',
    themeColor: '#1B1622',
    isDark: true,
    bannerImage: './themes/halloween.jpg',
    swatches: ['#1B1622', '#282033', '#E87A2E', '#B58AE0'],
  },
  {
    id: 'nostalgic',
    name: 'Nostalgic',
    tagline: 'Sepia afternoons & old film grain.',
    emoji: '🎞️',
    themeColor: '#8B6248',
    isDark: false,
    swatches: ['#F5EFE2', '#E8DFCC', '#8B6248', '#6B8290'],
  },
  {
    id: 'royal_library',
    name: 'Royal Library',
    tagline: 'Velvet quiet, brass lamps & rare books.',
    emoji: '🏛️',
    themeColor: '#161C18',
    isDark: true,
    swatches: ['#161C18', '#212A24', '#C9A24B', '#7D3232'],
  },
];

export function getThemeById(id?: string): AppTheme {
  return APP_THEMES.find((t) => t.id === id) ?? APP_THEMES[0];
}

export function applyThemeToDocument(themeId?: string): AppTheme {
  const theme = getThemeById(themeId);
  document.documentElement.setAttribute('data-theme', theme.id);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme.themeColor);
  }
  return theme;
}
