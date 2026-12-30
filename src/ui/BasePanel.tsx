import { createElement as h, Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Coins,
  Gem,
  Hammer,
  Leaf,
  LockKeyhole,
  Sparkles,
  Sprout,
} from 'lucide-react'
import {
  BASE_MAX_LEVEL,
  baseBuildings,
  calculateBaseBonuses,
  previewUpgrade,
  upgradeBuilding,
  type BaseCost,
  type BaseState,
  type BuildingId,
} from '../game/base'
import { describeBonuses } from '../game/relics'
import { BuildingArt, palettes } from '../art/base'
import './base.css'

export interface BasePanelProps {
  state: BaseState
  effects?: boolean
  /** Commit the new levels and both balances together. */
  onUpgrade: (next: BaseState, id: BuildingId) => void
  onOpenRelics?: () => void
}

function Wallet({ coins, gems }: BaseCost) {
  return h(
    'span',
    { className: 'sb-wallet' },
    h(
      'span',
      null,
      h(Coins, { 'aria-hidden': 'true' }),
      coins.toLocaleString('zh-CN'),
      h('span', { className: 'sb-unit' }, ' 金币'),
    ),
    h(
      'span',
      null,
      h(Gem, { 'aria-hidden': 'true' }),
      gems.toLocaleString('zh-CN'),
      h('span', { className: 'sb-unit' }, ' 幻晶'),
    ),
  )
}
export function BasePanel({ state, effects = true, onUpgrade, onOpenRelics }: BasePanelProps) {
  const [selection, select] = useState<BuildingId>('hall')
  const [inspect, setInspect] = useState(false)
  const [summary, setSummary] = useState(false)
  const detail = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const current = baseBuildings.find(item => item.id === selection)!
  const info = previewUpgrade(state, selection)
  const { level, cost, missing } = info
  const last = useRef({ selection, level })
  const [upgrading, setUpgrading] = useState<BuildingId>()
  // Only celebrate a committed level increase. A click may be rejected by the
  // owner, and switching to an already higher-level site isn't an upgrade.
  useLayoutEffect(() => {
    const previous = last.current
    last.current = { selection, level }
    if (!effects || summary || previous.selection !== selection || level <= previous.level ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setUpgrading(undefined)
      return
    }
    setUpgrading(selection)
    // Compact layouts can hide either copy mid-animation, cancelling animationend.
    const timer = window.setTimeout(() => setUpgrading(undefined), 900)
    return () => window.clearTimeout(timer)
  }, [effects, selection, level, summary])
  const total = baseBuildings.reduce((sum, { id }) => sum + state.levels[id], 0)
  const perks = describeBonuses(calculateBaseBonuses(state.levels))
  function open(id: BuildingId, totals = false) {
    select(id)
    setSummary(totals)
    setInspect(true)
    detail.current?.scrollTo(0, 0)
    requestAnimationFrame(() => {
      if (detail.current?.querySelector<HTMLElement>('.sb-back')?.offsetWidth) detail.current.focus({ preventScroll: true })
    })
  }
  function goBack() {
    setInspect(false)
    setSummary(false)
    requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus())
  }
  const shortages = [missing.coins && missing.coins + ' 金币', missing.gems && missing.gems + ' 幻晶'].filter(
    Boolean,
  )
  return h(
    'section',
    {
      className: 'star-base',
      'data-effects': effects,
      'aria-label': '星芽基地',
      onKeyDown: event => {
        if (event.key === 'Escape' && (summary || (inspect && !grid.current?.offsetWidth))) {
          event.stopPropagation()
          goBack()
        }
      },
    },
    h(
      'div',
      { className: 'sb-frame', 'data-inspect': inspect },
      h(
        'header',
        { className: 'sb-head' },
        h(Sprout, { className: 'sb-mark', 'aria-hidden': 'true' }),
        h('h2', null, '星芽基地'),
        h(
          'span',
          { className: 'sb-total' },
          '建设进度 ',
          h('b', null, total, ' / ', BASE_MAX_LEVEL * baseBuildings.length),
        ),
        h('progress', { value: total, max: BASE_MAX_LEVEL * baseBuildings.length, 'aria-label': '基地建设进度' }),
        h(Wallet, { ...state }),
        h(
          'button',
          {
            type: 'button',
            className: 'sb-soft',
            'aria-pressed': summary,
            onClick: () => (summary ? goBack() : open(selection, true)),
          },
          h(Sparkles, { size: 18, 'aria-hidden': 'true' }),
          '总加成',
        ),
      ),
      h(
        'div',
        { className: 'sb-body' },
        h(
          'div',
          { ref: grid, className: 'sb-sites', role: 'group', 'aria-label': '八座建筑' },
          baseBuildings.map(({ id, name, subtitle }) => {
            const site = previewUpgrade(state, id)
            return h(
              'button',
              {
                type: 'button',
                key: id,
                className: 'sb-site',
                'data-level': site.level,
                'aria-pressed': selection === id && !summary,
                style: { '--tint': palettes[id][0] } as CSSProperties,
                onClick: () => open(id),
              },
              h('span', { className: 'sb-picture' },
                h(BuildingArt, { id, level: site.level, upgrading: upgrading === id })),
              site.canUpgrade &&
                h(
                  'span',
                  { className: 'sb-ready', 'aria-label': site.level ? '可升级' : '可建造' },
                  site.level ? h(ArrowUp, null) : h(Hammer, null),
                ),
              h('span', { className: 'sb-caption' },
                h('b', null, name),
                h('span', { className: 'sb-level' }, site.level ? 'Lv. ' + site.level : '待建'),
              ),
              h('span', { className: 'sb-sub' }, subtitle),
              h(
                'span',
                { className: 'sb-pips', 'aria-hidden': 'true' },
                Array.from({ length: BASE_MAX_LEVEL }, (_, i) => h('i', { key: i, 'data-lit': site.level > i })),
              ),
            )
          }),
        ),
        h(
          'aside',
          {
            className: 'sb-detail',
            ref: detail,
            tabIndex: -1,
            'aria-label': summary ? '基地总加成' : current.name + '详情',
            style: { '--tint': palettes[selection][0] } as CSSProperties,
          },
          h(
            'button',
            { type: 'button', className: 'sb-back sb-soft', onClick: goBack },
            h(ArrowLeft, { size: 18 }),
            '返回建筑',
          ),
          summary
            ? h(
                Fragment,
                null,
                h('h3', null, '基地总加成'),
                h(
                  'p',
                  null,
                  '已建成 ',
                  baseBuildings.filter(item => state.levels[item.id]).length,
                  ' / ',
                  baseBuildings.length,
                  ' 座 · 全队生效',
                ),
                h(
                  'div',
                  { className: 'sb-perks' },
                  perks.map(text => h('div', { key: text }, h(Leaf, { size: 18 }), text)),
                ),
                h('button', { type: 'button', className: 'sb-soft', onClick: goBack }, '查看建筑'),
              )
            : h(
                Fragment,
                null,
                h('div', { className: 'sb-hero' },
                  h(BuildingArt, { key: selection, id: selection, level, upgrading: upgrading === selection })),
                h(
                  'div',
                  { className: 'sb-title', 'aria-live': 'polite' },
                  h('h3', null, current.name),
                  h('b', null, level ? 'Lv. ' + level : '尚未建造'),
                ),
                h('p', null, current.desc),
                h(
                  'div',
                  { className: 'sb-benefits', 'aria-live': 'polite' },
                  h('div', null, h('b', null, '当前加成'), info.next && h('b', null, '升至 ', level + 1, ' 级')),
                  describeBonuses(info.next ?? info.current).map((next, i) => {
                    const previous = describeBonuses(info.current)[i]
                    return h(
                      'div',
                      { key: next },
                      h('span', null, previous ?? next.split(' ')[0]),
                      info.next &&
                        h(Fragment, null, h(ArrowRight, { size: 16 }), h('strong', null, next.split(' ').at(-1))),
                    )
                  }),
                ),
                h(
                  'div',
                  { className: 'sb-actions' },
                  cost &&
                    h(
                      'div',
                      { className: 'sb-line' },
                      h('span', null, level ? '升级' : '建造', '消耗'),
                      h(Wallet, { ...cost }),
                    ),
                  !info.needsHall &&
                    shortages.length > 0 &&
                    h('span', { className: 'sb-short' }, '还差 ', shortages.join('、')),
                  info.needsHall
                    ? h(
                        'button',
                        { type: 'button', className: 'sb-action', onClick: () => open('hall') },
                        h(LockKeyhole, { size: 18 }),
                        info.reason,
                        h(ArrowRight, { size: 18 }),
                      )
                    : h(
                        'button',
                        {
                          type: 'button',
                          className: 'sb-action',
                          disabled: !info.canUpgrade,
                          onClick: () => {
                            const next = upgradeBuilding(state, selection)
                            if (next) onUpgrade(next, selection)
                          },
                        },
                        info.maxed ? h(Check, null) : h(Hammer, { size: 21 }),
                        info.reason || (level ? '升级至 ' + (level + 1) + ' 级' : '建造' + current.name),
                      ),
                  selection === 'workshop' &&
                    onOpenRelics &&
                    h(
                      'button',
                      { type: 'button', className: 'sb-soft', onClick: onOpenRelics },
                      '前往遗物图鉴 ',
                      h(ArrowRight, { size: 18 }),
                    ),
                ),
              ),
        ),
      ),
    ),
  )
}
