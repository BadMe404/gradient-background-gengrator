'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ColorWheel } from '@/components/ColorWheel';
import {
  generateHarmonyColors,
  hexToHsl,
  hslToHex,
  getColorAngleDifference,
  checkHarmony,
  getRecommendedHarmonyType,
  HarmonyType,
  harmonyRules
} from '@/lib/colorHarmony';
import { Check, X, RefreshCw } from 'lucide-react';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

export default function TestPage() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [wheelColors, setWheelColors] = useState(['#5135FF', '#FF5828']);
  const [wheelMode, setWheelMode] = useState<'free' | 'recommend'>('free');
  const [isRunning, setIsRunning] = useState(false);

  const runTests = () => {
    setIsRunning(true);
    const results: TestResult[] = [];

    // 测试颜色转换
    try {
      const hsl = hexToHsl('#FF0000');
      const passed = hsl.h === 0 && hsl.s === 100 && hsl.l === 50;
      results.push({
        name: 'HEX 转 HSL',
        passed,
        message: passed ? '红色转换正确' : `期望 h=0, s=100, l=50, 实际 h=${hsl.h}, s=${hsl.s}, l=${hsl.l}`
      });
    } catch (e) {
      results.push({ name: 'HEX 转 HSL', passed: false, message: '执行出错' });
    }

    // 测试互补色生成
    try {
      const colors = generateHarmonyColors('#FF0000', 'complementary', 2);
      const passed = colors.length === 2 && colors[0] === '#FF0000';
      results.push({
        name: '互补色生成',
        passed,
        message: passed ? `生成了 ${colors.length} 种颜色` : '生成失败'
      });
    } catch (e) {
      results.push({ name: '互补色生成', passed: false, message: '执行出错' });
    }

    // 测试三角色生成
    try {
      const colors = generateHarmonyColors('#FF0000', 'triadic', 3);
      const hues = colors.map(c => hexToHsl(c).h);
      const passed = hues[0] === 0 && hues[1] === 120 && hues[2] === 240;
      results.push({
        name: '三角色生成',
        passed,
        message: passed ? `色相: ${hues.join(', ')}` : `色相不符合预期: ${hues.join(', ')}`
      });
    } catch (e) {
      results.push({ name: '三角色生成', passed: false, message: '执行出错' });
    }

    // 测试角度差计算
    try {
      const diff = getColorAngleDifference('#FF0000', '#00FF00');
      const passed = diff === 120;
      results.push({
        name: '色轮角度差',
        passed,
        message: passed ? '红绿相差 120 度' : `期望 120, 实际 ${diff}`
      });
    } catch (e) {
      results.push({ name: '色轮角度差', passed: false, message: '执行出错' });
    }

    // 测试和谐检测
    try {
      const isComp = checkHarmony('#FF0000', '#00FFFF', 'complementary');
      results.push({
        name: '互补色检测',
        passed: isComp,
        message: isComp ? '正确识别互补色' : '未能识别红青互补'
      });
    } catch (e) {
      results.push({ name: '互补色检测', passed: false, message: '执行出错' });
    }

    // 测试推荐算法
    try {
      const type = getRecommendedHarmonyType('#FF0000', '#00FFFF');
      const passed = type === 'complementary';
      results.push({
        name: '和谐推荐',
        passed,
        message: passed ? '推荐互补色' : `期望 complementary, 实际 ${type}`
      });
    } catch (e) {
      results.push({ name: '和谐推荐', passed: false, message: '执行出错' });
    }

    // 测试单色生成
    try {
      const colors = generateHarmonyColors('#8B5CF6', 'monochromatic', 4);
      const hues = colors.map(c => hexToHsl(c).h);
      const uniqueHues = new Set(hues).size;
      const passed = uniqueHues === 1;
      results.push({
        name: '单色方案',
        passed,
        message: passed ? `生成了 ${colors.length} 种同色相颜色` : `色相不统一: ${hues.join(', ')}`
      });
    } catch (e) {
      results.push({ name: '单色方案', passed: false, message: '执行出错' });
    }

    setTestResults(results);
    setIsRunning(false);
  };

  useEffect(() => {
    runTests();
  }, []);

  const passedCount = testResults.filter(r => r.passed).length;
  const totalCount = testResults.length;

  return (
    <div className="min-h-screen bg-background py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">色彩和谐算法测试</h1>
          <p className="text-muted-foreground">验证色彩选择模块的各项功能</p>
        </div>

        {/* 测试结果概览 */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">测试结果</h2>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                通过: <span className="text-green-600 font-bold">{passedCount}</span> / {totalCount}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={runTests}
                disabled={isRunning}
              >
                <RefreshCw className={cn("w-4 h-4 mr-2", isRunning && "animate-spin")} />
                重新测试
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {testResults.map((result, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg",
                  result.passed ? "bg-green-50 dark:bg-green-950/20" : "bg-red-50 dark:bg-red-950/20"
                )}
              >
                <div className="flex items-center gap-3">
                  {result.passed ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <X className="w-5 h-5 text-red-600" />
                  )}
                  <span className="font-medium">{result.name}</span>
                </div>
                <span className={cn(
                  "text-sm",
                  result.passed ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
                )}>
                  {result.message}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* 色轮组件测试 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">色轮组件测试</h2>
          <div className="flex justify-center">
            <ColorWheel
              colors={wheelColors}
              onColorsChange={setWheelColors}
              mode={wheelMode}
              onModeChange={setWheelMode}
            />
          </div>
        </Card>

        {/* 和谐规则展示 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">和谐规则展示</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {harmonyRules.filter(r => r.type !== 'free').map((rule) => {
              const demoColors = generateHarmonyColors('#5135FF', rule.type, 4);
              return (
                <div key={rule.type} className="border border-border rounded-lg p-4">
                  <div className="font-medium mb-1">{rule.name}</div>
                  <div className="text-xs text-muted-foreground mb-3">{rule.description}</div>
                  <div className="flex gap-1">
                    {demoColors.map((color, i) => (
                      <div
                        key={i}
                        className="flex-1 h-8 rounded"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 实时演示 */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">实时演示</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-lg border-2 border-border"
                style={{ backgroundColor: wheelColors[0] }}
              />
              <div className="text-2xl text-muted-foreground">+</div>
              <div
                className="w-16 h-16 rounded-lg border-2 border-border"
                style={{ backgroundColor: wheelColors[1] }}
              />
              <div className="text-2xl text-muted-foreground">=</div>
              <div
                className="w-32 h-16 rounded-lg border-2 border-border"
                style={{
                  background: `linear-gradient(135deg, ${wheelColors[0]}, ${wheelColors[1]})`
                }}
              />
            </div>
            <div className="text-sm text-muted-foreground">
              当前模式: {wheelMode === 'free' ? '自由选择' : '推荐选择'}
              <br />
              推荐和谐类型: {getRecommendedHarmonyType(wheelColors[0], wheelColors[1])}
            </div>
          </div>
        </Card>

      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
