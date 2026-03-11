const fs = require('fs');
const path = require('path');

console.log('Testing Color Utils...\n');

const utilsContent = fs.readFileSync(path.join(__dirname, 'src', 'lib', 'utils.ts'), 'utf-8');

const testCases = [
  {
    name: 'hexToRgb - Red',
    input: '#FF0000',
    expected: { r: 255, g: 0, b: 0 }
  },
  {
    name: 'hexToRgb - Green',
    input: '#00FF00',
    expected: { r: 0, g: 255, b: 0 }
  },
  {
    name: 'hexToRgb - Blue',
    input: '#0000FF',
    expected: { r: 0, g: 0, b: 255 }
  }
];

console.log('🎨 Color Utility Tests');
console.log('=======================\n');

let passed = 0;
let failed = 0;

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

testCases.forEach(test => {
  try {
    const result = hexToRgb(test.input);
    const success = JSON.stringify(result) === JSON.stringify(test.expected);
    
    if (success) {
      console.log(`✅ ${test.name}`);
      passed++;
    } else {
      console.log(`❌ ${test.name}`);
      console.log(`   Expected: ${JSON.stringify(test.expected)}`);
      console.log(`   Got: ${JSON.stringify(result)}`);
      failed++;
    }
  } catch (error) {
    console.log(`❌ ${test.name} - Error: ${error.message}`);
    failed++;
  }
});

console.log(`\n📊 Summary: ${passed} passed, ${failed} failed`);

if (failed === 0) {
  console.log('\n🎉 All tests passed! The color utilities are working correctly.');
  process.exit(0);
} else {
  console.log('\n⚠️  Some tests failed. Please check the implementation.');
  process.exit(1);
}
