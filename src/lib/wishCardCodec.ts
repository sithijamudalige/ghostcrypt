// Codec to encode and decode wish card payloads safely in URL query strings

export interface WishCardData {
  to: string;
  from: string;
  message: string;
  theme: 'cyberpunk' | 'snowy' | 'golden' | 'cozy';
  music?: boolean;
}

export function encodeWishCard(data: WishCardData): string {
  try {
    const json = JSON.stringify({
      t: data.to.trim(),
      f: data.from.trim(),
      m: data.message.trim(),
      h: data.theme || 'cyberpunk',
      s: data.music !== false ? 1 : 0,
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

    return {
      to: parsed.t || 'Dear Friend',
      from: parsed.f || 'Someone Special',
      message: parsed.m || 'Wishing you a joyful and blessed Christmas season!',
      theme: (['cyberpunk', 'snowy', 'golden', 'cozy'].includes(parsed.h) ? parsed.h : 'cyberpunk') as any,
      music: parsed.s !== 0,
    };
  } catch {
    return null;
  }
}
