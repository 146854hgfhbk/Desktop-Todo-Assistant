function toFiniteNumber(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value, min, max) {
  if (min > max) {
    return min;
  }

  return Math.min(Math.max(value, min), max);
}

function getDefaultWindowBounds(workArea, width, height, margin = 16) {
  const areaX = toFiniteNumber(workArea && workArea.x, 0);
  const areaY = toFiniteNumber(workArea && workArea.y, 0);
  const areaWidth = toFiniteNumber(workArea && workArea.width, 0);
  const areaHeight = toFiniteNumber(workArea && workArea.height, 0);
  const windowWidth = toFiniteNumber(width, 0);
  const windowHeight = toFiniteNumber(height, 0);
  const inset = Math.max(0, toFiniteNumber(margin, 0));

  return {
    x: areaX + areaWidth - windowWidth - inset,
    y: areaY + areaHeight - windowHeight - inset,
    width: windowWidth,
    height: windowHeight
  };
}

function keepBoundsInsideWorkArea(bounds, workArea, margin = 16) {
  const areaX = toFiniteNumber(workArea && workArea.x, 0);
  const areaY = toFiniteNumber(workArea && workArea.y, 0);
  const areaWidth = toFiniteNumber(workArea && workArea.width, 0);
  const areaHeight = toFiniteNumber(workArea && workArea.height, 0);
  const windowX = toFiniteNumber(bounds && bounds.x, areaX);
  const windowY = toFiniteNumber(bounds && bounds.y, areaY);
  const windowWidth = toFiniteNumber(bounds && bounds.width, 0);
  const windowHeight = toFiniteNumber(bounds && bounds.height, 0);
  const inset = Math.max(0, toFiniteNumber(margin, 0));

  const minX = areaX + inset;
  const maxX = areaX + areaWidth - windowWidth - inset;
  const minY = areaY + inset;
  const maxY = areaY + areaHeight - windowHeight - inset;

  return {
    x: clamp(windowX, minX, maxX),
    y: clamp(windowY, minY, maxY),
    width: windowWidth,
    height: windowHeight
  };
}

module.exports = {
  getDefaultWindowBounds,
  keepBoundsInsideWorkArea
};
