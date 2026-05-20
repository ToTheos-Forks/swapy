import {
  createRectFromBoundingRect,
  getCorrectedBoundingRect,
  getLayoutRect,
  pointIntersectsWithRect,
  getScrollOffset,
  type Rect,
  type Position
} from './rect'

// Mock HTMLElement and related DOM APIs for testing
class MockElement {
  parentElement: MockElement | null = null;
  offsetParent: MockElement | null = null;
  offsetTop = 0;
  offsetLeft = 0;
  offsetWidth = 0;
  offsetHeight = 0;
  scrollLeft = 0;
  scrollTop = 0;

  // Basic HTMLElement properties
  tagName = 'DIV';
  id = '';
  className = '';

  // Methods
  getBoundingClientRect() {
    return { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 } as DOMRect
  }
}

describe('Rect utilities', () => {
  describe('createRectFromBoundingRect', () => {
    it('should create a Rect from DOMRect', () => {
      const domRect: DOMRect = {
        x: 10,
        y: 20,
        width: 100,
        height: 50,
        top: 20,
        left: 10,
        right: 110,
        bottom: 70,
        toJSON: () => ({})
      }

      const result = createRectFromBoundingRect(domRect)

      expect(result).toEqual({
        x: 10,
        y: 20,
        width: 100,
        height: 50
      })
    })
  })

  describe('getCorrectedBoundingRect', () => {
    it('should return the original bounding rect when no transforms exist', () => {
      const mockElement = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(mockElement, 'getBoundingClientRect', {
        value: () => ({
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          top: 20,
          left: 10,
          right: 110,
          bottom: 70,
          toJSON: () => ({})
        } as DOMRect)
      });

      // Mock getComputedStyle to return no transforms
      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = jest.fn(() => ({
        transform: 'none'
      } as any));

      const result = getCorrectedBoundingRect(mockElement);

      expect(result).toEqual({
        x: 10,
        y: 20,
        width: 100,
        height: 50
      })

      window.getComputedStyle = originalGetComputedStyle
    })

    it('should correct for transform translations', () => {
      const mockElement = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(mockElement, 'getBoundingClientRect', {
        value: () => ({
          x: 10,
          y: 20,
          width: 100,
          height: 50,
          top: 20,
          left: 10,
          right: 110,
          bottom: 70,
          toJSON: () => ({})
        } as DOMRect)
      });

      // Create a parent element with transform
      const parentElement = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(parentElement, 'getBoundingClientRect', {
        value: () => ({
          x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, toJSON: () => ({})
        } as DOMRect)
      });

      Object.defineProperty(mockElement, 'parentElement', {
        value: parentElement
      });

      // Mock getComputedStyle to return a transform
      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = jest.fn((el) => {
        if (el === parentElement) {
          return {
            transform: 'matrix(1, 0, 0, 1, 10, 20)'
          } as any;
        }
        return { transform: 'none' } as any;
      });

      const result = getCorrectedBoundingRect(mockElement);

      expect(result).toEqual({
        x: 0, // 10 (original) - 10 (offsetX)
        y: 0, // 20 (original) - 20 (offsetY)
        width: 100,
        height: 50
      });

      window.getComputedStyle = originalGetComputedStyle;
    });
  })

  describe('getLayoutRect', () => {
    it('should return layout rect for an element without parents', () => {
      const mockElement = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(mockElement, 'offsetTop', { value: 50 });
      Object.defineProperty(mockElement, 'offsetLeft', { value: 30 });
      Object.defineProperty(mockElement, 'offsetWidth', { value: 200 });
      Object.defineProperty(mockElement, 'offsetHeight', { value: 150 });
      Object.defineProperty(mockElement, 'offsetParent', { value: null });

      const result = getLayoutRect(mockElement);

      expect(result).toEqual({
        x: 30,
        y: 50,
        width: 200,
        height: 150
      });
    });

    it('should accumulate offsets from parent elements', () => {
      const child = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(child, 'offsetTop', { value: 10 });
      Object.defineProperty(child, 'offsetLeft', { value: 5 });
      Object.defineProperty(child, 'offsetWidth', { value: 100 });
      Object.defineProperty(child, 'offsetHeight', { value: 80 });

      const parent = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(parent, 'offsetTop', { value: 20 });
      Object.defineProperty(parent, 'offsetLeft', { value: 15 });
      Object.defineProperty(parent, 'offsetWidth', { value: 0 });
      Object.defineProperty(parent, 'offsetHeight', { value: 0 });
      Object.defineProperty(parent, 'offsetParent', { value: null });

      Object.defineProperty(child, 'offsetParent', { value: parent });

      const result = getLayoutRect(child);

      expect(result).toEqual({
        x: 20, // 15 (parent left) + 5 (child left) = 20
        y: 30, // 20 (parent top) + 10 (child top) = 30
        width: 100,
        height: 80
      });
    });
  });

  describe('pointIntersectsWithRect', () => {
    it('should return true when point is inside the rectangle', () => {
      const point: Position = { x: 50, y: 50 }
      const rect: Rect = { x: 40, y: 40, width: 20, height: 20 }

      const result = pointIntersectsWithRect(point, rect)

      expect(result).toBe(true)
    })

    it('should return false when point is outside the rectangle', () => {
      const point: Position = { x: 100, y: 100 }
      const rect: Rect = { x: 40, y: 40, width: 20, height: 20 }

      const result = pointIntersectsWithRect(point, rect)

      expect(result).toBe(false)
    })

    it('should return true when point is on the edge of the rectangle', () => {
      const point: Position = { x: 40, y: 40 } // top-left corner
      const rect: Rect = { x: 40, y: 40, width: 20, height: 20 }

      const result = pointIntersectsWithRect(point, rect)

      expect(result).toBe(true)
    })

    it('should return false when point is just outside the rectangle', () => {
      const point: Position = { x: 39, y: 40 } // just left of left edge
      const rect: Rect = { x: 40, y: 40, width: 20, height: 20 }

      const result = pointIntersectsWithRect(point, rect)

      expect(result).toBe(false)
    })
  })

  describe('getScrollOffset', () => {
    it('should return zero offset for non-scrollable element', () => {
      const mockElement = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(mockElement, 'scrollLeft', { value: 0 });
      Object.defineProperty(mockElement, 'scrollTop', { value: 0 });

      // Mock getComputedStyle to return non-scrollable values
      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = jest.fn(() => ({
        overflow: 'visible',
        overflowY: 'visible',
        overflowX: 'visible'
      } as any));

      const result = getScrollOffset(mockElement);

      expect(result).toEqual({ x: 0, y: 0 });

      window.getComputedStyle = originalGetComputedStyle;
    });

    it('should return scroll offset for scrollable element', () => {
      const mockElement = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(mockElement, 'scrollLeft', { value: 25 });
      Object.defineProperty(mockElement, 'scrollTop', { value: 30 });

      // Mock getComputedStyle to return scrollable values
      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = jest.fn(() => ({
        overflow: 'scroll',
        overflowY: 'scroll',
        overflowX: 'scroll'
      } as any));

      const result = getScrollOffset(mockElement);

      expect(result).toEqual({ x: 25, y: 30 });

      window.getComputedStyle = originalGetComputedStyle;
    });

    it('should handle body element with window scroll', () => {
      // Set up window scroll values
      Object.defineProperty(window, 'scrollX', { value: 100, writable: true });
      Object.defineProperty(window, 'scrollY', { value: 150, writable: true });

      const result = getScrollOffset(document.body);

      expect(result).toEqual({ x: 100, y: 150 });
    });

    it('should accumulate scroll offsets from multiple scrollable parents', () => {
      const child = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(child, 'scrollLeft', { value: 0 });
      Object.defineProperty(child, 'scrollTop', { value: 0 });

      const parent = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(parent, 'scrollLeft', { value: 10 });
      Object.defineProperty(parent, 'scrollTop', { value: 15 });

      const grandParent = new MockElement() as unknown as HTMLElement;
      Object.defineProperty(grandParent, 'scrollLeft', { value: 5 });
      Object.defineProperty(grandParent, 'scrollTop', { value: 7 });

      Object.defineProperty(child, 'parentElement', { value: parent });
      Object.defineProperty(parent, 'parentElement', { value: grandParent });
      Object.defineProperty(grandParent, 'parentElement', { value: null });

      // Mock getComputedStyle to return scrollable values for parents
      const originalGetComputedStyle = window.getComputedStyle;
      window.getComputedStyle = jest.fn((el) => {
        if (el === parent || el === grandParent) {
          return {
            overflow: 'scroll',
            overflowY: 'scroll',
            overflowX: 'scroll'
          } as any;
        }
        return {
          overflow: 'visible',
          overflowY: 'visible',
          overflowX: 'visible'
        } as any;
      });

      const result = getScrollOffset(child);

      expect(result).toEqual({ x: 15, y: 22 }); // 10 + 5 for x, 15 + 7 for y

      window.getComputedStyle = originalGetComputedStyle;
    });
  });
})