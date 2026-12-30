import { brush, type Illustration } from '../festival/brush'
import type { Ink } from '../paint'
import type { FestivalIconName, IconName } from './catalog'
import * as actions from './festival/actions'
import * as badges from './festival/badges'
import * as celebrations from './festival/celebrations'
import * as currencies from './festival/currencies'
import * as traditions from './festival/traditions'

// One exhaustive registry for the archive, inventory, expedition relics and HUD.
// A new catalogue entry without an illustration must fail the type check.
const art = {
  ...actions, ...badges, ...celebrations, ...currencies, ...traditions,
} satisfies Record<FestivalIconName, Illustration>

export function isFestivalAction(name: IconName) {
  return Object.hasOwn(actions, name)
}

function isFestivalIcon(name: IconName): name is FestivalIconName {
  return Object.hasOwn(art, name)
}

export function drawFestivalIcon(c: Ink, name: IconName) {
  if (!isFestivalIcon(name)) return false
  art[name](brush(c, 0, 0))
  return true
}
