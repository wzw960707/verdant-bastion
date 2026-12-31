import type { EventId } from '../../game/content'
import { expeditionIcons } from './expedition'

// Store order follows EventDefinition.items. Skills have their own silhouettes
// so the same key can be used on the poster, targeting markers and battle HUD.
export const festivalIcons = {
  'spring-festival': {
    items: ['springEnvelope', 'springLantern', 'springFirecracker'],
    currency: 'springCurrency', badge: 'springBadge', action: 'springIgnite',
  },
  'dragon-boat': {
    items: ['dragonPouch', 'dragonMugwort', 'dragonPaddle'],
    currency: 'dragonCurrency', badge: 'dragonBadge', action: 'dragonLaunch',
  },
  'moon-tide': {
    items: ['moonCake', 'moonBrew', 'moonRabbit'],
    currency: 'moonCurrency', badge: 'moonBadge', action: 'moonSummon',
  },
  halloween: {
    items: ['halloweenCandy', 'halloweenCape', 'halloweenPumpkin'],
    currency: 'halloweenCurrency', badge: 'halloweenBadge', action: 'halloweenCoat',
  },
  'ice-festival': {
    items: ['iceCocoa', 'iceStamp', 'iceCoal'],
    currency: 'iceCurrency', badge: 'iceBadge', action: 'iceGlide',
  },
  'pool-party': {
    items: ['poolJuice', 'poolFloat', 'poolWatergun'],
    currency: 'poolCurrency', badge: 'poolBadge', action: 'poolJet',
  },
  'firefly-festival': {
    items: ['fireflyBottle', 'fireflyCompass', 'fireflyCrane'],
    currency: 'fireflyCurrency', badge: 'fireflyBadge', action: 'fireflyLink',
  },
  'harvest-night': {
    items: ['harvestBasket', 'harvestBiscuit', 'harvestStraw'],
    currency: 'harvestCurrency', badge: 'harvestBadge', action: 'harvestReap',
  },
} as const satisfies Record<EventId, {
  items: readonly [string, string, string]
  currency: string
  badge: string
  action: string
}>

const festivals = Object.values(festivalIcons)
const festivalIconNames = [
  ...festivals.flatMap(({ items, currency, badge, action }) => [...items, currency, badge, action]),
  // These are also used by the Amber Lion and Honey Pot expedition relics.
  'springLion', 'harvestHoney',
] as const
export type FestivalIconName = (typeof festivalIconNames)[number]

export const icons = [
  'dew',
  'coin',
  'crystal',
  'prismStones',
  'elementCore',
  'heart',
  'tower',
  'shield',
  'meteor',
  'evolution',
  'shovel',
  'sun',
  'moon',
  'book',
  'chest',
  'fire',
  'leaf',
  'frost',
  'bolt',
  'skull',
  'swords',
  'star',
  'potion',
  'bag',
  'flag',
  'crown',
  'seed',
  'lantern',
  'rice',
  'mooncake',
  'pumpkin',
  'cocoa',
  'float',
  'firefly',
  'grain',
  'mask',
  'boat',
  'ticket',
  'wind',
  'rock',
  'ruins',
  'gate',
  'bog',
  ...festivalIconNames,
  'dewSpring',
  'ragePotion',
  'iceScroll',
  'elementSeal',
  'prism',
  'quartz',
  'brassCharm',
  'prismMap',
  'battleHome',
  'battleSpeed',
  'battlePause',
  'battleSettings',
  ...expeditionIcons,
] as const
export type IconName = (typeof icons)[number]
export const elementIcons: IconName[] = ['leaf', 'dew', 'fire', 'frost', 'bolt']
export const festivalItemIcons = festivals.map(({ items }) => items)
export const eventItemIcons: IconName[] = festivalItemIcons.map(([primary]) => primary)
export const eventCurrencyIcons: IconName[] = festivals.map(({ currency }) => currency)
export const eventBadgeIcons: IconName[] = festivals.map(({ badge }) => badge)
