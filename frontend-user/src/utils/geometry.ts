/**
 * 几何计算工具函数
 */

/**
 * 判断点是否在多边形内部（射线法）
 * @param point 待判断的点 [lng, lat]
 * @param polygon 多边形顶点数组 [[lng, lat], ...]
 * @returns 是否在多边形内
 */
export function isPointInPolygon(
  point: [number, number],
  polygon: [number, number][]
): boolean {
  if (polygon.length < 3) return false

  const [x, y] = point
  let inside = false

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]

    // 射线法：从点向右发射射线，计算与多边形边的交点数
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi

    if (intersect) {
      inside = !inside
    }
  }

  return inside
}

/**
 * 计算多边形面积（高斯公式/鞋带公式）
 * @param polygon 多边形顶点数组 [[lng, lat], ...]
 * @returns 面积（平方度，需转换为实际面积）
 */
export function calculatePolygonArea(polygon: [number, number][]): number {
  if (polygon.length < 3) return 0

  let area = 0
  const n = polygon.length

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    area += polygon[i][0] * polygon[j][1]
    area -= polygon[j][0] * polygon[i][1]
  }

  return Math.abs(area) / 2
}

/**
 * 计算多边形中心点
 * @param polygon 多边形顶点数组 [[lng, lat], ...]
 * @returns 中心点 [lng, lat]
 */
export function calculatePolygonCenter(
  polygon: [number, number][]
): [number, number] {
  if (polygon.length === 0) return [0, 0]

  let sumLng = 0
  let sumLat = 0

  for (const [lng, lat] of polygon) {
    sumLng += lng
    sumLat += lat
  }

  return [sumLng / polygon.length, sumLat / polygon.length]
}

/**
 * 计算两点之间的距离（简化版，适用于小范围）
 * @param p1 点1 [lng, lat]
 * @param p2 点2 [lng, lat]
 * @returns 距离（度）
 */
export function calculateDistance(
  p1: [number, number],
  p2: [number, number]
): number {
  const dx = p2[0] - p1[0]
  const dy = p2[1] - p1[1]
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * 判断点是否在矩形边界内
 * @param point 待判断的点 [lng, lat]
 * @param bounds 边界 { minLng, maxLng, minLat, maxLat }
 * @returns 是否在边界内
 */
export function isPointInBounds(
  point: [number, number],
  bounds: { minLng: number; maxLng: number; minLat: number; maxLat: number }
): boolean {
  const [lng, lat] = point
  return (
    lng >= bounds.minLng &&
    lng <= bounds.maxLng &&
    lat >= bounds.minLat &&
    lat <= bounds.maxLat
  )
}

/**
 * 获取多边形的边界框
 * @param polygon 多边形顶点数组
 * @returns 边界框 { minLng, maxLng, minLat, maxLat }
 */
export function getPolygonBounds(polygon: [number, number][]): {
  minLng: number
  maxLng: number
  minLat: number
  maxLat: number
} {
  if (polygon.length === 0) {
    return { minLng: 0, maxLng: 0, minLat: 0, maxLat: 0 }
  }

  let minLng = polygon[0][0]
  let maxLng = polygon[0][0]
  let minLat = polygon[0][1]
  let maxLat = polygon[0][1]

  for (const [lng, lat] of polygon) {
    minLng = Math.min(minLng, lng)
    maxLng = Math.max(maxLng, lng)
    minLat = Math.min(minLat, lat)
    maxLat = Math.max(maxLat, lat)
  }

  return { minLng, maxLng, minLat, maxLat }
}
