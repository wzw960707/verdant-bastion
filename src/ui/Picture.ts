import { createElement, useLayoutEffect, useRef, type CSSProperties } from 'react'
import { iconCanvas, type IconName } from '../art/items'
import { sprite } from '../art/sprites'
import { teamHue } from '../game/skins'
import type { Profile } from '../game/profile'
import type { EvolutionId } from '../game/evolution'

function Picture({ source, size, className, hue = 0 }: { hue?: number; source: HTMLCanvasElement; size: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = ref.current!
    const width = Math.min(448, Math.ceil(size * 2))
    canvas.width = canvas.height = width
    const c = canvas.getContext('2d')!
    if (hue) c.filter = 'hue-rotate(' + hue + 'deg)'
    c.drawImage(source, 0, 0, width, width)
  }, [source, size, hue])
  return createElement('canvas', {
    ref, className, 'aria-hidden': true, style: { '--original-size': size + 'px' } as CSSProperties,
  })
}

export function Icon({ name, size = 34, className = '' }: { name: IconName; size?: number; className?: string }) {
  return createElement(Picture, { source: iconCanvas(name), className: 'icon ' + className, size })
}

export function Portrait({ id, size = 132, enemy = false, form, profile, skinId }: {
  id: number; size?: number; enemy?: boolean; form?: EvolutionId
  profile?: Pick<Profile, 'skin' | 'guardSkins'>; skinId?: string | null
}) {
  const skin = skinId === undefined ? profile?.guardSkins.equipped[id] : skinId
  const hue = !enemy && !skin && profile ? teamHue[profile.skin] : 0
  return createElement(Picture, { source: sprite(id, enemy, 0, false, form, 0, skin), hue, size, className: 'portrait' })
}
