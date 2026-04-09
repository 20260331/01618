import { describe, it, expect } from 'vitest'
import {
  isPointInPolygon,
  calculatePolygonArea,
  calculatePolygonCenter,
  calculateDistance,
  isPointInBounds,
  getPolygonBounds
} from '../geometry'

describe('geometry utils', () => {
  describe('isPointInPolygon', () => {
    const square: [number, number][] = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10]
    ]

    it('应该返回 true 当点在多边形内部', () => {
      expect(isPointInPolygon([5, 5], square)).toBe(true)
      expect(isPointInPolygon([1, 1], square)).toBe(true)
      expect(isPointInPolygon([9, 9], square)).toBe(true)
    })

    it('应该返回 false 当点在多边形外部', () => {
      expect(isPointInPolygon([15, 5], square)).toBe(false)
      expect(isPointInPolygon([-1, 5], square)).toBe(false)
      expect(isPointInPolygon([5, 15], square)).toBe(false)
      expect(isPointInPolygon([5, -1], square)).toBe(false)
    })

    it('应该处理空多边形', () => {
      expect(isPointInPolygon([5, 5], [])).toBe(false)
    })

    it('应该处理少于3个点的多边形', () => {
      expect(isPointInPolygon([5, 5], [[0, 0], [10, 10]])).toBe(false)
    })

    // 测试上海街镇边界场景
    it('应该正确判断上海坐标点', () => {
      const pudongBoundary: [number, number][] = [
        [121.4955, 31.2297],
        [121.5155, 31.2297],
        [121.5155, 31.2497],
        [121.4955, 31.2497]
      ]
      // 陆家嘴中心点应该在边界内
      expect(isPointInPolygon([121.5055, 31.2397], pudongBoundary)).toBe(true)
      // 外滩点应该在边界外
      expect(isPointInPolygon([121.4905, 31.2397], pudongBoundary)).toBe(false)
    })
  })

  describe('calculatePolygonArea', () => {
    it('应该计算正方形面积', () => {
      const square: [number, number][] = [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10]
      ]
      expect(calculatePolygonArea(square)).toBe(100)
    })

    it('应该计算三角形面积', () => {
      const triangle: [number, number][] = [
        [0, 0],
        [10, 0],
        [5, 10]
      ]
      expect(calculatePolygonArea(triangle)).toBe(50)
    })

    it('应该处理空多边形', () => {
      expect(calculatePolygonArea([])).toBe(0)
    })
  })

  describe('calculatePolygonCenter', () => {
    it('应该计算正方形中心', () => {
      const square: [number, number][] = [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10]
      ]
      const center = calculatePolygonCenter(square)
      expect(center[0]).toBe(5)
      expect(center[1]).toBe(5)
    })

    it('应该处理空多边形', () => {
      const center = calculatePolygonCenter([])
      expect(center).toEqual([0, 0])
    })
  })

  describe('calculateDistance', () => {
    it('应该计算两点距离', () => {
      expect(calculateDistance([0, 0], [3, 4])).toBe(5)
      expect(calculateDistance([0, 0], [0, 0])).toBe(0)
    })
  })

  describe('isPointInBounds', () => {
    const bounds = { minLng: 0, maxLng: 10, minLat: 0, maxLat: 10 }

    it('应该返回 true 当点在边界内', () => {
      expect(isPointInBounds([5, 5], bounds)).toBe(true)
      expect(isPointInBounds([0, 0], bounds)).toBe(true)
      expect(isPointInBounds([10, 10], bounds)).toBe(true)
    })

    it('应该返回 false 当点在边界外', () => {
      expect(isPointInBounds([-1, 5], bounds)).toBe(false)
      expect(isPointInBounds([11, 5], bounds)).toBe(false)
    })
  })

  describe('getPolygonBounds', () => {
    it('应该返回正确的边界框', () => {
      const polygon: [number, number][] = [
        [1, 2],
        [5, 8],
        [3, 4]
      ]
      const bounds = getPolygonBounds(polygon)
      expect(bounds.minLng).toBe(1)
      expect(bounds.maxLng).toBe(5)
      expect(bounds.minLat).toBe(2)
      expect(bounds.maxLat).toBe(8)
    })

    it('应该处理空多边形', () => {
      const bounds = getPolygonBounds([])
      expect(bounds).toEqual({ minLng: 0, maxLng: 0, minLat: 0, maxLat: 0 })
    })
  })
})
