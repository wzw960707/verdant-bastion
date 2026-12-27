import {describe,expect,test} from 'vitest'
import {viewportSupport} from '../src/App'

describe('touch viewport policy',()=>{
 test('keeps controls out of sub-620px touch height while accepting desktop layouts',()=>{
  expect(viewportSupport(390,844,true)).toBe('portrait')
  expect(viewportSupport(844,390,true)).toBe('short-landscape')
  expect(viewportSupport(932,430,true)).toBe('short-landscape')
  expect(viewportSupport(1280,720,true)).toBe('supported')
  expect(viewportSupport(1600,940,true)).toBe('supported')
  // A mouse-driven narrow window can still be inspected without falsely
  // claiming that it has reliable touch targets.
  expect(viewportSupport(844,390,false)).toBe('supported')
 })
})
