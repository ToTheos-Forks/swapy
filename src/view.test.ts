import { createView, View, Transform } from './view'

// Mock DOM elements for testing
function createMockElement(): HTMLElement {
  const element = document.createElement('div')
  element.getBoundingClientRect = jest.fn(() => ({
    x: 10,
    y: 20,
    width: 100,
    height: 50,
    top: 20,
    right: 110,
    bottom: 70,
    left: 10,
    toJSON: () => ({})
  }))

  // Mock getComputedStyle for borderRadius
  Object.defineProperty(window, 'getComputedStyle', {
    value: (el: HTMLElement) => ({
      borderRadius: '10px'
    })
  })

  return element
}

describe('createView', () => {
  let element: HTMLElement
  let view: View

  beforeEach(() => {
    element = createMockElement()
    view = createView(element)
  })

  afterEach(() => {
    jest.clearAllMocks()
    view.destroy()
  })

  describe('el()', () => {
    it('should return the original element', () => {
      expect(view.el()).toBe(element)
    })
  })

  describe('currentTransform()', () => {
    it('should return the initial transform values', () => {
      const transform = view.currentTransform()
      expect(transform).toEqual({
        dragX: 0,
        dragY: 0,
        translateX: 0,
        translateY: 0,
        scaleX: 1,
        scaleY: 1
      })
    })
  })

  describe('setTransform()', () => {
    it('should update only the specified transform properties', () => {
      view.setTransform({ translateX: 50, scaleX: 2 })

      const transform = view.currentTransform()
      expect(transform).toEqual({
        dragX: 0,
        dragY: 0,
        translateX: 50,
        translateY: 0,
        scaleX: 2,
        scaleY: 1
      })
    })

    it('should update the element style with the new transform', () => {
      view.setTransform({ translateX: 100, translateY: 50 })

      expect(element.style.transform).toBe('translate(100px, 50px) scale(1, 1)')
    })

    it('should handle combined drag and translate transforms', () => {
      view.setTransform({ dragX: 20, dragY: 30, translateX: 10, translateY: 15 })

      expect(element.style.transform).toBe('translate(30px, 45px) scale(1, 1)')
    })

    it('should handle scale transformations', () => {
      view.setTransform({ scaleX: 1.5, scaleY: 2 })

      expect(element.style.transform).toBe('translate(0px, 0px) scale(1.5, 2)')
    })
  })

  describe('clearTransform()', () => {
    it('should reset all transform values to defaults', () => {
      view.setTransform({ translateX: 100, translateY: 50, scaleX: 2, scaleY: 1.5 })
      view.clearTransform()

      const transform = view.currentTransform()
      expect(transform).toEqual({
        dragX: 0,
        dragY: 0,
        translateX: 0,
        translateY: 0,
        scaleX: 1,
        scaleY: 1
      })
    })

    it('should clear the element style when transform is reset to defaults', () => {
      view.setTransform({ translateX: 100, translateY: 50 })
      view.clearTransform()

      expect(element.style.transform).toBe('')
    })
  })

  describe('borderRadius()', () => {
    it('should return the parsed border radius', () => {
      const borderRadius = view.borderRadius()
      expect(borderRadius).toEqual({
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
      })
    })
  })

  describe('layoutRect()', () => {
    it('should return the layout rect based on element properties', () => {
      // Mock the element's properties that affect layout rect
      Object.defineProperty(element, 'offsetLeft', { value: 5, writable: true })
      Object.defineProperty(element, 'offsetTop', { value: 10, writable: true })
      Object.defineProperty(element, 'offsetWidth', { value: 200, writable: true })
      Object.defineProperty(element, 'offsetHeight', { value: 100, writable: true })

      const layoutRect = view.layoutRect()
      expect(layoutRect).toEqual({
        x: 5,
        y: 10,
        width: 200,
        height: 100
      })
    })
  })

  describe('boundingRect()', () => {
    it('should return the bounding rect from getBoundingClientRect', () => {
      const boundingRect = view.boundingRect()
      expect(boundingRect).toEqual({
        x: 10,
        y: 20,
        width: 100,
        height: 50
      })
    })
  })

  describe('usePlugin()', () => {
    it('should create and register a plugin', () => {
      const mockPlugin = {
        onElementUpdate: jest.fn(),
        destroy: jest.fn()
      }

      const pluginFactory = (v: View) => {
        expect(v).toBe(view)
        return mockPlugin
      }

      const plugin = view.usePlugin(pluginFactory, null)

      expect(plugin).toBe(mockPlugin)
    })

    it('should call onElementUpdate when updateElement is called', () => {
      const mockPlugin = {
        onElementUpdate: jest.fn(),
        destroy: jest.fn()
      }

      const pluginFactory = () => mockPlugin
      view.usePlugin(pluginFactory, null)

      const newElement = createMockElement()
      view.updateElement(newElement)

      expect(mockPlugin.onElementUpdate).toHaveBeenCalledTimes(1)
    })

    it('should call destroy on plugins when view is destroyed', () => {
      const mockPlugin = {
        onElementUpdate: jest.fn(),
        destroy: jest.fn()
      }

      const pluginFactory = () => mockPlugin
      view.usePlugin(pluginFactory, null)

      view.destroy()

      expect(mockPlugin.destroy).toHaveBeenCalledTimes(1)
    })
  })

  describe('updateElement()', () => {
    it('should update the internal element reference', () => {
      const newElement = createMockElement()
      view.updateElement(newElement)

      expect(view.el()).toBe(newElement)
    })

    it('should preserve element styles when updating', () => {
      element.style.backgroundColor = 'red'
      const newElement = createMockElement()

      view.updateElement(newElement)

      expect(newElement.style.backgroundColor).toBe('red')
    })

    it('should transfer data-swapy-dragging attribute if present', () => {
      element.setAttribute('data-swapy-dragging', '')
      const newElement = createMockElement()

      view.updateElement(newElement)

      expect(newElement.hasAttribute('data-swapy-dragging')).toBe(true)
      expect(newElement.getAttribute('data-swapy-dragging')).toBe('')
    })

    it('should not transfer data-swapy-dragging attribute if not present', () => {
      const newElement = createMockElement()

      view.updateElement(newElement)

      expect(newElement.hasAttribute('data-swapy-dragging')).toBe(false)
    })

    it('should not update if element is null/undefined', () => {
      const originalElement = view.el()

      // @ts-expect-error - testing invalid input
      view.updateElement(null)

      expect(view.el()).toBe(originalElement)

      // @ts-expect-error - testing invalid input
      view.updateElement(undefined)

      expect(view.el()).toBe(originalElement)
    })
  })

  describe('renderTransform()', () => {
    it('should clear transform style when all values are default', () => {
      view.setTransform({ dragX: 0, dragY: 0, translateX: 0, translateY: 0, scaleX: 1, scaleY: 1 })

      expect(element.style.transform).toBe('')
    })

    it('should apply transform style when any value is non-default', () => {
      view.setTransform({ translateX: 1 })

      expect(element.style.transform).toBe('translate(1px, 0px) scale(1, 1)')
    })
  })

  describe('destroy()', () => {
    it('should call destroy on all registered plugins', () => {
      const mockPlugin1 = {
        onElementUpdate: jest.fn(),
        destroy: jest.fn()
      }
      const mockPlugin2 = {
        onElementUpdate: jest.fn(),
        destroy: jest.fn()
      }

      const pluginFactory1 = () => mockPlugin1
      const pluginFactory2 = () => mockPlugin2

      view.usePlugin(pluginFactory1, null)
      view.usePlugin(pluginFactory2, null)

      view.destroy()

      expect(mockPlugin1.destroy).toHaveBeenCalledTimes(1)
      expect(mockPlugin2.destroy).toHaveBeenCalledTimes(1)
    })
  })

  describe('transform combinations', () => {
    it('should correctly combine multiple transform operations', () => {
      view.setTransform({ dragX: 10, translateX: 20, scaleX: 1.5 })
      view.setTransform({ dragY: 5, translateY: 15, scaleY: 2 })

      expect(element.style.transform).toBe('translate(30px, 20px) scale(1.5, 2)')
    })
  })
})