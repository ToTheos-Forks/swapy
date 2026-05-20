import { lerp, lerpVectors, lerpBorderRadius, inverseLerp, remap, clamp } from './math'
import { Vec2 } from './vector'
import { BorderRadius } from './borderRadius'

describe('Math Functions', () => {
  describe('lerp', () => {
    it('should interpolate between two numbers', () => {
      expect(lerp(0, 10, 0.5)).toBe(5)
      expect(lerp(0, 10, 0)).toBe(0)
      expect(lerp(0, 10, 1)).toBe(10)
      expect(lerp(5, 15, 0.25)).toBe(7.5)
      expect(lerp(-10, 10, 0.5)).toBe(0)
    })

    it('should handle edge cases', () => {
      expect(lerp(0, 0, 0.5)).toBe(0)
      expect(lerp(5, 5, 0.3)).toBe(5)
    })
  })

  describe('lerpVectors', () => {
    it('should interpolate between two vectors', () => {
      const v1: Vec2 = { x: 0, y: 0 }
      const v2: Vec2 = { x: 10, y: 20 }
      const result = lerpVectors(v1, v2, 0.5)
      expect(result).toEqual({ x: 5, y: 10 })

      const result2 = lerpVectors(v1, v2, 0)
      expect(result2).toEqual({ x: 0, y: 0 })

      const result3 = lerpVectors(v1, v2, 1)
      expect(result3).toEqual({ x: 10, y: 20 })

      const result4 = lerpVectors(v1, v2, 0.25)
      expect(result4).toEqual({ x: 2.5, y: 5 })
    })

    it('should work with negative vectors', () => {
      const v1: Vec2 = { x: -5, y: -10 }
      const v2: Vec2 = { x: 5, y: 10 }
      const result = lerpVectors(v1, v2, 0.5)
      expect(result).toEqual({ x: 0, y: 0 })
    })
  })

  describe('lerpBorderRadius', () => {
    it('should interpolate between two border radius values', () => {
      const b1: BorderRadius = {
        x: {
          topLeft: 0,
          topRight: 0,
          bottomRight: 0,
          bottomLeft: 0
        },
        y: {
          topLeft: 0,
          topRight: 0,
          bottomRight: 0,
          bottomLeft: 0
        },
        unit: 'px'
      }

      const b2: BorderRadius = {
        x: {
          topLeft: 10,
          topRight: 20,
          bottomRight: 30,
          bottomLeft: 40
        },
        y: {
          topLeft: 5,
          topRight: 15,
          bottomRight: 25,
          bottomLeft: 35
        },
        unit: 'px'
      }

      const result = lerpBorderRadius(b1, b2, 0.5)
      expect(result).toEqual({
        x: {
          topLeft: 5,
          topRight: 10,
          bottomRight: 15,
          bottomLeft: 20
        },
        y: {
          topLeft: 2.5,
          topRight: 7.5,
          bottomRight: 12.5,
          bottomLeft: 17.5
        },
        unit: 'px'
      })

      const resultAtZero = lerpBorderRadius(b1, b2, 0)
      expect(resultAtZero).toEqual(b1)

      const resultAtOne = lerpBorderRadius(b1, b2, 1)
      expect(resultAtOne).toEqual(b2)
    })

    it('should preserve the unit from the first border radius', () => {
      const b1: BorderRadius = {
        x: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        unit: '%'
      }

      const b2: BorderRadius = {
        x: { topLeft: 10, topRight: 10, bottomRight: 10, bottomLeft: 10 },
        y: { topLeft: 10, topRight: 10, bottomRight: 10, bottomLeft: 10 },
        unit: 'px'
      }

      const result = lerpBorderRadius(b1, b2, 0.5)
      expect(result.unit).toBe('%')
    })
  })

  describe('inverseLerp', () => {
    it('should map a value to a 0-1 range between min and max', () => {
      expect(inverseLerp(0, 10, 5)).toBe(0.5)
      expect(inverseLerp(0, 10, 0)).toBe(0)
      expect(inverseLerp(0, 10, 10)).toBe(1)
      expect(inverseLerp(0, 10, 2.5)).toBe(0.25)
    })

    it('should clamp values outside the range to 0 or 1', () => {
      expect(inverseLerp(0, 10, -5)).toBe(0)  // Below minimum
      expect(inverseLerp(0, 10, 15)).toBe(1)  // Above maximum
    })

    it('should handle negative ranges', () => {
      expect(inverseLerp(-10, 0, -5)).toBe(0.5)
      expect(inverseLerp(-10, 0, -10)).toBe(0)
      expect(inverseLerp(-10, 0, 0)).toBe(1)
    })
  })

  describe('remap', () => {
    it('should remap a value from one range to another', () => {
      // Remap 5 from range [0, 10] to range [0, 100]
      expect(remap(0, 10, 0, 100, 5)).toBe(50)
      
      // Remap 0 from range [0, 10] to range [0, 100] 
      expect(remap(0, 10, 0, 100, 0)).toBe(0)
      
      // Remap 10 from range [0, 10] to range [0, 100]
      expect(remap(0, 10, 0, 100, 10)).toBe(100)
      
      // Remap 2.5 from range [0, 10] to range [0, 100]
      expect(remap(0, 10, 0, 100, 2.5)).toBe(25)
    })

    it('should work with different source and target ranges', () => {
      // Remap 0.5 from range [0, 1] to range [10, 20]
      expect(remap(0, 1, 10, 20, 0.5)).toBe(15)
      
      // Remap 5 from range [0, 10] to range [-10, 0]
      expect(remap(0, 10, -10, 0, 5)).toBe(-5)
    })
  })

  describe('clamp', () => {
    it('should keep values within the specified range', () => {
      expect(clamp(5, 0, 10)).toBe(5)
      expect(clamp(0, 0, 10)).toBe(0)
      expect(clamp(10, 0, 10)).toBe(10)
    })

    it('should clamp values below the minimum', () => {
      expect(clamp(-5, 0, 10)).toBe(0)
      expect(clamp(-10, -5, 5)).toBe(-5)
    })

    it('should clamp values above the maximum', () => {
      expect(clamp(15, 0, 10)).toBe(10)
      expect(clamp(20, -5, 5)).toBe(5)
    })

    it('should work with negative ranges', () => {
      expect(clamp(0, -10, -5)).toBe(-5)  // 0 is above max, so clamp to max
      expect(clamp(-15, -10, -5)).toBe(-10)  // -15 is below min, so clamp to min
    })
  })
})