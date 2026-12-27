import {describe,expect,test} from 'vitest'
import {viewportSupport} from '../src/App'

describe('touch viewport policy',()=>{
 test('accepts every landscape size and only reports portrait orientation',()=>{
  expect(viewportSupport(390,844,true)).toBe('portrait')
  expect(viewportSupport(844,390,true)).toBe('supported')
  expect(viewportSupport(932,430,true)).toBe('supported')
  expect(viewportSupport(1280,720,true)).toBe('supported')
  expect(viewportSupport(1600,940,true)).toBe('supported')
  // A mouse-driven narrow window can still be inspected without falsely
  // claiming that it has reliable touch targets.
  expect(viewportSupport(844,390,false)).toBe('supported')
 })
})
