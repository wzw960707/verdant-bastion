import { createElement, useLayoutEffect, useRef, type CSSProperties } from 'react'

export function Picture({ source, size, className }: { source: HTMLCanvasElement; size: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const width = Math.min(448, Math.ceil(size * 2))
    canvas.width = canvas.height = width
    const c = canvas.getContext('2d')!
    c.drawImage(source, 0, 0, width, width)
  }, [source, size])
  return createElement('canvas', {
    ref, className, 'aria-hidden': true, style: { '--original-size': size + 'px' } as CSSProperties,
  })
}
