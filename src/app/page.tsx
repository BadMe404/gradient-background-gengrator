'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGradientGenerator } from '@/hooks/useGradientGenerator';
import { colorPresets } from '@/lib/constants';
import { colorToParam } from '@/lib/utils';
import { Download, RefreshCw, Plus, Trash2, Palette, Sparkles, Layers, Code, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ColorWheel } from '@/components/ColorWheel';
import { generateHarmonyColors, HarmonyType } from '@/lib/colorHarmony';

export default function GradientGenerator() {
  const {
    colors,
    setColors,
    width,
    setWidth,
    height,
    setHeight,
    svgContent,
    isGenerating,
    generateGradient,
    downloadGradient
  } = useGradientGenerator();

  const [newColor, setNewColor] = useState('');
  const [apiLinkCopied, setApiLinkCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [colorMode, setColorMode] = useState<'wheel' | 'list'>('wheel');
  const [wheelMode, setWheelMode] = useState<'free' | 'recommend'>('free');
  const [selectedHarmony, setSelectedHarmony] = useState<HarmonyType>('complementary');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 当色轮颜色变化时更新颜色列表
  const handleWheelColorsChange = (wheelColors: string[]) => {
    // 保留原有颜色列表中的其他颜色，只更新前两个
    const newColors = [...colors];
    newColors[0] = wheelColors[0];
    if (wheelColors[1]) {
      if (newColors.length > 1) {
        newColors[1] = wheelColors[1];
      } else {
        newColors.push(wheelColors[1]);
      }
    }
    setColors(newColors);
  };

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...colors];
    newColors[index] = color;
    setColors(newColors);
  };

  const addColor = () => {
    if (newColor && colors.length < 8) {
      setColors([...colors, newColor]);
      setNewColor('');
    }
  };

  const removeColor = (index: number) => {
    if (colors.length > 1) {
      const newColors = colors.filter((_, i) => i !== index);
      setColors(newColors);
    }
  };

  const applyPreset = (preset: typeof colorPresets[0]) => {
    setColors(preset.colors);
  };

  // 应用和谐配色方案
  const applyHarmonyColors = (baseColor: string, harmonyType: HarmonyType) => {
    const harmonyColors = generateHarmonyColors(baseColor, harmonyType, 4);
    setColors(harmonyColors);
  };

  const generateApiLink = () => {
    if (!mounted) return '';
    const baseUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/api`
      : '/api';
    const params = new URLSearchParams();
    colors.forEach(color => params.append('colors', colorToParam(color)));
    params.append('width', width.toString());
    params.append('height', height.toString());
    return `${baseUrl}?${params.toString()}`;
  };

  const copyApiLink = async () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        const apiLink = generateApiLink();
        await navigator.clipboard.writeText(apiLink);
        setApiLinkCopied(true);
        setTimeout(() => setApiLinkCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy API link:', err);
      }
    }
  };

  // 获取色轮显示的颜色（前两个）
  const wheelColors = colors.slice(0, 2);

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-12">

        {/* Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2 animate-fade-in">
            <Palette className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-foreground tracking-tight">
            Gradient Generator
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground font-sans max-w-2xl mx-auto leading-relaxed">
            Create stunning, randomized SVG gradients for your next project.
            <span className="text-primary font-medium ml-1">Simple, fast, and open source.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Left Column: Preview */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-card rounded-2xl shadow-sm border border-border p-1.5 sm:p-2">
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-muted/30 flex items-center justify-center border border-border/50">
                {svgContent ? (
                  <div
                    dangerouslySetInnerHTML={{ __html: svgContent }}
                    className="w-full h-full transform transition-transform duration-500 hover:scale-[1.01] [&>svg]:w-full [&>svg]:h-full"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-muted border-t-primary"></div>
                    <span className="text-sm font-medium font-display">Generating...</span>
                  </div>
                )}

                <div className="absolute top-4 right-4 flex gap-2">
                  <Button
                    onClick={generateGradient}
                    disabled={isGenerating}
                    size="sm"
                    className="bg-white/90 dark:bg-black/80 hover:bg-white dark:hover:bg-black text-foreground shadow-sm backdrop-blur-sm border border-black/5 dark:border-white/10"
                  >
                    <RefreshCw className={cn("w-4 h-4 mr-2", isGenerating && "animate-spin")} />
                    Regenerate
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
               <Button
                onClick={downloadGradient}
                disabled={!svgContent}
                className="flex-1 h-12 text-base font-medium shadow-md hover:shadow-lg transition-all"
              >
                <Download className="w-5 h-5 mr-2" />
                Download SVG
              </Button>
              <Button
                variant="outline"
                className="flex-1 h-12 text-base font-medium border-2 hover:bg-muted/50"
                onClick={copyApiLink}
              >
                 <Code className="w-5 h-5 mr-2" />
                 {apiLinkCopied ? 'Link Copied!' : 'Copy API Link'}
              </Button>
            </div>

            {/* API Section */}
            <div className="bg-muted/30 rounded-xl border border-border p-6 space-y-4">
              <div className="flex items-center gap-2 font-display text-lg font-semibold">
                <Zap className="w-5 h-5 text-chart-2" />
                <span>Developer API</span>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 font-mono text-xs sm:text-sm text-muted-foreground break-all shadow-sm">
                {generateApiLink() || 'Loading...'}
              </div>
               <div className="flex gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span>Hex colors required</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-chart-2"></div>
                    <span>Auto-optimized</span>
                  </div>
                </div>
            </div>
          </div>

          {/* Right Column: Controls */}
          <div className="lg:col-span-5 space-y-8">

            {/* Dimensions */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                 <Layers className="w-5 h-5 text-primary" />
                 <h2 className="font-display font-semibold text-lg">Dimensions</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Width</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={width}
                      onChange={(e) => setWidth(Number(e.target.value))}
                      className="font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">px</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Height</label>
                  <div className="relative">
                    <Input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="font-mono"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">px</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Colors - 新版色轮选择 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-semibold text-lg">Colors</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setColorMode('wheel')}
                    className={cn(
                      "px-3 py-1 rounded-md text-xs font-medium transition-colors",
                      colorMode === 'wheel'
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    色轮
                  </button>
                  <button
                    onClick={() => setColorMode('list')}
                    className={cn(
                      "px-3 py-1 rounded-md text-xs font-medium transition-colors",
                      colorMode === 'list'
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    列表
                  </button>
                </div>
              </div>

              {/* 色轮模式 */}
              {colorMode === 'wheel' && (
                <ColorWheel
                  colors={wheelColors}
                  onColorsChange={handleWheelColorsChange}
                  mode={wheelMode}
                  onModeChange={setWheelMode}
                />
              )}

              {/* 列表模式 */}
              {colorMode === 'list' && (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {colors.map((color, index) => (
                    <div key={index} className="flex items-center gap-3 group">
                      <div className="relative flex-shrink-0">
                         <Input
                          type="color"
                          value={color}
                          onChange={(e) => handleColorChange(index, e.target.value)}
                          className="w-12 h-12 p-1 rounded-xl cursor-pointer border-2 hover:border-primary transition-colors"
                        />
                      </div>
                      <Input
                        type="text"
                        value={color.toUpperCase()}
                        onChange={(e) => handleColorChange(index, e.target.value)}
                        className="font-mono text-sm tracking-wider uppercase"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeColor(index)}
                        disabled={colors.length <= 1}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}

                   {colors.length < 8 && (
                    <div className="flex items-center gap-3 pt-2">
                       <div className="relative flex-shrink-0">
                          <Input
                            type="color"
                            value={newColor || '#000000'}
                            onChange={(e) => setNewColor(e.target.value)}
                             className="w-12 h-12 p-1 rounded-xl cursor-pointer border-2 border-dashed border-muted-foreground/30 hover:border-primary transition-colors"
                          />
                       </div>
                       <Input
                          type="text"
                          placeholder="#000000"
                          value={newColor.toUpperCase()}
                          onChange={(e) => setNewColor(e.target.value)}
                          className="font-mono text-sm tracking-wider uppercase"
                        />
                       <Button
                        onClick={addColor}
                        disabled={!newColor}
                        className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                   )}
                </div>
              )}

              {/* 颜色数量指示 */}
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>当前颜色数</span>
                <span className="font-mono bg-muted px-2 py-1 rounded-md">
                  {colors.length}/8
                </span>
              </div>

              {/* 高级选项 */}
              <div className="border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex items-center justify-between p-3 text-sm font-medium hover:bg-muted/50 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    高级配色选项
                  </span>
                  {showAdvanced ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="p-3 border-t border-border space-y-3">
                    <div className="text-xs text-muted-foreground mb-2">
                      基于当前主色生成和谐配色方案
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => applyHarmonyColors(colors[0], 'complementary')}
                        className="text-xs justify-start"
                      >
                        <div className="w-3 h-3 rounded-full mr-2" style={{
                          background: `linear-gradient(90deg, ${colors[0]}, ${generateHarmonyColors(colors[0], 'complementary', 2)[1]})`
                        }} />
                        互补色
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => applyHarmonyColors(colors[0], 'analogous')}
                        className="text-xs justify-start"
                      >
                        <div className="w-3 h-3 rounded-full mr-2" style={{
                          background: `linear-gradient(90deg, ${generateHarmonyColors(colors[0], 'analogous', 3).join(', ')})`
                        }} />
                        类似色
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => applyHarmonyColors(colors[0], 'triadic')}
                        className="text-xs justify-start"
                      >
                        <div className="w-3 h-3 rounded-full mr-2" style={{
                          background: `linear-gradient(90deg, ${generateHarmonyColors(colors[0], 'triadic', 3).join(', ')})`
                        }} />
                        三角色
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => applyHarmonyColors(colors[0], 'monochromatic')}
                        className="text-xs justify-start"
                      >
                        <div className="w-3 h-3 rounded-full mr-2" style={{
                          background: `linear-gradient(90deg, ${generateHarmonyColors(colors[0], 'monochromatic', 3).join(', ')})`
                        }} />
                        单色
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Presets */}
             <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-border">
                 <Sparkles className="w-5 h-5 text-primary" />
                 <h2 className="font-display font-semibold text-lg">Presets</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {colorPresets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="group relative overflow-hidden rounded-lg aspect-[3/2] border border-border shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5"
                  >
                    <div
                      className="absolute inset-0"
                      style={{ background: `linear-gradient(135deg, ${preset.colors.join(', ')})` }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 to-transparent">
                      <span className="text-xs font-medium text-white drop-shadow-sm">
                        {preset.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
