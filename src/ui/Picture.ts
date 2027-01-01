import { createElement } from 'react'
import { Picture } from './CanvasPicture'
import { boonIconCanvas, iconCanvas, type BoonIconTier, type IconName } from '../art/items'
import { sprite } from '../art/sprites'
import type { Profile } from '../game/profile'
import type { EvolutionId } from '../game/evolution'

export function Icon({ name, size = 34, className = '', variant, tier, category }: {
  name: IconName; size?: number; className?: string
  variant?: 'boon'; tier?: BoonIconTier; category?: string
}) {
  const source = variant === 'boon' ? boonIconCanvas(name, tier, category) : iconCanvas(name)
  return createElement(Picture, { source, className: 'icon ' + (variant === 'boon' ? 'boonIcon ' : '') + className, size })
}

export function Portrait({ id, size = 132, enemy = false, form, profile, skinId }: {
  id: number; size?: number; enemy?: boolean; form?: EvolutionId
  profile?: Pick<Profile, 'guardSkins'>; skinId?: string | null
}) {
  const skin = skinId === undefined ? profile?.guardSkins.equipped[id] : skinId
  return createElement(Picture, { source: sprite(id, enemy, 0, false, form, 0, skin), size, className: 'portrait' })
}
