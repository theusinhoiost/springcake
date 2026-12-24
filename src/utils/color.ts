export const isHexColor = (value: string): boolean =>
  /^#[0-9A-Fa-f]{6}$/.test(value.trim());

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.trim().slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two #RRGGBB colors (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Near-black or white, whichever reads better on the background. */
export function readableTextOn(background: string): string {
  return contrastRatio(background, '#FFFFFF') >=
    contrastRatio(background, '#18181B')
    ? '#FFFFFF'
    : '#18181B';
}
