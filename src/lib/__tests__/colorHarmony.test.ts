/**
 * 色彩和谐算法测试
 * 运行测试: npm test
 */

import {
  hexToHsl,
  hslToHex,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  generateHarmonyColors,
  getColorAngleDifference,
  checkHarmony,
  getRecommendedHarmonyType,
  getColorFromWheelAngle,
  getWheelPosition,
  HarmonyType
} from '../colorHarmony';

describe('Color Harmony Algorithms', () => {
  describe('Color Conversion', () => {
    test('hexToHsl converts hex to HSL correctly', () => {
      const hsl = hexToHsl('#FF0000');
      expect(hsl.h).toBe(0);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });

    test('hslToHex converts HSL to hex correctly', () => {
      const hex = hslToHex({ h: 0, s: 100, l: 50 });
      expect(hex).toBe('#FF0000');
    });

    test('hexToRgb converts hex to RGB correctly', () => {
      const rgb = hexToRgb('#FF0000');
      expect(rgb.r).toBe(255);
      expect(rgb.g).toBe(0);
      expect(rgb.b).toBe(0);
    });

    test('rgbToHex converts RGB to hex correctly', () => {
      const hex = rgbToHex({ r: 255, g: 0, b: 0 });
      expect(hex).toBe('#FF0000');
    });

    test('rgbToHsl converts RGB to HSL correctly', () => {
      const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
      expect(hsl.h).toBe(0);
      expect(hsl.s).toBe(100);
      expect(hsl.l).toBe(50);
    });

    test('hslToRgb converts HSL to RGB correctly', () => {
      const rgb = hslToRgb({ h: 0, s: 100, l: 50 });
      expect(rgb.r).toBe(255);
      expect(rgb.g).toBe(0);
      expect(rgb.b).toBe(0);
    });

    test('Color conversion roundtrip preserves color', () => {
      const originalHex = '#8B5CF6';
      const hsl = hexToHsl(originalHex);
      const resultHex = hslToHex(hsl);
      expect(resultHex).toBe(originalHex);
    });
  });

  describe('Harmony Generation', () => {
    test('generateHarmonyColors generates complementary colors', () => {
      const colors = generateHarmonyColors('#FF0000', 'complementary', 2);
      expect(colors).toHaveLength(2);
      expect(colors[0]).toBe('#FF0000');
      // 互补色应该是青色附近
      const secondHsl = hexToHsl(colors[1]);
      expect(secondHsl.h).toBeGreaterThan(170);
      expect(secondHsl.h).toBeLessThan(190);
    });

    test('generateHarmonyColors generates analogous colors', () => {
      const colors = generateHarmonyColors('#FF0000', 'analogous', 3);
      expect(colors).toHaveLength(3);
      // 类似色应该在红色附近
      colors.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBeGreaterThanOrEqual(330);
        expect(hsl.h).toBeLessThanOrEqual(30);
      });
    });

    test('generateHarmonyColors generates triadic colors', () => {
      const colors = generateHarmonyColors('#FF0000', 'triadic', 3);
      expect(colors).toHaveLength(3);
      const hues = colors.map(c => hexToHsl(c).h);
      // 三角色应该相隔约120度
      expect(hues[0]).toBe(0);
      expect(hues[1]).toBe(120);
      expect(hues[2]).toBe(240);
    });

    test('generateHarmonyColors generates monochromatic colors', () => {
      const colors = generateHarmonyColors('#FF0000', 'monochromatic', 4);
      expect(colors).toHaveLength(4);
      // 单色方案色相应该相同
      const hues = colors.map(c => hexToHsl(c).h);
      expect(new Set(hues).size).toBe(1);
    });

    test('generateHarmonyColors returns base color for free mode', () => {
      const colors = generateHarmonyColors('#FF0000', 'free', 4);
      expect(colors).toHaveLength(1);
      expect(colors[0]).toBe('#FF0000');
    });
  });

  describe('Color Angle Calculations', () => {
    test('getColorAngleDifference calculates correct difference', () => {
      const diff = getColorAngleDifference('#FF0000', '#00FF00');
      expect(diff).toBe(120);
    });

    test('getColorAngleDifference handles wrap-around', () => {
      const diff = getColorAngleDifference('#FF0000', '#FF00FF');
      expect(diff).toBe(60);
    });
  });

  describe('Harmony Checking', () => {
    test('checkHarmony identifies complementary colors', () => {
      const isComplementary = checkHarmony('#FF0000', '#00FFFF', 'complementary');
      expect(isComplementary).toBe(true);
    });

    test('checkHarmony identifies analogous colors', () => {
      const isAnalogous = checkHarmony('#FF0000', '#FF3300', 'analogous');
      expect(isAnalogous).toBe(true);
    });

    test('checkHarmony identifies triadic colors', () => {
      const isTriadic = checkHarmony('#FF0000', '#00FF00', 'triadic');
      expect(isTriadic).toBe(true);
    });
  });

  describe('Recommendation', () => {
    test('getRecommendedHarmonyType recommends complementary for opposite colors', () => {
      const type = getRecommendedHarmonyType('#FF0000', '#00FFFF');
      expect(type).toBe('complementary');
    });

    test('getRecommendedHarmonyType recommends analogous for close colors', () => {
      const type = getRecommendedHarmonyType('#FF0000', '#FF3300');
      expect(type).toBe('analogous');
    });

    test('getRecommendedHarmonyType recommends triadic for 120-degree colors', () => {
      const type = getRecommendedHarmonyType('#FF0000', '#00FF00');
      expect(type).toBe('triadic');
    });
  });

  describe('Wheel Position', () => {
    test('getColorFromWheelAngle returns correct color', () => {
      const color = getColorFromWheelAngle(0);
      const hsl = hexToHsl(color);
      expect(hsl.h).toBe(0);
    });

    test('getWheelPosition calculates correct position', () => {
      const pos = getWheelPosition(0, 100, 150, 150);
      expect(pos.x).toBe(150);
      expect(pos.y).toBe(50);
    });

    test('getWheelPosition handles 90 degrees', () => {
      const pos = getWheelPosition(90, 100, 150, 150);
      expect(Math.round(pos.x)).toBe(250);
      expect(Math.round(pos.y)).toBe(150);
    });
  });
});

// 手动测试运行器（用于浏览器环境）
export function runManualTests() {
  console.log('Running Color Harmony Tests...\n');

  const tests: { name: string; test: () => boolean }[] = [
    {
      name: 'HEX to HSL conversion',
      test: () => {
        const hsl = hexToHsl('#FF0000');
        return hsl.h === 0 && hsl.s === 100 && hsl.l === 50;
      }
    },
    {
      name: 'Complementary color generation',
      test: () => {
        const colors = generateHarmonyColors('#FF0000', 'complementary', 2);
        return colors.length === 2 && colors[0] === '#FF0000';
      }
    },
    {
      name: 'Triadic color generation',
      test: () => {
        const colors = generateHarmonyColors('#FF0000', 'triadic', 3);
        const hues = colors.map(c => hexToHsl(c).h);
        return hues[0] === 0 && hues[1] === 120 && hues[2] === 240;
      }
    },
    {
      name: 'Color angle difference calculation',
      test: () => {
        const diff = getColorAngleDifference('#FF0000', '#00FF00');
        return diff === 120;
      }
    },
    {
      name: 'Harmony type recommendation',
      test: () => {
        const type = getRecommendedHarmonyType('#FF0000', '#00FFFF');
        return type === 'complementary';
      }
    }
  ];

  let passed = 0;
  let failed = 0;

  tests.forEach(({ name, test }) => {
    try {
      const result = test();
      if (result) {
        console.log(`✅ ${name}`);
        passed++;
      } else {
        console.log(`❌ ${name} - Assertion failed`);
        failed++;
      }
    } catch (error) {
      console.log(`❌ ${name} - Error: ${error}`);
      failed++;
    }
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  return { passed, failed };
}

// 如果直接运行此文件
if (typeof window !== 'undefined') {
  (window as any).runColorHarmonyTests = runManualTests;
}
