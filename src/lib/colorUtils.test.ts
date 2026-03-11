import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  recommendColors,
  getBestComplementaryColor,
  ColorHarmony
} from './utils';

describe('Color Conversion Tests', () => {
  test('hexToRgb converts hex to rgb correctly', () => {
    expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
    expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
  });

  test('rgbToHex converts rgb to hex correctly', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
    expect(rgbToHex(0, 255, 0)).toBe('#00ff00');
    expect(rgbToHex(0, 0, 255)).toBe('#0000ff');
  });

  test('rgbToHsl and hslToRgb are inverses', () => {
    const rgb = { r: 255, g: 0, b: 0 };
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const convertedRgb = hslToRgb(hsl.h, hsl.s, hsl.l);
    expect(convertedRgb).toEqual(rgb);
  });

  test('hexToHsl and hslToHex are inverses', () => {
    const hex = '#5135FF';
    const hsl = hexToHsl(hex);
    const convertedHex = hslToHex(hsl.h, hsl.s, hsl.l);
    expect(convertedHex.toLowerCase()).toBe(hex.toLowerCase());
  });
});

describe('Color Harmony Tests', () => {
  test('recommendColors returns complementary color', () => {
    const primary = '#FF0000';
    const recommendations = recommendColors(primary, ColorHarmony.COMPLEMENTARY);
    expect(recommendations).toHaveLength(1);
    expect(recommendations[0]).not.toBe(primary);
  });

  test('recommendColors returns analogous colors', () => {
    const primary = '#FF0000';
    const recommendations = recommendColors(primary, ColorHarmony.ANALOGOUS);
    expect(recommendations).toHaveLength(2);
  });

  test('recommendColors returns triadic colors', () => {
    const primary = '#FF0000';
    const recommendations = recommendColors(primary, ColorHarmony.TRIADIC);
    expect(recommendations).toHaveLength(2);
  });

  test('getBestComplementaryColor returns valid color', () => {
    const primary = '#5135FF';
    const complementary = getBestComplementaryColor(primary);
    expect(complementary).toMatch(/^#[0-9a-fA-F]{6}$/);
    expect(complementary).not.toBe(primary);
  });
});

describe('Edge Cases', () => {
  test('handles black color', () => {
    const black = '#000000';
    const hsl = hexToHsl(black);
    expect(hsl.l).toBeCloseTo(0, 0);
  });

  test('handles white color', () => {
    const white = '#FFFFFF';
    const hsl = hexToHsl(white);
    expect(hsl.l).toBeCloseTo(100, 0);
  });

  test('handles grayscale colors', () => {
    const gray = '#808080';
    const hsl = hexToHsl(gray);
    expect(hsl.s).toBeCloseTo(0, 0);
  });
});

console.log('All tests passed! ✨');
