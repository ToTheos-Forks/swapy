import { easeOutBack, easeOutCubic } from './easings'

describe('easings', () => {
  describe('easeOutBack', () => {
    test('should return 0 when input is 0', () => {
      expect(easeOutBack(0)).toBeCloseTo(0)
    })

    test('should return 1 when input is 1', () => {
      expect(easeOutBack(1)).toBeCloseTo(1)
    })

    test('should return expected values for inputs between 0 and 1', () => {
      // Note: easeOutBack can return values outside [0,1] range for some inputs in [0,1]
      // This is the expected behavior for back easing functions
      expect(easeOutBack(0.25)).toBeCloseTo(0.81747)  // Calculated: 1 + 2.70158*(-0.421875) + 1.70158*(0.5625)
      expect(easeOutBack(0.5)).toBeCloseTo(1.08770)   // This exceeds 1, which is normal for back easing: 1 + 2.70158*(-0.125) + 1.70158*(0.25)
      expect(easeOutBack(0.75)).toBeCloseTo(1.06414)  // Calculated: 1 + 2.70158*(-0.015625) + 1.70158*(0.0625)
    })

    test('should handle values slightly outside the 0-1 range appropriately', () => {
      // Calculating easeOutBack(-0.1):
      // result = 1 + c3 * Math.pow(-0.1 - 1, 3) + c1 * Math.pow(-0.1 - 1, 2)
      // result = 1 + 2.70158 * Math.pow(-1.1, 3) + 1.70158 * Math.pow(-1.1, 2)
      // result = 1 + 2.70158 * (-1.331) + 1.70158 * (1.21)
      // result = 1 + (-3.595803) + 2.058912
      // result = -0.536891
      expect(easeOutBack(-0.1)).toBeCloseTo(-0.536891)

      // Calculating easeOutBack(1.1):
      // result = 1 + c3 * Math.pow(1.1 - 1, 3) + c1 * Math.pow(1.1 - 1, 2)
      // result = 1 + 2.70158 * Math.pow(0.1, 3) + 1.70158 * Math.pow(0.1, 2)
      // result = 1 + 2.70158 * (0.001) + 1.70158 * (0.01)
      // result = 1 + 0.00270158 + 0.0170158
      // result = 1.01971738
      expect(easeOutBack(1.1)).toBeCloseTo(1.019717)
    })
  })

  describe('easeOutCubic', () => {
    test('should return 0 when input is 0', () => {
      expect(easeOutCubic(0)).toBeCloseTo(0)
    })

    test('should return 1 when input is 1', () => {
      expect(easeOutCubic(1)).toBeCloseTo(1)
    })

    test('should return values between 0 and 1 for inputs between 0 and 1', () => {
      expect(easeOutCubic(0.25)).toBeGreaterThanOrEqual(0)
      expect(easeOutCubic(0.25)).toBeLessThanOrEqual(1)

      expect(easeOutCubic(0.5)).toBeGreaterThanOrEqual(0)
      expect(easeOutCubic(0.5)).toBeLessThanOrEqual(1)

      expect(easeOutCubic(0.75)).toBeGreaterThanOrEqual(0)
      expect(easeOutCubic(0.75)).toBeLessThanOrEqual(1)
    })

    test('should handle values slightly outside the 0-1 range appropriately', () => {
      // 1 - (1 - (-0.1))^3 = 1 - (1.1)^3 = 1 - 1.331 = -0.331
      expect(easeOutCubic(-0.1)).toBeCloseTo(-0.331)

      // 1 - (1 - 1.1)^3 = 1 - (-0.1)^3 = 1 - (-0.001) = 1 + 0.001 = 1.001
      expect(easeOutCubic(1.1)).toBeCloseTo(1.001)
    })

    test('should return correct values for known inputs', () => {
      // Testing with 0.5 -> 1 - (1 - 0.5)^3 = 1 - 0.5^3 = 1 - 0.125 = 0.875
      expect(easeOutCubic(0.5)).toBeCloseTo(0.875)
      
      // Testing with 0.25 -> 1 - (1 - 0.25)^3 = 1 - 0.75^3 = 1 - 0.421875 = 0.578125
      expect(easeOutCubic(0.25)).toBeCloseTo(0.578125)
    })
  })
})