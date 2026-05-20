import { Vec2, isVec2, vec2, vec2Add, vec2Sub, vec2Scale } from './vector'

describe('vector.ts', () => {
  describe('Vec2 type', () => {
    it('should be a type with x and y properties', () => {
      const v: Vec2 = { x: 1, y: 2 }
      expect(v).toHaveProperty('x')
      expect(v).toHaveProperty('y')
      expect(typeof v.x).toBe('number')
      expect(typeof v.y).toBe('number')
    })
  })

  describe('isVec2', () => {
    it('should return true for objects with x and y properties', () => {
      expect(isVec2({ x: 1, y: 2 })).toBe(true)
      expect(isVec2({ x: 0, y: 0 })).toBe(true)
      expect(isVec2({ x: -1, y: 5.5 })).toBe(true)
      expect(isVec2({ x: 1, y: 2, z: 3 })).toBe(true) // additional properties are fine
    })

    it('should return false for objects without x or y properties', () => {
      expect(isVec2({ x: 1 })).toBe(false)
      expect(isVec2({ y: 2 })).toBe(false)
      expect(isVec2({})).toBe(false)
      expect(isVec2(undefined)).toBe(false)
      expect(isVec2('string')).toBe(false)
      expect(isVec2(123)).toBe(false)
      expect(isVec2([])).toBe(false)
    })
  })

  describe('vec2', () => {
    it('should create a Vec2 with specified x and y values', () => {
      const v = vec2(3, 4)
      expect(v).toEqual({ x: 3, y: 4 })
      expect(v.x).toBe(3)
      expect(v.y).toBe(4)
    })

    it('should work with negative numbers', () => {
      const v = vec2(-1, -2)
      expect(v).toEqual({ x: -1, y: -2 })
    })

    it('should work with decimal numbers', () => {
      const v = vec2(1.5, 2.7)
      expect(v).toEqual({ x: 1.5, y: 2.7 })
    })

    it('should work with zero values', () => {
      const v = vec2(0, 0)
      expect(v).toEqual({ x: 0, y: 0 })
    })
  })

  describe('vec2Add', () => {
    it('should add two vectors correctly', () => {
      const v1 = vec2(1, 2)
      const v2 = vec2(3, 4)
      const result = vec2Add(v1, v2)
      expect(result).toEqual({ x: 4, y: 6 })
    })

    it('should handle negative values', () => {
      const v1 = vec2(-1, 3)
      const v2 = vec2(2, -5)
      const result = vec2Add(v1, v2)
      expect(result).toEqual({ x: 1, y: -2 })
    })

    it('should handle zero values', () => {
      const v1 = vec2(5, -3)
      const v2 = vec2(0, 0)
      const result = vec2Add(v1, v2)
      expect(result).toEqual({ x: 5, y: -3 })
    })
  })

  describe('vec2Sub', () => {
    it('should subtract two vectors correctly', () => {
      const v1 = vec2(5, 7)
      const v2 = vec2(2, 3)
      const result = vec2Sub(v1, v2)
      expect(result).toEqual({ x: 3, y: 4 })
    })

    it('should handle negative values', () => {
      const v1 = vec2(-1, 3)
      const v2 = vec2(2, -5)
      const result = vec2Sub(v1, v2)
      expect(result).toEqual({ x: -3, y: 8 })
    })

    it('should handle zero values', () => {
      const v1 = vec2(5, -3)
      const v2 = vec2(0, 0)
      const result = vec2Sub(v1, v2)
      expect(result).toEqual({ x: 5, y: -3 })
    })
  })

  describe('vec2Scale', () => {
    it('should scale a vector correctly', () => {
      const v = vec2(2, 3)
      const result = vec2Scale(v, 2)
      expect(result).toEqual({ x: 4, y: 6 })
    })

    it('should work with negative scale factor', () => {
      const v = vec2(3, -4)
      const result = vec2Scale(v, -2)
      expect(result).toEqual({ x: -6, y: 8 })
    })

    it('should work with decimal scale factor', () => {
      const v = vec2(4, 6)
      const result = vec2Scale(v, 0.5)
      expect(result).toEqual({ x: 2, y: 3 })
    })

    it('should return zero vector when scaled by 0', () => {
      const v = vec2(5, -3)
      const result = vec2Scale(v, 0)
      expect(Object.is(result.x, 0) || Object.is(result.x, -0)).toBe(true)
      expect(Object.is(result.y, 0) || Object.is(result.y, -0)).toBe(true)
    })
  })

  describe('Integration tests', () => {
    it('should work with chained operations', () => {
      const v1 = vec2(1, 2)
      const v2 = vec2(3, 4)
      const v3 = vec2(1, 1)
      
      // (v1 + v2) - v3
      const sum = vec2Add(v1, v2)
      const result = vec2Sub(sum, v3)
      expect(result).toEqual({ x: 3, y: 5 })
    })

    it('should work with complex chained operations', () => {
      const v1 = vec2(5, 10)
      const v2 = vec2(2, 3)
      
      // (v1 - v2) scaled by 2
      const diff = vec2Sub(v1, v2)
      const result = vec2Scale(diff, 2)
      expect(result).toEqual({ x: 6, y: 14 })
    })
  })
})