/**
 * 基于种子伪随机数生成器，确保相同颜色生成相同的渐变效果
 */
class SeededRandom {
  private seed: number;

  constructor(seed: string) {
    // 使用字符串种子生成数字种子
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      const char = seed.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    this.seed = Math.abs(hash) || 1;
  }

  // 生成 0-1 之间的伪随机数
  next(): number {
    // 使用线性同余生成器 (LCG)
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  // 生成指定范围的随机数
  range(min: number, max: number): number {
    return this.next() * (max - min) + min;
  }
}

function createRadialGradient(id: number, color: string, rng: SeededRandom) {
  const fx = rng.range(0, 0.5).toFixed(18);
  const fy = 0.5;
  return `
    <radialGradient id="rg${id}" fx="${fx}" fy="${fy}">
      <stop offset="0%" stop-color="${color}" />
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
  `;
}

function createRect(gradientId: number, rng: SeededRandom) {
  const scaleX = rng.range(0.7, 1.5).toFixed(3);
  const scaleY = rng.range(0.7, 1.5).toFixed(3);
  const skewX = rng.range(-10, 10).toFixed(2);
  const rotate = rng.range(0, 360).toFixed(2);
  const tx = rng.range(-200, 200).toFixed(2);
  const ty = rng.range(-200, 200).toFixed(2);
  return `
    <rect x="0" y="0" width="100%" height="100%" class="rect rect${gradientId}"
      transform="translate(300 300) scale(${scaleX} ${scaleY}) skewX(${skewX}) rotate(${rotate}) translate(${tx} ${ty}) translate(-300 -300)"/>
  `;
}

export interface GradientOptions {
  colors: string[];
  width?: number;
  height?: number;
}

export function generateRandomSVG({ colors, width = 600, height = 400 }: GradientOptions): string {
  // 使用颜色组合作为种子，确保相同颜色生成相同的渐变效果
  const seed = colors.join('-') + `-${width}-${height}`;
  const rng = new SeededRandom(seed);

  const gradients: string[] = [];
  const rects: string[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < colors.length; j++) {
      const color = colors[j];
      gradients.push(createRadialGradient(j, color, rng));
      rects.push(createRect(j, rng));
    }
  }
  return `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" preserveAspectRatio="xMidYMid meet">
    <defs>
      <clipPath id="clip">
        <rect width="${width}" height="${height}" />
      </clipPath>
      <style>
        #bg {fill:${colors[0]}}
        ${colors.map((_, index) => `.rect${index} {fill:url(#rg${index})}`).join('')}
      </style>
      ${gradients.join("\n")}
    </defs>
    <g clip-path="url(#clip)">
      <rect id="bg" x="0" y="0" width="100%" height="100%"/>
      ${rects.join("\n")}
    </g>
  </svg>
  `;
}
