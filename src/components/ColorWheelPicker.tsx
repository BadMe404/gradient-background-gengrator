'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { hexToHsl, hslToHex, getBestComplementaryColor, recommendColors, ColorHarmony } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ColorWheelPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

export enum SelectionMode {
  FREE = 'free',
  RECOMMENDED = 'recommended'
}

export function ColorWheelPicker({ colors, onColorsChange }: ColorWheelPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<SelectionMode>(SelectionMode.FREE);
  const [selectedHarmony, setSelectedHarmony] = useState<ColorHarmony>(ColorHarmony.COMPLEMENTARY);
  const [primaryColor, setPrimaryColor] = useState<string>(colors[0] || '#5135FF');
  const [isDragging, setIsDragging] = useState(false);

  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = (angle + 1) * Math.PI / 180;

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, hslToHex(angle, 100, 100));
      gradient.addColorStop(0.5, hslToHex(angle, 100, 50));
      gradient.addColorStop(1, hslToHex(angle, 100, 0));

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    const innerRadius = radius * 0.3;
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  const getColorFromPosition = useCallback((x: number, y: number): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '#000000';

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > radius) return '#000000';

    let angle = Math.atan2(dy, dx) * 180 / Math.PI;
    if (angle < 0) angle += 360;

    const saturation = (distance / radius) * 100;
    const lightness = 50;

    return hslToHex(angle, saturation, lightness);
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    handleColorSelect(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      handleColorSelect(e);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleColorSelect = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const color = getColorFromPosition(x, y);
    
    if (mode === SelectionMode.FREE) {
      const newColors = [...colors];
      if (newColors.length < 2) {
        newColors.push(color);
      } else {
        newColors[0] = newColors[1];
        newColors[1] = color;
      }
      onColorsChange(newColors);
    } else {
      setPrimaryColor(color);
      const recommended = getBestComplementaryColor(color);
      onColorsChange([color, recommended]);
    }
  };

  const handleHarmonyChange = (harmony: ColorHarmony) => {
    setSelectedHarmony(harmony);
    const recs = recommendColors(primaryColor, harmony);
    onColorsChange([primaryColor, recs[0]]);
  };

  const handlePrimaryColorChange = (color: string) => {
    setPrimaryColor(color);
    if (mode === SelectionMode.RECOMMENDED) {
      const recommended = getBestComplementaryColor(color);
      onColorsChange([color, recommended]);
    }
  };

  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <Button
          variant={mode === SelectionMode.FREE ? 'default' : 'outline'}
          onClick={() => setMode(SelectionMode.FREE)}
          className="flex-1"
        >
          自由选择
        </Button>
        <Button
          variant={mode === SelectionMode.RECOMMENDED ? 'default' : 'outline'}
          onClick={() => {
            setMode(SelectionMode.RECOMMENDED);
            const recommended = getBestComplementaryColor(colors[0] || primaryColor);
            onColorsChange([colors[0] || primaryColor, recommended]);
          }}
          className="flex-1"
        >
          推荐搭配
        </Button>
      </div>

      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          className="cursor-crosshair rounded-full border-2 border-border shadow-lg"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      {mode === SelectionMode.RECOMMENDED && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => handlePrimaryColorChange(e.target.value)}
              className="w-12 h-12 rounded-xl cursor-pointer border-2 border-border"
            />
            <div className="flex-1">
              <p className="text-sm font-medium text-muted-foreground">主色调</p>
              <p className="font-mono text-sm">{primaryColor.toUpperCase()}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">色彩搭配模式</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(ColorHarmony).map((harmony) => (
                <Button
                  key={harmony}
                  variant={selectedHarmony === harmony ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleHarmonyChange(harmony)}
                >
                  {harmony === ColorHarmony.COMPLEMENTARY && '互补色'}
                  {harmony === ColorHarmony.ANALOGOUS && '邻近色'}
                  {harmony === ColorHarmony.TRIADIC && '三角色'}
                  {harmony === ColorHarmony.SPLIT_COMPLEMENTARY && '分裂互补'}
                  {harmony === ColorHarmony.MONOCHROMATIC && '单色系'}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">当前选择的颜色</p>
        <div className="grid grid-cols-2 gap-3">
          {colors.slice(0, 2).map((color, index) => (
            <div key={index} className="space-y-1">
              <div
                className="h-16 rounded-lg border-2 border-border shadow-sm"
                style={{ backgroundColor: color }}
              />
              <p className="text-xs font-mono text-center text-muted-foreground">
                {color.toUpperCase()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
