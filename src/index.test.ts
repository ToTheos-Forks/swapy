import { createSwapy, Swapy } from './index'

// Mock DOM elements for testing
function mockHTMLElement(tag: string, attrs: Record<string, string> = {}): HTMLElement {
  const el = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value)
  }
  return el as HTMLElement
}

describe('Swapy Library', () => {
  let container: HTMLElement
  let slot1: HTMLElement
  let slot2: HTMLElement
  let item1: HTMLElement
  let item2: HTMLElement
  let swapy: Swapy | null = null

  beforeEach(() => {
    // Create DOM elements
    container = document.createElement('div')
    slot1 = mockHTMLElement('div', { 'data-swapy-slot': 'slot1' })
    slot2 = mockHTMLElement('div', { 'data-swapy-slot': 'slot2' })
    item1 = mockHTMLElement('div', { 'data-swapy-item': 'item1' })
    item2 = mockHTMLElement('div', { 'data-swapy-item': 'item2' })

    // Set up the DOM structure
    slot1.appendChild(item1)
    slot2.appendChild(item2)
    container.appendChild(slot1)
    container.appendChild(slot2)
    document.body.appendChild(container)
  })

  afterEach(() => {
    if (swapy) {
      swapy.destroy()
      swapy = null
    }
    document.body.removeChild(container)
  })

  describe('createSwapy', () => {
    it('should create a Swapy instance successfully', () => {
      swapy = createSwapy(container)
      expect(swapy).toBeDefined()
      expect(typeof swapy.enable).toBe('function')
      expect(typeof swapy.onSwapStart).toBe('function')
      expect(typeof swapy.onSwap).toBe('function')
      expect(typeof swapy.onSwapEnd).toBe('function')
      expect(typeof swapy.onBeforeSwap).toBe('function')
      expect(typeof swapy.slotItemMap).toBe('function')
      expect(typeof swapy.update).toBe('function')
      expect(typeof swapy.destroy).toBe('function')
    })

    it('should throw an error for invalid container structure', () => {
      const invalidContainer = document.createElement('div')
      // Make it invalid by adding slots with items that have duplicate IDs
      const slot1 = mockHTMLElement('div', { 'data-swapy-slot': 'slot1' })
      const slot2 = mockHTMLElement('div', { 'data-swapy-slot': 'slot2' })
      const item1 = mockHTMLElement('div', { 'data-swapy-item': 'duplicateId' })
      const item2 = mockHTMLElement('div', { 'data-swapy-item': 'duplicateId' }) // Same ID as item1

      slot1.appendChild(item1)
      slot2.appendChild(item2)
      invalidContainer.appendChild(slot1)
      invalidContainer.appendChild(slot2)

      expect(() => {
        createSwapy(invalidContainer)
      }).toThrow('Cannot create a Swapy instance because your HTML structure is invalid. Fix all above errors and then try!')
    })

    it('should initialize with correct default configuration', () => {
      swapy = createSwapy(container)
      const slotItemMap = swapy.slotItemMap()
      
      // Check if the initial slotItemMap is properly set up
      expect(slotItemMap).toHaveProperty('asObject')
      expect(slotItemMap).toHaveProperty('asMap')
      expect(slotItemMap).toHaveProperty('asArray')
      expect(slotItemMap.asObject).toEqual({ slot1: 'item1', slot2: 'item2' })
    })

    it('should accept custom configuration', () => {
      swapy = createSwapy(container, {
        animation: 'none',
        enabled: false,
        swapMode: 'drop',
        dragOnHold: true,
        autoScrollOnDrag: true,
        dragAxis: 'x',
        manualSwap: true
      })
      
      // Since we can't directly access the config, we'll test that the instance was created
      expect(swapy).toBeDefined()
    })
  })

  describe('API Methods', () => {
    beforeEach(() => {
      swapy = createSwapy(container)
    })

    describe('enable', () => {
      it('should enable/disable the Swapy instance', () => {
        swapy.enable(false)
        // No direct way to check if it's enabled, but method should exist
        expect(() => swapy.enable(true)).not.toThrow()
      })
    })

    describe('slotItemMap', () => {
      it('should return the current slot-item mapping', () => {
        const slotItemMap = swapy.slotItemMap()
        expect(slotItemMap.asObject).toEqual({ slot1: 'item1', slot2: 'item2' })
        expect(slotItemMap.asMap).toEqual(new Map([['slot1', 'item1'], ['slot2', 'item2']]))
        expect(slotItemMap.asArray).toEqual([
          { slot: 'slot1', item: 'item1' },
          { slot: 'slot2', item: 'item2' }
        ])
      })
    })

    describe('Event Handlers', () => {
      it('should allow setting onSwapStart handler', () => {
        const handler = jest.fn()
        swapy.onSwapStart(handler)
        expect(handler).not.toHaveBeenCalled()
      })

      it('should allow setting onSwap handler', () => {
        const handler = jest.fn()
        swapy.onSwap(handler)
        expect(handler).not.toHaveBeenCalled()
      })

      it('should allow setting onSwapEnd handler', () => {
        const handler = jest.fn()
        swapy.onSwapEnd(handler)
        expect(handler).not.toHaveBeenCalled()
      })

      it('should allow setting onBeforeSwap handler', () => {
        const handler = jest.fn(() => true)
        swapy.onBeforeSwap(handler)
        expect(handler).not.toHaveBeenCalled()
      })
    })

    describe('update', () => {
      it('should update the Swapy instance', () => {
        expect(() => swapy.update()).not.toThrow()
      })
    })

    describe('destroy', () => {
      it('should destroy the Swapy instance', () => {
        expect(() => swapy.destroy()).not.toThrow()
        // After destroy, try to set to null to prevent errors in afterEach
        swapy = null
      })
    })
  })

  describe('Configuration', () => {
    it('should use default configuration when no custom config provided', () => {
      swapy = createSwapy(container)
      // We can't easily inspect the internal config, but we can check that it works
      expect(swapy).toBeDefined()
    })

    it('should merge custom configuration with defaults', () => {
      const customConfig = { 
        animation: 'spring', 
        enabled: false 
      }
      swapy = createSwapy(container, customConfig)
      expect(swapy).toBeDefined()
    })
  })

  describe('Utility Functions', () => {
    // For now, we're not testing getClosestScrollableContainer separately
    // since it's an exported function but not part of the Swapy interface
  })
})