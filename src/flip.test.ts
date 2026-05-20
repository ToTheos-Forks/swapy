import { flipView, Flip } from './flip'
import { View } from './view'
import { Transform } from './transform'
import { vec2, Vec2 } from './vector'
import { Rect } from './rect'
import { BorderRadius } from './borderRadius'

// Mock the View and related dependencies
class MockView implements View {
  private transform: Transform = { translateX: 0, translateY: 0, scaleX: 1, scaleY: 1, dragX: 0, dragY: 0 }
  private element: HTMLElement
  private borderRadiusValue: BorderRadius = {
    x: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
    y: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0 },
    unit: 'px'
  }

  constructor(element: HTMLElement) {
    this.element = element
  }

  el(): HTMLElement {
    return this.element
  }

  currentTransform(): Transform {
    return { ...this.transform }
  }

  layoutRect(): Rect {
    return { x: 100, y: 100, width: 200, height: 200 }
  }

  setTransform(transform: Omit<Transform, 'dragX' | 'dragY'>): void {
    this.transform = { ...this.transform, ...transform }
  }

  borderRadius(): BorderRadius {
    return this.borderRadiusValue
  }
}

describe('flip', () => {
  let container: HTMLElement
  let child1: HTMLElement
  let child2: HTMLElement
  let view: View
  let flip: Flip

  beforeEach(() => {
    container = document.createElement('div')
    container.style.width = '200px'
    container.style.height = '200px'
    container.style.position = 'absolute'
    container.style.top = '50px'
    container.style.left = '50px'
    
    child1 = document.createElement('div')
    child1.style.width = '50px'
    child1.style.height = '50px'
    child1.style.position = 'absolute'
    child1.style.top = '10px'
    child1.style.left = '10px'
    
    child2 = document.createElement('div')
    child2.style.width = '30px'
    child2.style.height = '30px'
    child2.style.position = 'absolute'
    child2.style.top = '70px'
    child2.style.left = '70px'
    
    container.appendChild(child1)
    container.appendChild(child2)
    
    document.body.appendChild(container)
    
    view = new MockView(container)
    flip = flipView(view)
  })

  afterEach(() => {
    document.body.removeChild(container)
  })

  describe('flipView', () => {
    it('should create a Flip object with required methods', () => {
      expect(flip).toHaveProperty('readInitial')
      expect(flip).toHaveProperty('readFinalAndReverse')
      expect(flip).toHaveProperty('transitionValues')
      expect(flip).toHaveProperty('childrenTransitionData')
    })

    describe('readInitial', () => {
      it('should set the state to readInitial', () => {
        expect(() => flip.transitionValues()).toThrow('FlipView: Cannot get transition values before reading')
        flip.readInitial()
        expect(() => flip.transitionValues()).toThrow('FlipView: Cannot get transition values before reading')
      })

      it('should record initial state of the element', () => {
        const initialRect = view.layoutRect()
        flip.readInitial()
        // We can't directly test the internal state, but we can check that it doesn't throw
        expect(() => flip.readFinalAndReverse()).not.toThrow()
      })
    })

    describe('readFinalAndReverse', () => {
      it('should throw an error if readInitial was not called first', () => {
        expect(() => flip.readFinalAndReverse()).toThrow('FlipView: Cannot read final values before reading initial values')
      })

      it('should not throw when called after readInitial', () => {
        flip.readInitial()
        expect(() => flip.readFinalAndReverse()).not.toThrow()
      })

      it('should allow transitionValues to be called after reading final values', () => {
        flip.readInitial()
        flip.readFinalAndReverse()
        expect(() => flip.transitionValues()).not.toThrow()
      })
    })

    describe('transitionValues', () => {
      it('should throw an error if called before reading final values', () => {
        flip.readInitial()
        expect(() => flip.transitionValues()).toThrow('FlipView: Cannot get transition values before reading')
      })

      it('should return transition values object after reading final values', () => {
        flip.readInitial()
        flip.readFinalAndReverse()
        
        const values = flip.transitionValues()
        
        expect(values).toHaveProperty('from')
        expect(values).toHaveProperty('to')
        expect(values.from).toHaveProperty('width')
        expect(values.from).toHaveProperty('height')
        expect(values.from).toHaveProperty('translate')
        expect(values.from).toHaveProperty('scale')
        expect(values.from).toHaveProperty('borderRadius')
        
        expect(values.to).toHaveProperty('width')
        expect(values.to).toHaveProperty('height')
        expect(values.to).toHaveProperty('translate')
        expect(values.to).toHaveProperty('scale')
        expect(values.to).toHaveProperty('borderRadius')
      })

      it('should have correct from and to values', () => {
        flip.readInitial()
        flip.readFinalAndReverse()
        
        const values = flip.transitionValues()
        
        // from values should not be the same as to values
        expect(values.from.width).not.toBe(values.to.width)
        expect(values.from.height).not.toBe(values.to.height)
        expect(values.from.translate.x).not.toBe(values.to.translate.x)
        expect(values.from.translate.y).not.toBe(values.to.translate.y)
        expect(values.from.scale.x).not.toBe(values.to.scale.x)
        expect(values.from.scale.y).not.toBe(values.to.scale.y)
      })
    })

    describe('childrenTransitionData', () => {
      it('should throw an error if called before reading final values', () => {
        flip.readInitial()
        expect(() => flip.childrenTransitionData()).toThrow('FlipView: Cannot get children transition values before reading')
      })

      it('should return an array of child transition data after reading final values', () => {
        flip.readInitial()
        flip.readFinalAndReverse()
        
        const childrenData = flip.childrenTransitionData()
        
        expect(Array.isArray(childrenData)).toBe(true)
        if (childrenData.length > 0) {
          const child = childrenData[0]
          expect(child).toHaveProperty('el')
          expect(child).toHaveProperty('fromTranslate')
          expect(child).toHaveProperty('fromScale')
          expect(child).toHaveProperty('fromBorderRadius')
          expect(child).toHaveProperty('toBorderRadius')
          expect(child).toHaveProperty('parentScale')
        }
      })

      it('should have correct child data structure', () => {
        flip.readInitial()
        flip.readFinalAndReverse()

        const childrenData = flip.childrenTransitionData()

        for (const child of childrenData) {
          expect(child.el).toBeInstanceOf(HTMLElement)
          expect(child.fromTranslate).toHaveProperty('x')
          expect(child.fromTranslate).toHaveProperty('y')
          expect(child.fromScale).toHaveProperty('x')
          expect(child.fromScale).toHaveProperty('y')
          expect(child.fromBorderRadius).toHaveProperty('x')
          expect(child.fromBorderRadius).toHaveProperty('y')
          expect(child.fromBorderRadius).toHaveProperty('unit')
          expect(child.fromBorderRadius.x).toHaveProperty('topLeft')
          expect(child.fromBorderRadius.x).toHaveProperty('topRight')
          expect(child.fromBorderRadius.x).toHaveProperty('bottomRight')
          expect(child.fromBorderRadius.x).toHaveProperty('bottomLeft')
          expect(child.fromBorderRadius.y).toHaveProperty('topLeft')
          expect(child.fromBorderRadius.y).toHaveProperty('topRight')
          expect(child.fromBorderRadius.y).toHaveProperty('bottomRight')
          expect(child.fromBorderRadius.y).toHaveProperty('bottomLeft')
          expect(child.toBorderRadius).toHaveProperty('x')
          expect(child.toBorderRadius).toHaveProperty('y')
          expect(child.toBorderRadius).toHaveProperty('unit')
          expect(child.toBorderRadius.x).toHaveProperty('topLeft')
          expect(child.toBorderRadius.x).toHaveProperty('topRight')
          expect(child.toBorderRadius.x).toHaveProperty('bottomRight')
          expect(child.toBorderRadius.x).toHaveProperty('bottomLeft')
          expect(child.toBorderRadius.y).toHaveProperty('topLeft')
          expect(child.toBorderRadius.y).toHaveProperty('topRight')
          expect(child.toBorderRadius.y).toHaveProperty('bottomRight')
          expect(child.toBorderRadius.y).toHaveProperty('bottomLeft')
          expect(child.parentScale).toHaveProperty('x')
          expect(child.parentScale).toHaveProperty('y')
        }
      })
    })
  })
})