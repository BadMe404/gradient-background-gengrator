/**
 * 色彩和谐算法库
 * 基于色彩理论实现多种色彩和谐规则
 */

export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'splitComplementary' | 'tetradic' | 'monochromatic' | 'free';

export interface HarmonyRule {
  name: string;
  type: HarmonyType;
  description: string;
  angleOffsets: number[];
}

// 色彩和谐规则定义
export const harmonyRules: HarmonyRule[] = [
  {
    name: '自由选择',
    type: 'free',
    description: '自由选择和搭配颜色',
    angleOffsets: [0]
  },
  {
    name: '互补色',
    type: 'complementary',
    description: '色轮上相对的两种颜色，形成强烈对比',
    angleOffsets: [0, 180]
  },
  {
    name: '类似色',
    type: 'analogous',
    description: '色轮上相邻的颜色，和谐统一',
    angleOffsets: [0, 30, -30]
  },
  {
    name: '三角色',
    type: 'triadic',
    description: '色轮上等距的三种颜色，平衡而丰富',
    angleOffsets: [0, 120, 240]
  },
  {
    name: '分裂互补色',
    type: 'splitComplementary',
    description: '一种颜色与其互补色两侧的颜色',
    angleOffsets: [0, 150, 210]
  },
  {
    name: '四角色',
    type: 'tetradic',
    description: '色轮上形成矩形的四种颜色',
    angleOffsets: [0, 90, 180, 270]
  },
  {
    name: '单色',
    type: 'monochromatic',
    description: '同一色相的不同明度和饱和度',
    angleOffsets: [0]
  }
];

// HSL 颜色接口
export interface HSLColor {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

// RGB 颜色接口
export interface RGBColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

/**
 * 将 HEX 颜色转换为 HSL
 */
export function hexToHsl(hex: string): HSLColor {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb);
}

/**
 * 将 HSL 颜色转换为 HEX
 */
export function hslToHex(hsl: HSLColor): string {
  const rgb = hslToRgb(hsl);
  return rgbToHex(rgb);
}

/**
 * 将 HEX 颜色转换为 RGB
 */
export function hexToRgb(hex: string): RGBColor {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return { r, g, b };
}

/**
 * 将 RGB 颜色转换为 HEX
 */
export function rgbToHex(rgb: RGBColor): string {
  const toHex = (n: number) => {
    const hex = Math.round(n).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`.toUpperCase();
}

/**
 * 将 RGB 颜色转换为 HSL
 */
export function rgbToHsl(rgb: RGBColor): HSLColor {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将 HSL 颜色转换为 RGB
 */
export function hslToRgb(hsl: HSLColor): RGBColor {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

/**
 * 根据基准色和和谐规则生成配色方案
 */
export function generateHarmonyColors(
  baseColor: string,
  harmonyType: HarmonyType,
  count: number = 4
): string[] {
  if (harmonyType === 'free') {
    return [baseColor];
  }

  const baseHsl = hexToHsl(baseColor);
  const rule = harmonyRules.find(r => r.type === harmonyType);

  if (!rule) return [baseColor];

  const colors: string[] = [];

  if (harmonyType === 'monochromatic') {
    // 单色方案：改变饱和度和亮度
    const saturations = [20, 40, 60, 80, 100].slice(0, count);
    const lightnesses = [20, 40, 60, 80].slice(0, count);

    for (let i = 0; i < count; i++) {
      colors.push(hslToHex({
        h: baseHsl.h,
        s: saturations[i] || baseHsl.s,
        l: lightnesses[i] || baseHsl.l
      }));
    }
  } else {
    // 其他方案：基于角度偏移
    for (const offset of rule.angleOffsets) {
      const newHue = (baseHsl.h + offset + 360) % 360;
      colors.push(hslToHex({
        h: newHue,
        s: baseHsl.s,
        l: baseHsl.l
      }));
    }
  }

  return colors;
}

/**
 * 计算两种颜色在色轮上的角度差
 */
export function getColorAngleDifference(color1: string, color2: string): number {
  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);
  let diff = Math.abs(hsl1.h - hsl2.h);
  if (diff > 180) diff = 360 - diff;
  return diff;
}

/**
 * 判断两种颜色是否符合某种和谐规则
 */
export function checkHarmony(color1: string, color2: string, harmonyType: HarmonyType): boolean {
  const diff = getColorAngleDifference(color1, color2);

  switch (harmonyType) {
    case 'complementary':
      return Math.abs(diff - 180) < 15;
    case 'analogous':
      return diff < 40;
    case 'triadic':
      return Math.abs(diff - 120) < 15 || Math.abs(diff - 240) < 15;
    case 'splitComplementary':
      return Math.abs(diff - 150) < 15 || Math.abs(diff - 210) < 15;
    default:
      return true;
  }
}

/**
 * 获取推荐的最佳和谐类型
 */
export function getRecommendedHarmonyType(color1: string, color2: string): HarmonyType {
  const diff = getColorAngleDifference(color1, color2);

  if (Math.abs(diff - 180) < 15) return 'complementary';
  if (diff < 40) return 'analogous';
  if (Math.abs(diff - 120) < 15 || Math.abs(diff - 240) < 15) return 'triadic';
  if (Math.abs(diff - 90) < 15) return 'tetradic';
  if (Math.abs(diff - 150) < 15 || Math.abs(diff - 210) < 15) return 'splitComplementary';

  return 'free';
}

/**
 * 根据色轮上的角度获取颜色
 */
export function getColorFromWheelAngle(angle: number, saturation: number = 80, lightness: number = 50): string {
  const hue = (angle + 360) % 360;
  return hslToHex({ h: hue, s: saturation, l: lightness });
}

/**
 * 获取色轮上某角度的坐标位置
 */
export function getWheelPosition(angle: number, radius: number, centerX: number, centerY: number): { x: number; y: number } {
  const radian = (angle - 90) * (Math.PI / 180);
  return {
    x: centerX + radius * Math.cos(radian),
    y: centerY + radius * Math.sin(radian)
  };
}
