import { createElement as h, Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Hammer,
  LockKeyhole,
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
import { bonusDisplay, type Bonuses } from '../game/relics'
import { BaseIcon, BuildingArt, BuildingCrest, palettes, type BaseBonusKey } from '../art/base'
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
      h(BaseIcon, { name: 'coins' }),
      coins.toLocaleString('zh-CN'),
      h('span', { className: 'sb-unit' }, ' 金币'),
    ),
    h(
      'span',
      null,
      h(BaseIcon, { name: 'crystal' }),
      gems.toLocaleString('zh-CN'),
      h('span', { className: 'sb-unit' }, ' 幻晶'),
    ),
  )
}

// The next level includes the perks of unbuilt sites. Join by stat key, so
// the icon, sign and unit don't depend on text parsing or the order of rows.
function BonusRows({ current, next }: { current: Bonuses; next?: Bonuses | null }) {
  const shown = next ?? current
  return (Object.keys(shown) as BaseBonusKey[]).map(key => {
    const { name, value } = bonusDisplay(key, shown[key]!)
    const amount = current[key]
    return h(
      'div', { className: 'sb-stat', key },
      h(BaseIcon, { name: key }),
      h('span', { className: 'sb-stat-name' }, name),
      ' ',
      h('span', { className: 'sb-values' },
        next && h(Fragment, null,
          amount === undefined ? h('span', { className: 'sb-empty', 'aria-label': '尚未生效' }, '—')
            : bonusDisplay(key, amount).value,
          h(ArrowRight, { size: 16, 'aria-hidden': true })),
        h('strong', null, value)),
    )
  })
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
        h(BaseIcon, { name: 'sprout' }),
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
          h(BaseIcon, { name: 'summary' }),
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
                h(BuildingArt, { id, level: site.level, upgrading: upgrading === id }),
                h(BuildingCrest, { id }),
                (site.canUpgrade || site.maxed) &&
                  h(
                    'span',
                    { className: 'sb-ready', 'aria-label': site.maxed ? '已满级' : site.level ? '可升级' : '可建造' },
                    site.maxed ? h(BaseIcon, { name: 'crown' })
                      : h(site.level ? ArrowUp : Hammer, { 'aria-hidden': true, strokeWidth: 3 }),
                  )),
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
                h('h3', { className: 'sb-summary-title' }, h(BaseIcon, { name: 'summary' }), '基地总加成'),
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
                  h(BonusRows, { current: calculateBaseBonuses(state.levels) }),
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
                  h(BuildingCrest, { id: selection }),
                  h('h3', null, current.name),
                  h('b', { className: 'sb-level' },
                    info.maxed && h(BaseIcon, { name: 'crown' }), level ? 'Lv. ' + level : '尚未建造'),
                ),
                h('p', null, current.desc),
                h(
                  'div',
                  { className: 'sb-benefits', 'aria-live': 'polite' },
                  h('div', null, h('b', null, '当前加成'), info.next && h('b', null, '升至 ', level + 1, ' 级')),
                  h(BonusRows, { current: info.current, next: info.next }),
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
                      '前往秘宝阁 ',
                      h(ArrowRight, { size: 18 }),
                    ),
                ),
              ),
        ),
      ),
    ),
  )
}
