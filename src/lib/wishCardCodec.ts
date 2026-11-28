// Codec to encode and decode wish card payloads safely in URL query strings

export type CardThemeType = 
  // 4 Free themes
  | 'cyberpunk' 
  | 'snowy' 
  | 'golden' 
  | 'cozy'
  // 4 Premium ($5) 3D themes
  | 'p_aurora' 
  | 'p_galaxy' 
  | 'p_snowglobe' 
  | 'p_fireworks';

export type RelationshipType = 'friend' | 'love' | 'family' | 'colleague';

export interface WishCardData {
  to: string;
  from: string;
  message: string;
  theme: CardThemeType;
  relationship?: RelationshipType;
  music?: boolean;
  isPremium?: boolean;
  paidRef?: string;
}

export const ALL_THEMES: CardThemeType[] = [
  'cyberpunk', 'snowy', 'golden', 'cozy',
  'p_aurora', 'p_galaxy', 'p_snowglobe', 'p_fireworks'
];

export const PREMIUM_THEMES: CardThemeType[] = [
  'p_aurora', 'p_galaxy', 'p_snowglobe', 'p_fireworks'
];

export function isThemePremium(theme: string): boolean {
  return PREMIUM_THEMES.includes(theme as CardThemeType);
}

export function encodeWishCard(data: WishCardData): string {
  try {
    const isPrem = isThemePremium(data.theme) || !!data.isPremium;
    const json = JSON.stringify({
      t: data.to.trim(),
      f: data.from.trim(),
      m: data.message.trim(),
      h: ALL_THEMES.includes(data.theme) ? data.theme : 'cyberpunk',
      rel: data.relationship || 'friend',
      s: data.music !== false ? 1 : 0,
      p: isPrem ? 1 : 0,
      r: data.paidRef ? data.paidRef.slice(0, 16) : undefined,
    });
    // URL-safe base64
    const b64 = Buffer.from(json, 'utf-8').toString('base64');
    return encodeURIComponent(b64);
  } catch {
    return '';
  }
}

export function decodeWishCard(param: string): WishCardData | null {
  if (!param) return null;
  try {
    const decodedUri = decodeURIComponent(param);
    const jsonStr = Buffer.from(decodedUri, 'base64').toString('utf-8');
    const parsed = JSON.parse(jsonStr);

    const theme = (ALL_THEMES.includes(parsed.h) ? parsed.h : 'cyberpunk') as CardThemeType;
    const isPremium = parsed.p === 1 || isThemePremium(theme);
    const validRel: RelationshipType[] = ['friend', 'love', 'family', 'colleague'];
    const relationship = validRel.includes(parsed.rel) ? parsed.rel : 'friend';

    return {
      to: parsed.t || 'Dear Friend',
      from: parsed.f || 'Someone Special',
      message: parsed.m || 'Wishing you a joyful and blessed Christmas season!',
      theme,
      relationship,
      music: parsed.s !== 0,
      isPremium,
      paidRef: parsed.r || undefined,
    };
  } catch {
    return null;
  }
}
