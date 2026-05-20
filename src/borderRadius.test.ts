import {
  isBorderRadius,
  parseBorderRadius,
  calculateBorderRadiusInverse,
  borderRadiusToString,
  isBorderRadiusNone,
  BorderRadius
} from './borderRadius';

describe('borderRadius functions', () => {
  describe('isBorderRadius', () => {
    it('should return true for valid BorderRadius objects', () => {
      const validBorderRadius: BorderRadius = {
        x: {
          topLeft: 10,
          topRight: 10,
          bottomRight: 10,
          bottomLeft: 10
        },
        y: {
          topLeft: 10,
          topRight: 10,
          bottomRight: 10,
          bottomLeft: 10
        },
        unit: 'px'
      };

      expect(isBorderRadius(validBorderRadius)).toBe(true);
    });

    it('should return false for null', () => {
      expect(isBorderRadius(null)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(isBorderRadius(undefined)).toBe(false);
    });

    it('should return false for primitive types', () => {
      expect(isBorderRadius(42)).toBe(false);
      expect(isBorderRadius('test')).toBe(false);
      expect(isBorderRadius(true)).toBe(false);
    });

    it('should return false for objects missing required properties', () => {
      expect(isBorderRadius({})).toBe(false);
      expect(isBorderRadius({ x: {} })).toBe(false);
      expect(isBorderRadius({ x: { topLeft: 1 }, y: { topLeft: 1 } })).toBe(false);
      expect(isBorderRadius({ x: { topLeft: 1, topRight: 1, bottomRight: 1, bottomLeft: 1 }, y: { topLeft: 1, topRight: 1, bottomRight: 1, bottomLeft: 1 } })).toBe(false); // Missing unit
      expect(isBorderRadius({ unit: 'px' })).toBe(false); // Missing x and y
    });

    it('should return false for objects with wrong property types', () => {
      expect(isBorderRadius({ x: { topLeft: 1, topRight: 1, bottomRight: 1, bottomLeft: 1 }, y: { topLeft: 1, topRight: 1, bottomRight: 1, bottomLeft: 1 }, unit: 123 })).toBe(false); // unit is number instead of string
    });
  });

  describe('parseBorderRadius', () => {
    it('should parse a single value correctly', () => {
      const result = parseBorderRadius('10px');
      expect(result).toEqual({
        x: { topLeft: 10, topRight: 10, bottomRight: 10, bottomLeft: 10 },
        y: { topLeft: 10, topRight: 10, bottomRight: 10, bottomLeft: 10 },
        unit: 'px'
      });
    });

    it('should parse two values correctly', () => {
      const result = parseBorderRadius('10px 5px');
      expect(result).toEqual({
        x: { topLeft: 10, topRight: 5, bottomRight: 10, bottomLeft: 5 },
        y: { topLeft: 10, topRight: 5, bottomRight: 10, bottomLeft: 5 },
        unit: 'px'
      });
    });

    it('should parse three values correctly', () => {
      const result = parseBorderRadius('10px 5px 15px');
      expect(result).toEqual({
        x: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 5 },
        y: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 5 },
        unit: 'px'
      });
    });

    it('should parse four values correctly', () => {
      const result = parseBorderRadius('10px 5px 15px 8px');
      expect(result).toEqual({
        x: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 8 },
        y: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 8 },
        unit: 'px'
      });
    });

    it('should parse percentage units correctly', () => {
      const result = parseBorderRadius('10% 5% 15% 8%');
      expect(result).toEqual({
        x: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 8 },
        y: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 8 },
        unit: '%'
      });
    });

    it('should handle decimal values', () => {
      const result = parseBorderRadius('10.5px 5.7px');
      expect(result).toEqual({
        x: { topLeft: 10.5, topRight: 5.7, bottomRight: 10.5, bottomLeft: 5.7 },
        y: { topLeft: 10.5, topRight: 5.7, bottomRight: 10.5, bottomLeft: 5.7 },
        unit: 'px'
      });
    });

    it('should return zero values when no match', () => {
      const result = parseBorderRadius('invalid');
      expect(result).toEqual({
        x: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        unit: 'px'
      });
    });

    it('should throw an error for inconsistent units', () => {
      expect(() => {
        parseBorderRadius('10px 5%');
      }).toThrow('Inconsistent units in border-radius string.');
    });
  });

  describe('calculateBorderRadiusInverse', () => {
    it('should correctly calculate inverse for px units', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 20, topRight: 10, bottomRight: 30, bottomLeft: 15 },
        y: { topLeft: 25, topRight: 12, bottomRight: 35, bottomLeft: 18 },
        unit: 'px'
      };

      const result = calculateBorderRadiusInverse(borderRadius, 2, 3);
      expect(result).toEqual({
        x: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 7.5 },
        y: { topLeft: 25/3, topRight: 4, bottomRight: 35/3, bottomLeft: 6 },
        unit: 'px'
      });
    });

    it('should return same values for % units', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 20, topRight: 10, bottomRight: 30, bottomLeft: 15 },
        y: { topLeft: 25, topRight: 12, bottomRight: 35, bottomLeft: 18 },
        unit: '%'
      };

      const result = calculateBorderRadiusInverse(borderRadius, 2, 3);
      expect(result).toEqual({
        x: { topLeft: 20, topRight: 10, bottomRight: 30, bottomLeft: 15 },
        y: { topLeft: 25, topRight: 12, bottomRight: 35, bottomLeft: 18 },
        unit: '%'
      });
    });

    it('should handle other units by returning unchanged', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 20, topRight: 10, bottomRight: 30, bottomLeft: 15 },
        y: { topLeft: 25, topRight: 12, bottomRight: 35, bottomLeft: 18 },
        unit: 'em'
      };

      const result = calculateBorderRadiusInverse(borderRadius, 2, 3);
      expect(result).toEqual({
        x: { topLeft: 20, topRight: 10, bottomRight: 30, bottomLeft: 15 },
        y: { topLeft: 25, topRight: 12, bottomRight: 35, bottomLeft: 18 },
        unit: 'em'
      });
    });
  });

  describe('borderRadiusToString', () => {
    it('should correctly convert BorderRadius to string representation', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 8 },
        y: { topLeft: 12, topRight: 6, bottomRight: 18, bottomLeft: 9 },
        unit: 'px'
      };

      const result = borderRadiusToString(borderRadius);
      expect(result).toBe(`
    10px 5px 15px 8px
    /
    12px 6px 18px 9px
  `);
    });

    it('should work with percentage units', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 10, topRight: 5, bottomRight: 15, bottomLeft: 8 },
        y: { topLeft: 12, topRight: 6, bottomRight: 18, bottomLeft: 9 },
        unit: '%'
      };

      const result = borderRadiusToString(borderRadius);
      expect(result).toBe(`
    10% 5% 15% 8%
    /
    12% 6% 18% 9%
  `);
    });
  });

  describe('isBorderRadiusNone', () => {
    it('should return true for borderRadius with all zero values', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        unit: 'px'
      };

      expect(isBorderRadiusNone(borderRadius)).toBe(true);
    });

    it('should return false for borderRadius with any non-zero value', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 1 },
        unit: 'px'
      };

      expect(isBorderRadiusNone(borderRadius)).toBe(false);
    });

    it('should return false for borderRadius with non-zero values in x', () => {
      const borderRadius: BorderRadius = {
        x: { topLeft: 5, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        unit: 'px'
      };

      expect(isBorderRadiusNone(borderRadius)).toBe(false);
    });
  });
});