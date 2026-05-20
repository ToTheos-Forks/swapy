import { animate } from './animators'
import { lerp, lerpBorderRadius, lerpVectors } from './math'
import { Vec2 } from './vector'
import { BorderRadius } from './borderRadius'

// Mock the requestAnimationFrame for testing
let rafCallbacks: ((timestamp: number) => void)[] = []
let currentTime = 0

Object.defineProperty(window, 'requestAnimationFrame', {
  value: (callback: (timestamp: number) => void) => {
    rafCallbacks.push(callback)
    return rafCallbacks.length
  },
  writable: true
})

Object.defineProperty(window, 'cancelAnimationFrame', {
  value: (id: number) => {
    rafCallbacks.splice(id - 1, 1)
  },
  writable: true
})

function runAnimationFrames(numFrames: number = 1) {
  for (let i = 0; i < numFrames; i++) {
    const callbacks = [...rafCallbacks]
    rafCallbacks = []
    callbacks.forEach(callback => {
      currentTime += 16 // simulate ~60fps
      callback(currentTime)
    })
  }
}

function flushAnimationFrames() {
  while (rafCallbacks.length > 0) {
    const callbacks = [...rafCallbacks]
    rafCallbacks = []
    callbacks.forEach(callback => {
      currentTime += 16 // simulate ~60fps
      callback(currentTime)
    })
  }
}

beforeEach(() => {
  rafCallbacks = []
  currentTime = 0
})

describe('animate', () => {
  test('should animate a single number property from start to end', (done) => {
    const from = { value: 0 }
    const to = { value: 100 }
    let callbackCalled = false

    const cancel = animate(
      from,
      to,
      (result, doneFlag, progress) => {
        callbackCalled = true
        expect(result.value).toBeGreaterThanOrEqual(0)
        expect(result.value).toBeLessThanOrEqual(100)
        
        if (doneFlag) {
          expect(result.value).toBe(100)
          expect(progress).toBe(1)
          done()
        }
      },
      { duration: 100 }
    )

    flushAnimationFrames()
  })

  test('should animate multiple number properties simultaneously', (done) => {
    const from = { x: 0, y: 0 }
    const to = { x: 50, y: 100 }
    let finalResult: any = null

    animate(
      from,
      to,
      (result, doneFlag) => {
        expect(result.x).toBeGreaterThanOrEqual(0)
        expect(result.x).toBeLessThanOrEqual(50)
        expect(result.y).toBeGreaterThanOrEqual(0)
        expect(result.y).toBeLessThanOrEqual(100)

        if (doneFlag) {
          expect(result.x).toBe(50)
          expect(result.y).toBe(100)
          finalResult = result
          done()
        }
      },
      { duration: 100 }
    )

    flushAnimationFrames()
  })

  test('should use default duration when not specified', (done) => {
    const from = { value: 0 }
    const to = { value: 100 }

    animate(
      from,
      to,
      (result, doneFlag) => {
        if (doneFlag) {
          expect(result.value).toBe(100)
          done()
        }
      }
      // No config provided, should use default duration of 350
    )

    flushAnimationFrames()
  })

  test('should use custom easing function', (done) => {
    const from = { value: 0 }
    const to = { value: 100 }
    const customEasing = (t: number) => t * t // quadratic easing

    animate(
      from,
      to,
      (result, doneFlag) => {
        if (doneFlag) {
          expect(result.value).toBe(100)
          done()
        }
      },
      { duration: 100, easing: customEasing }
    )

    flushAnimationFrames()
  })

  test('should handle Vec2 properties', (done) => {
    const from = { position: { x: 0, y: 0 } as Vec2 }
    const to = { position: { x: 10, y: 20 } as Vec2 }

    animate(
      from,
      to,
      (result, doneFlag) => {
        if (doneFlag) {
          expect(result.position.x).toBe(10)
          expect(result.position.y).toBe(20)
          done()
        }
      },
      { duration: 100 }
    )

    flushAnimationFrames()
  })

  test('should handle BorderRadius properties', (done) => {
    const from = {
      radius: {
        x: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        unit: 'px'
      } as BorderRadius
    }
    const to = {
      radius: {
        x: { topLeft: 10, topRight: 15, bottomRight: 5, bottomLeft: 20 },
        y: { topLeft: 8, topRight: 12, bottomRight: 6, bottomLeft: 18 },
        unit: 'px'
      } as BorderRadius
    }

    animate(
      from,
      to,
      (result, doneFlag) => {
        if (doneFlag) {
          expect(result.radius.x.topLeft).toBe(10)
          expect(result.radius.x.topRight).toBe(15)
          expect(result.radius.x.bottomRight).toBe(5)
          expect(result.radius.x.bottomLeft).toBe(20)
          expect(result.radius.y.topLeft).toBe(8)
          expect(result.radius.y.topRight).toBe(12)
          expect(result.radius.y.bottomRight).toBe(6)
          expect(result.radius.y.bottomLeft).toBe(18)
          done()
        }
      },
      { duration: 100 }
    )

    flushAnimationFrames()
  })

  test('should handle mixed property types', (done) => {
    const from = {
      value: 0,
      position: { x: 0, y: 0 } as Vec2,
      radius: {
        x: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
        unit: 'px'
      } as BorderRadius
    }
    const to = {
      value: 50,
      position: { x: 10, y: 20 } as Vec2,
      radius: {
        x: { topLeft: 5, topRight: 10, bottomRight: 2, bottomLeft: 8 },
        y: { topLeft: 3, topRight: 7, bottomRight: 4, bottomLeft: 6 },
        unit: 'px'
      } as BorderRadius
    }

    animate(
      from,
      to,
      (result, doneFlag) => {
        if (doneFlag) {
          expect(result.value).toBe(50)
          expect(result.position.x).toBe(10)
          expect(result.position.y).toBe(20)
          expect(result.radius.x.topLeft).toBe(5)
          expect(result.radius.x.topRight).toBe(10)
          expect(result.radius.x.bottomRight).toBe(2)
          expect(result.radius.x.bottomLeft).toBe(8)
          expect(result.radius.y.topLeft).toBe(3)
          expect(result.radius.y.topRight).toBe(7)
          expect(result.radius.y.bottomRight).toBe(4)
          expect(result.radius.y.bottomLeft).toBe(6)
          done()
        }
      },
      { duration: 100 }
    )

    flushAnimationFrames()
  })

  test('should call callback with progress parameter', (done) => {
    const from = { value: 0 }
    const to = { value: 100 }
    let progressValues: number[] = []

    animate(
      from,
      to,
      (result, doneFlag, progress) => {
        progressValues.push(progress)
        if (doneFlag) {
          expect(progressValues[0]).toBe(0)
          expect(progressValues[progressValues.length - 1]).toBe(1)
          done()
        }
      },
      { duration: 48 } // 3 frames at 16ms each
    )

    // Run a few frames to collect progress values
    runAnimationFrames(10)
  })

  test('should return a cancel function that stops the animation', () => {
    const from = { value: 0 }
    const to = { value: 100 }
    let callbackCount = 0

    const cancel = animate(
      from,
      to,
      (result, doneFlag) => {
        callbackCount++
        if (callbackCount === 1) {
          cancel() // Cancel after first callback
        }
      },
      { duration: 100 }
    )

    // Run a few frames - should stop after the first callback
    runAnimationFrames(5)
    
    // The callback should have been called only once
    expect(callbackCount).toBe(1)
  })

  test('should log error when from and to keys do not match', (done) => {
    const from = { value: 0, extra: 5 }
    const to = { value: 100 } // missing 'extra' key

    const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

    animate(
      from,
      to,
      (result, doneFlag) => {
        // This callback should not be called due to error
      },
      { duration: 100 }
    )

    runAnimationFrames(1)
    
    expect(consoleSpy).toHaveBeenCalledWith('animate Error: `from` keys are different than `to`')
    consoleSpy.mockRestore()
    done()
  })

  test('should handle very short duration animation', (done) => {
    const from = { value: 0 }
    const to = { value: 100 }

    animate(
      from,
      to,
      (result, doneFlag) => {
        if (doneFlag) {
          expect(result.value).toBe(100) // Should reach end value
          expect(doneFlag).toBe(true) // Should be marked as done
          done()
        }
      },
      { duration: 1 } // Very short duration instead of 0
    )

    flushAnimationFrames()
  })

  test('should interpolate values correctly using lerp function', (done) => {
    // Test that the animation uses the lerp function internally
    // We can verify this by checking if intermediate values are properly interpolated
    const from = { value: 10 }
    const to = { value: 20 }
    let callbackCount = 0
    let firstNonStartValue: number | null = null

    animate(
      from,
      to,
      (result, doneFlag) => {
        callbackCount++

        // Store the first value that's not the starting value
        if (callbackCount > 1 && firstNonStartValue === null && result.value !== 10) {
          firstNonStartValue = result.value
        }

        if (doneFlag) {
          expect(result.value).toBe(20)

          if (firstNonStartValue !== null) {
            expect(firstNonStartValue).toBeGreaterThan(10)
            expect(firstNonStartValue).toBeLessThan(20)
          }
          done()
        }
      },
      { duration: 64 } // 4 frames at 16ms to get good interpolation
    )

    // Run enough frames to get intermediate values
    runAnimationFrames(20)
  })
})