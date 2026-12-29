import { createElement, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { iconCanvas, type IconName } from '../art/items'
import { sprite } from '../art/sprites'
import type { EvolutionId } from '../game/evolution'

function Picture({ source, size, className }: { source: HTMLCanvasElement; size: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const width = Math.min(448, Math.ceil(size * 2))
    canvas.width = canvas.height = width
    canvas.getContext('2d')!.drawImage(source, 0, 0, width, width)
  }, [source, size])
  return createElement('canvas', {
    ref, className, 'aria-hidden': true, style: { '--original-size': size + 'px' } as CSSProperties,
  })
}

export function Icon({ name, size = 34, className = '' }: { name: IconName; size?: number; className?: string }) {
  return createElement(Picture, { source: iconCanvas(name), className: 'icon ' + className, size })
}

export function Portrait({ id, size = 132, enemy = false, form }: {
  id: number; size?: number; enemy?: boolean; form?: EvolutionId
}) {
  return createElement(Picture, { source: sprite(id, enemy, 0, false, form), size, className: 'portrait' })
}
