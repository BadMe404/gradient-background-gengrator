'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  HarmonyType,
  harmonyRules,
  hexToHsl,
  hslToHex,
  getWheelPosition,
  generateHarmonyColors,
  getRecommendedHarmonyType
} from '@/lib/colorHarmony';
import { Button } from './ui/button';
import { Sparkles, MousePointer2, Wand2 } from 'lucide-react';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  mode: 'free' | 'recommend';
  onModeChange: (mode: 'free' | 'recommend') => void;
  className?: string;
}

// 色轮大小
const WHEEL_SIZE = 280;
const WHEEL_RADIUS = 120;
const CENTER = WHEEL_SIZE / 2;
const INNER_RADIUS = 20; // 内圆半径，避免选择器过于靠近中心

export function ColorWheel({
  colors,
  onColorsChange,
  mode,
  onModeChange,
  className
}: ColorWheelProps) {
  const [selectedHarmony, setSelectedHarmony] = useState<HarmonyType>('complementary');
  const [isDragging, setIsDragging] = useState<number | null>(null);
  const [hoveredHarmony, setHoveredHarmony] = useState<string | null>(null);
  const wheelRef = useRef<SVGSVGElement>(null);

  // 确保至少有两个颜色
  const displayColors = colors.length >= 2 ? colors.slice(0, 2) : [colors[0] || '#5135FF', '#FF5828'];

  // 获取选择器位置（根据色相和饱和度计算半径）
  const getSelectorPosition = useCallback((color: string) => {
    const hsl = hexToHsl(color);
    const angle = hsl.h;
    // 饱和度越高，越靠近边缘；饱和度越低，越靠近中心
    // 将饱和度 0-100 映射到半径 INNER_RADIUS - WHEEL_RADIUS
    const saturationFactor = hsl.s / 100;
    const radius = INNER_RADIUS + (WHEEL_RADIUS - INNER_RADIUS) * saturationFactor;
    return getWheelPosition(angle, radius, CENTER, CENTER);
  }, []);

  // 根据鼠标位置计算颜色
  const calculateColorFromPosition = useCallback((clientX: number, clientY: number): { hue: number; saturation: number } | null => {
    if (!wheelRef.current) return null;

    const rect = wheelRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    // 计算相对于中心的位置
    const dx = x - CENTER;
    const dy = y - CENTER;

    // 计算角度（色相）
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;
    const hue = Math.round(angle);

    // 计算距离中心的距离
    const distance = Math.sqrt(dx * dx + dy * dy);

    // 将距离映射到饱和度 (0-100)
    // 在内圆内饱和度为0，在外圆外饱和度为100
    let saturation = Math.round(((distance - INNER_RADIUS) / (WHEEL_RADIUS - INNER_RADIUS)) * 100);
    saturation = Math.max(0, Math.min(100, saturation));

    return { hue, saturation };
  }, []);

  // 更新颜色
  const updateColor = useCallback((index: number, hue: number, saturation: number) => {
    const currentHsl = hexToHsl(displayColors[index]);
    const newColor = hslToHex({
      h: hue,
      s: saturation,
      l: currentHsl.l
    });

    const newColors = [...displayColors];
    newColors[index] = newColor;

    if (mode === 'recommend' && index === 0) {
      // 推荐模式下，第一个颜色变化时，根据和谐规则更新第二个颜色
      const harmonyColors = generateHarmonyColors(newColor, selectedHarmony, 2);
      if (harmonyColors.length >= 2) {
        newColors[1] = harmonyColors[1];
      }
    }

    onColorsChange(newColors);
  }, [displayColors, mode, selectedHarmony, onColorsChange]);

  // 处理鼠标/触摸事件
  const handleInteraction = useCallback((clientX: number, clientY: number) => {
    if (isDragging === null) return;

    const colorData = calculateColorFromPosition(clientX, clientY);
    if (colorData) {
      updateColor(isDragging, colorData.hue, colorData.saturation);
    }
  }, [isDragging, calculateColorFromPosition, updateColor]);

  // 鼠标事件
  const handleMouseDown = (index: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(index);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    handleInteraction(e.clientX, e.clientY);
  }, [handleInteraction]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(null);
  }, []);

  // 触摸事件
  const handleTouchStart = (index: number) => (e: React.TouchEvent) => {
    setIsDragging(index);
  };

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length > 0) {
      handleInteraction(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, [handleInteraction]);

  useEffect(() => {
    if (isDragging !== null) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove]);

  // 生成色轮的渐变背景
  const generateWheelGradient = () => {
    const segments = 36;
    const segmentAngle = 360 / segments;
    const gradientStops: string[] = [];

    for (let i = 0; i <= segments; i++) {
      const hue = i * segmentAngle;
      const percentage = (i / segments) * 100;
      gradientStops.push(`hsl(${hue}, 100%, 50%) ${percentage}%`);
    }

    return `conic-gradient(from 0deg, ${gradientStops.join(', ')})`;
  };

  // 处理和谐规则变更
  const handleHarmonyChange = (type: HarmonyType) => {
    setSelectedHarmony(type);
    if (mode === 'recommend') {
      const harmonyColors = generateHarmonyColors(displayColors[0], type, 2);
      if (harmonyColors.length >= 2) {
        onColorsChange([harmonyColors[0], harmonyColors[1]]);
      }
    }
  };

  // 自动推荐最佳和谐类型
  const handleAutoRecommend = () => {
    const recommendedType = getRecommendedHarmonyType(displayColors[0], displayColors[1]);
    setSelectedHarmony(recommendedType);
    onModeChange('recommend');
  };

  const pos1 = getSelectorPosition(displayColors[0]);
  const pos2 = getSelectorPosition(displayColors[1]);

  return (
    <div className={cn("space-y-6", className)}>
      {/* 模式切换 */}
      <div className="flex items-center justify-center gap-2 p-1 bg-muted rounded-xl">
        <button
          onClick={() => onModeChange('free')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            mode === 'free'
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <MousePointer2 className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => onModeChange('recommend')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            mode === 'recommend'
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Wand2 className="w-4 h-4" />
          推荐选择
        </button>
      </div>

      {/* 色轮 */}
      <div className="relative flex justify-center">
        <div
          className="relative rounded-full"
          style={{
            width: WHEEL_SIZE,
            height: WHEEL_SIZE,
            background: generateWheelGradient(),
            boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)'
          }}
        >
          {/* 内圆（白色中心） */}
          <div
            className="absolute rounded-full bg-background"
            style={{
              width: WHEEL_SIZE - WHEEL_RADIUS * 2 - 20,
              height: WHEEL_SIZE - WHEEL_RADIUS * 2 - 20,
              top: WHEEL_RADIUS + 10,
              left: WHEEL_RADIUS + 10
            }}
          />

          {/* SVG 层用于选择器 */}
          <svg
            ref={wheelRef}
            width={WHEEL_SIZE}
            height={WHEEL_SIZE}
            className="absolute inset-0 cursor-crosshair"
            style={{ touchAction: 'none' }}
          >
            {/* 连接线 */}
            <line
              x1={pos1.x}
              y1={pos1.y}
              x2={pos2.x}
              y2={pos2.y}
              stroke="rgba(0,0,0,0.2)"
              strokeWidth="2"
              strokeDasharray="4 4"
            />

            {/* 颜色选择器 1 */}
            <g
              transform={`translate(${pos1.x}, ${pos1.y})`}
              onMouseDown={handleMouseDown(0)}
              onTouchStart={handleTouchStart(0)}
              className="cursor-grab active:cursor-grabbing"
            >
              <circle
                r="14"
                fill={displayColors[0]}
                stroke="white"
                strokeWidth="3"
                className="drop-shadow-md"
              />
              <circle
                r="18"
                fill="none"
                stroke="rgba(0,0,0,0.3)"
                strokeWidth="1"
              />
              <text
                y="-20"
                textAnchor="middle"
                className="text-xs font-medium fill-foreground"
                style={{ pointerEvents: 'none' }}
              >
                主色
              </text>
            </g>

            {/* 颜色选择器 2 */}
            <g
              transform={`translate(${pos2.x}, ${pos2.y})`}
              onMouseDown={mode === 'free' ? handleMouseDown(1) : undefined}
              onTouchStart={mode === 'free' ? handleTouchStart(1) : undefined}
              className={cn(
                mode === 'free' ? "cursor-grab active:cursor-grabbing" : "cursor-default"
              )}
            >
              <circle
                r="14"
                fill={displayColors[1]}
                stroke="white"
                strokeWidth="3"
                className="drop-shadow-md"
              />
              <circle
                r="18"
                fill="none"
                stroke="rgba(0,0,0,0.3)"
                strokeWidth="1"
              />
              <text
                y="-20"
                textAnchor="middle"
                className="text-xs font-medium fill-foreground"
                style={{ pointerEvents: 'none' }}
              >
                {mode === 'recommend' ? '推荐' : '辅色'}
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* 和谐规则选择（仅在推荐模式下显示） */}
      {mode === 'recommend' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">和谐规则</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleAutoRecommend}
              className="h-8 text-xs"
            >
              <Sparkles className="w-3 h-3 mr-1" />
              自动推荐
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {harmonyRules
              .filter(rule => rule.type !== 'free')
              .map((rule) => (
                <button
                  key={rule.type}
                  onClick={() => handleHarmonyChange(rule.type)}
                  onMouseEnter={() => setHoveredHarmony(rule.type)}
                  onMouseLeave={() => setHoveredHarmony(null)}
                  className={cn(
                    "p-3 rounded-lg text-left transition-all border",
                    selectedHarmony === rule.type
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-muted"
                  )}
                >
                  <div className="font-medium text-sm">{rule.name}</div>
                  <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {rule.description}
                  </div>
                </button>
              ))}
          </div>
        </div>
      )}

      {/* 当前颜色显示 */}
      <div className="flex items-center justify-center gap-4">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-lg border-2 border-border shadow-sm"
            style={{ backgroundColor: displayColors[0] }}
          />
          <div className="text-xs font-mono text-muted-foreground">
            {displayColors[0].toUpperCase()}
          </div>
        </div>
        <div className="text-muted-foreground">+</div>
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-lg border-2 border-border shadow-sm"
            style={{ backgroundColor: displayColors[1] }}
          />
          <div className="text-xs font-mono text-muted-foreground">
            {displayColors[1].toUpperCase()}
          </div>
        </div>
      </div>

      {/* 提示文字 */}
      <div className="text-center text-xs text-muted-foreground">
        {mode === 'free'
          ? "拖动色轮上的圆点选择颜色，靠近中心饱和度低，靠近边缘饱和度高"
          : "拖动主色，系统将根据和谐规则自动推荐配色"}
      </div>
    </div>
  );
}
