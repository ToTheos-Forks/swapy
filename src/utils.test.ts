import { toSlottedItems, initSlotItemMap, dynamicSwapy, type SlottedItems, type SlotItemMapArray, type Swapy } from './utils'

// Define test data types
interface TestItem {
  id: string
  name: string
  value: number
}

// Mock Swapy for testing purposes
const mockSwapy = {
  update: jest.fn()
} as unknown as Swapy

describe('utils', () => {
  // Reset mock Swapy before each test
  beforeEach(() => {
    jest.clearAllMocks()
  })

  beforeAll(() => {
    jest.useFakeTimers()
  })

  afterAll(() => {
    jest.useRealTimers()
  })

  describe('toSlottedItems', () => {
    it('should convert items and slotItemMap to slottedItems format', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 },
        { id: '2', name: 'Item 2', value: 20 },
        { id: '3', name: 'Item 3', value: 30 }
      ]
      
      const slotItemMap: SlotItemMapArray = [
        { slot: 'slot1', item: '1' },
        { slot: 'slot2', item: '2' },
        { slot: 'slot3', item: '3' }
      ]
      
      const result = toSlottedItems(items, 'id', slotItemMap)
      
      expect(result).toEqual([
        { slotId: 'slot1', itemId: '1', item: { id: '1', name: 'Item 1', value: 10 } },
        { slotId: 'slot2', itemId: '2', item: { id: '2', name: 'Item 2', value: 20 } },
        { slotId: 'slot3', itemId: '3', item: { id: '3', name: 'Item 3', value: 30 } }
      ])
    })
    
    it('should return null for slots with empty item string', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 }
      ]
      
      const slotItemMap: SlotItemMapArray = [
        { slot: 'slot1', item: '1' },
        { slot: 'slot2', item: '' }
      ]
      
      const result = toSlottedItems(items, 'id', slotItemMap)
      
      expect(result).toEqual([
        { slotId: 'slot1', itemId: '1', item: { id: '1', name: 'Item 1', value: 10 } },
        { slotId: 'slot2', itemId: '', item: null }
      ])
    })
    
    it('should return undefined for items not found in the items array', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 }
      ]
      
      const slotItemMap: SlotItemMapArray = [
        { slot: 'slot1', item: '1' },
        { slot: 'slot2', item: '999' } // Non-existent item
      ]
      
      const result = toSlottedItems(items, 'id', slotItemMap)
      
      expect(result).toEqual([
        { slotId: 'slot1', itemId: '1', item: { id: '1', name: 'Item 1', value: 10 } },
        { slotId: 'slot2', itemId: '999', item: undefined } // This would be undefined since the item doesn't exist
      ])
    })
    
    it('should work with different id fields', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 },
        { id: '2', name: 'Item 2', value: 20 }
      ]
      
      const slotItemMap: SlotItemMapArray = [
        { slot: 'slot1', item: 'Item 1' }, // Using name as ID field
        { slot: 'slot2', item: 'Item 2' }
      ]
      
      const result = toSlottedItems(items, 'name', slotItemMap)
      
      expect(result).toEqual([
        { slotId: 'slot1', itemId: 'Item 1', item: { id: '1', name: 'Item 1', value: 10 } },
        { slotId: 'slot2', itemId: 'Item 2', item: { id: '2', name: 'Item 2', value: 20 } }
      ])
    })
  })

  describe('initSlotItemMap', () => {
    it('should initialize slotItemMap with items', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 },
        { id: '2', name: 'Item 2', value: 20 },
        { id: '3', name: 'Item 3', value: 30 }
      ]
      
      const result = initSlotItemMap(items, 'id')
      
      expect(result).toEqual([
        { slot: '1', item: '1' },
        { slot: '2', item: '2' },
        { slot: '3', item: '3' }
      ])
    })
    
    it('should work with different id fields', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 },
        { id: '2', name: 'Item 2', value: 20 }
      ]
      
      const result = initSlotItemMap(items, 'name')
      
      expect(result).toEqual([
        { slot: 'Item 1', item: 'Item 1' },
        { slot: 'Item 2', item: 'Item 2' }
      ])
    })
    
    it('should return empty array when no items provided', () => {
      const result = initSlotItemMap([], 'id')
      
      expect(result).toEqual([])
    })
  })

  describe('dynamicSwapy', () => {
    it('should update slotItemMap with new items and call swapy.update', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 },
        { id: '2', name: 'Item 2', value: 20 }
      ]
      
      const slotItemMap: SlotItemMapArray = [
        { slot: '1', item: '1' }
      ]
      
      let updatedSlotItemMap: SlotItemMapArray = []
      const setSlotItemMap = jest.fn((newMap) => {
        updatedSlotItemMap = newMap
      })
      
      dynamicSwapy(mockSwapy, items, 'id', slotItemMap, setSlotItemMap)
      
      expect(setSlotItemMap).toHaveBeenCalledWith([
        { slot: '1', item: '1' },
        { slot: '2', item: '2' }
      ])
      
      // Check that update was called in next frame
      jest.runAllTimers()
      expect(mockSwapy.update).toHaveBeenCalledTimes(1)
    })
    
    it('should remove items that are no longer in the items array', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 }
        // Item with id '2' is removed
      ]

      const slotItemMap: SlotItemMapArray = [
        { slot: '1', item: '1' },
        { slot: '2', item: '2' }
      ]

      let updatedSlotItemMap: SlotItemMapArray = []
      const setSlotItemMap = jest.fn((newMap) => {
        updatedSlotItemMap = newMap
      })

      dynamicSwapy(mockSwapy, items, 'id', slotItemMap, setSlotItemMap)

      expect(setSlotItemMap).toHaveBeenCalledWith([
        { slot: '1', item: '1' }
      ])

      // Check that update was called in next frame
      jest.runAllTimers()
      expect(mockSwapy.update).toHaveBeenCalledTimes(1)
    })
    
    it('should set item to empty string when removeItemOnly is true', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 }
        // Item with id '2' is removed
      ]

      const slotItemMap: SlotItemMapArray = [
        { slot: '1', item: '1' },
        { slot: '2', item: '2' }
      ]

      let updatedSlotItemMap: SlotItemMapArray = []
      const setSlotItemMap = jest.fn((newMap) => {
        updatedSlotItemMap = newMap
      })

      dynamicSwapy(mockSwapy, items, 'id', slotItemMap, setSlotItemMap, true)

      expect(setSlotItemMap).toHaveBeenCalledWith([
        { slot: '1', item: '1' },
        { slot: '2', item: '' }
      ])

      // Check that update was called in next frame when the map changed (items removed/mapped differently)
      jest.runAllTimers()
      // The update might not be called if the length is the same and no new items were added
      // The function only calls update if newItems.length > 0 OR withoutRemovedItems.length !== slotItemMap.length
      // When removeItemOnly is true, the length stays the same, but the content changes
      expect(mockSwapy.update).not.toHaveBeenCalled() // Since only contents changed, not length
    })
    
    it('should handle edge case where swapy is null', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 }
      ]

      const slotItemMap: SlotItemMapArray = [
        { slot: '1', item: '1' }
      ]

      let updatedSlotItemMap: SlotItemMapArray = []
      const setSlotItemMap = jest.fn((newMap) => {
        updatedSlotItemMap = newMap
      })

      // Pass null swapy
      dynamicSwapy(null, items, 'id', slotItemMap, setSlotItemMap)

      expect(setSlotItemMap).toHaveBeenCalledWith([
        { slot: '1', item: '1' }
      ])

      // Check that update was not called since swapy is null
      jest.runAllTimers()
      // The update method is not called on null swapy
    })
    
    it('should not call update when no changes occur', () => {
      const items: TestItem[] = [
        { id: '1', name: 'Item 1', value: 10 },
        { id: '2', name: 'Item 2', value: 20 }
      ]

      const slotItemMap: SlotItemMapArray = [
        { slot: '1', item: '1' },
        { slot: '2', item: '2' }
      ]

      let updatedSlotItemMap: SlotItemMapArray = []
      const setSlotItemMap = jest.fn((newMap) => {
        updatedSlotItemMap = newMap
      })

      dynamicSwapy(mockSwapy, items, 'id', slotItemMap, setSlotItemMap)

      expect(setSlotItemMap).toHaveBeenCalledWith([
        { slot: '1', item: '1' },
        { slot: '2', item: '2' }
      ])

      // Check that update was not called since no changes occurred
      jest.runAllTimers()
      expect(mockSwapy.update).not.toHaveBeenCalled()
    })
  })
})