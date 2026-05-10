const assert = require('node:assert/strict');
const test = require('node:test');

const { getDefaultWindowBounds, keepBoundsInsideWorkArea } = require('../src/shared/windowBounds');

test('getDefaultWindowBounds places the window at the bottom-right with margin', () => {
  const bounds = getDefaultWindowBounds({ x: 0, y: 0, width: 1920, height: 1040 }, 340, 460, 16);

  assert.deepEqual(bounds, {
    x: 1564,
    y: 564,
    width: 340,
    height: 460
  });
});

test('getDefaultWindowBounds respects work area offsets', () => {
  const bounds = getDefaultWindowBounds({ x: 100, y: 50, width: 1200, height: 800 }, 320, 400, 12);

  assert.deepEqual(bounds, {
    x: 968,
    y: 438,
    width: 320,
    height: 400
  });
});

test('keepBoundsInsideWorkArea keeps restored bounds when already visible', () => {
  const restored = { x: 400, y: 300, width: 340, height: 460 };
  const result = keepBoundsInsideWorkArea(restored, { x: 0, y: 0, width: 1920, height: 1040 }, 16);

  assert.deepEqual(result, restored);
});

test('keepBoundsInsideWorkArea moves offscreen bounds back inside', () => {
  const restored = { x: 3000, y: -200, width: 340, height: 460 };
  const result = keepBoundsInsideWorkArea(restored, { x: 0, y: 0, width: 1920, height: 1040 }, 16);

  assert.deepEqual(result, {
    x: 1564,
    y: 16,
    width: 340,
    height: 460
  });
});
