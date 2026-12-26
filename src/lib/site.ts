import { versioned } from './versioned';

export const SITE_NAME = 'Egora';
export const DEFAULT_DESCRIPTION =
  'Egora is a game programmer who writes gameplay systems, enemy AI and Unity tools.';
export const EMAIL = 'egemert0959@gmail.com';
export const CV_EN = versioned('/cv/Ege-Mert-CV-EN.pdf');
export const CV_TR = versioned('/cv/Ege-Mert-CV-TR.pdf');
export const LINKS = {
  github: 'https://github.com/EgoraWyn',
  linkedin: 'https://www.linkedin.com/in/ege-mert',
  itch: 'https://egora.itch.io',
  steam: 'https://store.steampowered.com/app/2780750/',
} as const;
