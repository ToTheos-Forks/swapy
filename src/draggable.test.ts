import { makeDraggable, DraggablePlugin, DragEvent } from './draggable'
import { View } from './view'

// Mock View class to test with
class MockView implements View {
  el(): HTMLElement {
    return this.element
  }

  boundingRect(): DOMRect {
    return this.rect
  }

  layoutRect(): DOMRect {
    return this.layout
  }

  constructor(
    public element: HTMLElement,
    public rect: DOMRect = new DOMRect(100, 100, 200, 200),
    public layout: DOMRect = new DOMRect(0, 0, 800, 600)
  ) {}
}

// Helper function to create pointer events in jsdom
function createPointerEvent(type: string, props: any) {
  // Create a basic event and define the required properties
  const event = new Event(type, { bubbles: true, cancelable: true });

  // Use Object.defineProperty to set the properties that are read-only
  Object.defineProperty(event, 'clientX', {
    value: props.clientX || 0,
    writable: false,
    configurable: true
  });
  Object.defineProperty(event, 'clientY', {
    value: props.clientY || 0,
    writable: false,
    configurable: true
  });
  Object.defineProperty(event, 'isPrimary', {
    value: props.isPrimary !== undefined ? props.isPrimary : true,
    writable: false,
    configurable: true
  });
  Object.defineProperty(event, 'target', {
    value: props.target || null,
    writable: false,
    configurable: true
  });

  return event;
}

function createTouchEvent(type: string) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  // Add preventDefault as a mock function
  Object.defineProperty(event, 'preventDefault', {
    value: jest.fn(),
    writable: false,
    configurable: true
  });
  return event;
}

describe('makeDraggable', () => {
  let mockElement: HTMLElement
  let mockView: MockView
  let draggable: DraggablePlugin

  beforeEach(() => {
    mockElement = document.createElement('div')
    mockElement.style.position = 'absolute'
    mockElement.style.left = '100px'
    mockElement.style.top = '100px'
    mockElement.style.width = '200px'
    mockElement.style.height = '200px'
    document.body.appendChild(mockElement)

    mockView = new MockView(mockElement)
    draggable = makeDraggable(mockView)
  })

  afterEach(() => {
    document.body.removeChild(mockElement)
    draggable.destroy()
  })

  describe('onDrag', () => {
    it('should register and call drag listener', () => {
      const dragSpy = jest.fn()
      draggable.onDrag(dragSpy)

      // Simulate pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // The implementation immediately calls onPointerMove(e) after pointerDown,
      // so we get an initial drag event right away
      expect(dragSpy).toHaveBeenCalledTimes(1)
      const initialDragEvent: DragEvent = dragSpy.mock.calls[0][0]
      // The initial drag event has coordinates based on the initial calculation
      expect(initialDragEvent.x).toBeGreaterThanOrEqual(0) // Exact value depends on initial calculation
      expect(initialDragEvent.y).toBeGreaterThanOrEqual(0)
      expect(initialDragEvent.pointerX).toBe(150)
      expect(initialDragEvent.pointerY).toBe(150)
      expect(initialDragEvent.el).toBe(mockElement)

      // Reset mock to check the next call from pointer move
      dragSpy.mockClear()

      // Simulate pointer move event
      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerMoveEvent)

      expect(dragSpy).toHaveBeenCalledTimes(1) // Only the move event
      const dragEvent: DragEvent = dragSpy.mock.calls[0][0]
      expect(dragEvent.pointerX).toBe(160)
      expect(dragEvent.pointerY).toBe(160)
      expect(dragEvent.width).toBe(10) // 160 - 150
      expect(dragEvent.height).toBe(10) // 160 - 150
      expect(dragEvent.el).toBe(mockElement)
    })

    it('should not trigger drag listener when not dragging', () => {
      const dragSpy = jest.fn()
      draggable.onDrag(dragSpy)

      // Simulate pointer move without pointer down
      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true
      })
      document.body.dispatchEvent(pointerMoveEvent)

      expect(dragSpy).not.toHaveBeenCalled()
    })
  })

  describe('onDrop', () => {
    it('should register and call drop listener', () => {
      const dropSpy = jest.fn()
      draggable.onDrop(dropSpy)

      // Simulate pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // Simulate pointer move event
      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerMoveEvent)

      // Simulate pointer up event
      const pointerUpEvent = createPointerEvent('pointerup', {
        clientX: 170,
        clientY: 170,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerUpEvent)

      expect(dropSpy).toHaveBeenCalledTimes(1)
      const dragEvent: DragEvent = dropSpy.mock.calls[0][0]
      // The drop x is based on final position after movement
      expect(dragEvent.x).toBe(110) // Based on actual calculation in the implementation
      expect(dragEvent.y).toBe(110) // Based on actual calculation in the implementation
      expect(dragEvent.pointerX).toBe(170)
      expect(dragEvent.pointerY).toBe(170)
      expect(dragEvent.width).toBe(20) // 170 - 150
      expect(dragEvent.height).toBe(20) // 170 - 150
      expect(dragEvent.el).toBe(mockElement)
    })
  })

  describe('onHold', () => {
    it('should register and call hold listener with startDelay', () => {
      // Create a new draggable with startDelay
      const config = { startDelay: 100 }
      const newDraggable = makeDraggable(mockView, config)
      const holdSpy = jest.fn()
      newDraggable.onHold(holdSpy)

      // Simulate pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      expect(holdSpy).toHaveBeenCalledWith({ el: mockElement })

      newDraggable.destroy()
    })

    it('should not start dragging immediately with startDelay', () => {
      // Create a new draggable with startDelay
      const config = { startDelay: 100 }
      const newDraggable = makeDraggable(mockView, config)
      const dragSpy = jest.fn()
      newDraggable.onDrag(dragSpy)

      // Simulate pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // Simulate pointer move event immediately
      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerMoveEvent)

      // Drag should not be triggered yet because of the delay
      expect(dragSpy).not.toHaveBeenCalled()

      newDraggable.destroy()
    })

    it('should start dragging after startDelay if pointer is still down', (done) => {
      jest.useFakeTimers();
      // Create a new draggable with startDelay
      const config = { startDelay: 10 }
      const newDraggable = makeDraggable(mockView, config)
      const dragSpy = jest.fn()
      newDraggable.onDrag(dragSpy)

      // Simulate pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // Fast-forward time to after the delay
      jest.advanceTimersByTime(15)

      // Simulate pointer move event after the delay
      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerMoveEvent)

      // After the delay, drag should be called
      expect(dragSpy).toHaveBeenCalled()
      newDraggable.destroy()
      jest.useRealTimers();
      done()
    })
  })

  describe('onRelease', () => {
    it('should register and call release listener', () => {
      // Create a new draggable with startDelay to test release
      const config = { startDelay: 100 }
      const newDraggable = makeDraggable(mockView, config)
      const releaseSpy = jest.fn()
      newDraggable.onRelease(releaseSpy)

      // Simulate pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // Simulate pointer up event immediately (before delay expires)
      const pointerUpEvent = createPointerEvent('pointerup', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerUpEvent)

      expect(releaseSpy).toHaveBeenCalledWith({ el: mockElement })

      newDraggable.destroy()
    })

    it('should not call release listener after drag started', () => {
      jest.useFakeTimers();
      const config = { startDelay: 10 }
      const newDraggable = makeDraggable(mockView, config)
      const releaseSpy = jest.fn()
      newDraggable.onRelease(releaseSpy)

      // Start the hold process
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // Wait for drag to start by allowing the timeout to complete
      jest.advanceTimersByTime(15)

      // Now release - should not trigger release listener
      const pointerUpEvent = createPointerEvent('pointerup', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerUpEvent)

      expect(releaseSpy).not.toHaveBeenCalled()

      newDraggable.destroy()
      jest.useRealTimers();
    })
  })

  describe('destroy', () => {
    it('should clean up all event listeners', () => {
      const removeEventListenerSpy = jest.spyOn(mockElement, 'removeEventListener')
      const bodyRemoveEventListenerSpy = jest.spyOn(document.body, 'removeEventListener')

      draggable.destroy()

      expect(removeEventListenerSpy).toHaveBeenCalledWith('pointerdown', expect.any(Function))
      expect(bodyRemoveEventListenerSpy).toHaveBeenCalledWith('pointerup', expect.any(Function))
      expect(bodyRemoveEventListenerSpy).toHaveBeenCalledWith('pointermove', expect.any(Function))
      expect(bodyRemoveEventListenerSpy).toHaveBeenCalledWith('touchmove', expect.any(Function))
    })

    it('should prevent further drag events after destruction', () => {
      const dragSpy = jest.fn()
      draggable.onDrag(dragSpy)

      draggable.destroy()

      // Simulate events after destruction
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true
      })
      mockElement.dispatchEvent(pointerDownEvent)

      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true
      })
      document.body.dispatchEvent(pointerMoveEvent)

      expect(dragSpy).not.toHaveBeenCalled()
    })
  })

  describe('readjust', () => {
    it('should update initial values when layout changes', () => {
      const dragSpy = jest.fn()
      draggable.onDrag(dragSpy)

      // Simulate pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: mockElement
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // The initial drag event from pointer down
      expect(dragSpy).toHaveBeenCalledTimes(1)
      dragSpy.mockClear() // Clear the call to count only the move event

      // Change the mock view layout
      mockView.layout = new DOMRect(10, 10, 800, 600)

      // Call readjust to update coordinates
      draggable.readjust()

      // Simulate pointer move event
      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: mockElement
      })
      document.body.dispatchEvent(pointerMoveEvent)

      // Check that the adjustment took place
      expect(dragSpy).toHaveBeenCalledTimes(1)
      const dragEvent: DragEvent = dragSpy.mock.calls[0][0]
      // The coordinates should be adjusted based on the layout change
      expect(dragEvent.x).toBeCloseTo(100) // Adjusted for layout change
      expect(dragEvent.y).toBeCloseTo(100) // Adjusted for layout change
    })
  })

  describe('targetEl configuration', () => {
    it('should only trigger drag when targetEl is used', () => {
      const targetElement = document.createElement('div')
      mockElement.appendChild(targetElement)

      const config = { targetEl: targetElement }
      const newDraggable = makeDraggable(mockView, config)

      const dragSpy = jest.fn()
      newDraggable.onDrag(dragSpy)

      // Click on target element - should trigger
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: targetElement
      })
      targetElement.dispatchEvent(pointerDownEvent)

      // The drag listener will be called once on pointer down (due to initial onPointerMove call)
      // So we check for 1 call initially
      expect(dragSpy).toHaveBeenCalledTimes(1)
      dragSpy.mockClear() // Clear to only check for the move call

      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: targetElement
      })
      document.body.dispatchEvent(pointerMoveEvent)

      // After clearing, the move event should trigger the drag listener again
      expect(dragSpy).toHaveBeenCalledTimes(1)

      newDraggable.destroy()
    })

    it('should not trigger drag when targetEl is not used', () => {
      const targetElement = document.createElement('div')
      const otherElement = document.createElement('div')
      mockElement.appendChild(targetElement)
      document.body.appendChild(otherElement)

      const config = { targetEl: targetElement }
      const newDraggable = makeDraggable(mockView, config)

      const dragSpy = jest.fn()
      newDraggable.onDrag(dragSpy)

      // Click on other element - should NOT trigger
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true,
        target: otherElement
      })
      otherElement.dispatchEvent(pointerDownEvent)

      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: true,
        target: otherElement
      })
      document.body.dispatchEvent(pointerMoveEvent)

      expect(dragSpy).not.toHaveBeenCalled()

      newDraggable.destroy()
    })
  })

  describe('non-primary pointer events', () => {
    it('should ignore non-primary pointer events', () => {
      const dragSpy = jest.fn()
      draggable.onDrag(dragSpy)

      // Simulate non-primary pointer down event
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: false
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // Simulate non-primary pointer move event
      const pointerMoveEvent = createPointerEvent('pointermove', {
        clientX: 160,
        clientY: 160,
        isPrimary: false
      })
      document.body.dispatchEvent(pointerMoveEvent)

      expect(dragSpy).not.toHaveBeenCalled()
    })
  })

  describe('touchmove prevention', () => {
    it('should prevent default on touchmove during drag', () => {
      // Start dragging first
      const pointerDownEvent = createPointerEvent('pointerdown', {
        clientX: 150,
        clientY: 150,
        isPrimary: true
      })
      mockElement.dispatchEvent(pointerDownEvent)

      // Now simulate touchmove event
      const touchMoveEvent = createTouchEvent('touchmove')
      const preventDefaultSpy = jest.spyOn(touchMoveEvent, 'preventDefault')

      document.body.dispatchEvent(touchMoveEvent)

      expect(preventDefaultSpy).toHaveBeenCalled()
    })

    it('should not prevent default on touchmove when not dragging', () => {
      // Simulate touchmove event without starting drag
      const touchMoveEvent = createTouchEvent('touchmove')
      const preventDefaultSpy = jest.spyOn(touchMoveEvent, 'preventDefault')

      document.body.dispatchEvent(touchMoveEvent)

      expect(preventDefaultSpy).not.toHaveBeenCalled()
    })
  })
})