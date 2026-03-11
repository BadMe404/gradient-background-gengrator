import { useState, useCallback, useEffect, useRef } from 'react';
import { generateRandomSVG } from '@/lib/services/gradientGenerator';
import { colorToParam } from '@/lib/utils';

export function useGradientGenerator() {
  const [colors, setColors] = useState<string[]>(['#5135FF', '#FF5828', '#F69CFF', '#FFA50F']);
  const [width, setWidth] = useState(600);
  const [height, setHeight] = useState(400);
  const [svgContent, setSvgContent] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  // 使用 ref 来跟踪是否已经初始加载
  const isInitialLoad = useRef(true);
  // 使用 ref 来存储上一次的 colors，避免不必要的重新生成
  const prevColorsRef = useRef<string[]>(colors);
  const prevWidthRef = useRef<number>(width);
  const prevHeightRef = useRef<number>(height);

  const generateGradient = useCallback(async (force: boolean = false) => {
    // 检查是否真的需要重新生成
    const colorsChanged = JSON.stringify(prevColorsRef.current) !== JSON.stringify(colors);
    const widthChanged = prevWidthRef.current !== width;
    const heightChanged = prevHeightRef.current !== height;

    // 如果没有变化且不是强制刷新，则跳过
    if (!force && !colorsChanged && !widthChanged && !heightChanged && svgContent) {
      return;
    }

    setIsGenerating(true);
    try {
      const params = new URLSearchParams();
      colors.forEach(color => params.append('colors', colorToParam(color)));
      params.append('width', width.toString());
      params.append('height', height.toString());
      const response = await fetch(`/api?${params.toString()}`);
      const svg = await response.text();
      setSvgContent(svg);

      // 更新上一次的状态
      prevColorsRef.current = [...colors];
      prevWidthRef.current = width;
      prevHeightRef.current = height;
    } catch (error) {
      console.error('Error generating gradient:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [colors, width, height, svgContent]);

  // 初始加载时生成一次
  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      generateGradient(true);
    }
  }, [generateGradient]);

  // 当 colors、width 或 height 变化时重新生成
  useEffect(() => {
    if (!isInitialLoad.current) {
      generateGradient();
    }
  }, [colors, width, height, generateGradient]);

  const downloadGradient = useCallback(() => {
    if (!svgContent) return;

    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gradient-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [svgContent]);

  return {
    colors,
    setColors,
    width,
    setWidth,
    height,
    setHeight,
    svgContent,
    isGenerating,
    generateGradient: () => generateGradient(true),
    downloadGradient
  };
}
