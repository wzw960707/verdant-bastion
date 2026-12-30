import { createElement as h, Fragment, useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, BookOpen, Check, Coins, Gem, Layers, Search, Shield, Sparkles, X } from 'lucide-react'
import { guards } from '../game/content'
import {
  calculateRelicBonuses,
  describeBonuses,
  equipRelic,
  relicById,
  relicCategories,
  relicCount,
  relicLoadout,
  relicRarities,
  relics,
  relicSetIds,
  relicSets,
  RELIC_SLOTS,
  type Bonuses,
  type Relic,
  type RelicCategory,
  type RelicId,
  type RelicState,
} from '../game/relics'
import { Icon, Portrait } from './Picture'
import { RelicBuyButton } from './RelicBuyButton'
export interface RelicCodexProps {
  state: RelicState
  team: readonly number[]
  coins: number
  gems: number
  initialId?: RelicId
  baseBonuses?: Bonuses
  onBuy: (id: RelicId) => void
  onEquip: (guard: number, id: RelicId | null) => void
}
const rarityColors = ['#9aeab7', '#84dafa', '#d4afff', '#ffce78']
const categories = Object.keys(relicCategories) as RelicCategory[]
const collections = relicSetIds.map(id => ({ id, items: relics.filter(r => r.setId === id) }))
const tint = (item: Relic) => ({ '--rarity': rarityColors[item.tier] }) as CSSProperties
const describe = (b: Bonuses) => describeBonuses(b).join('、')
const guidance: Record<RelicCategory, string> = {
  battle: '仅强化佩戴者，行动速度也影响产露间隔。',
  network: '日铃灵为源点，沿上下左右相邻守卫传导。连通的其他守卫为中继，每格只计一次。',
  terrain: '需要对应地格生效。元素石包括风眼、岩石和暗影遗迹。',
  reaction: '成功触发领域时生效。持续时间加成不会延长虚空爆燃的蓄力。',
  resource: '战斗结算、温室或工坊按出战配置计算，同名遗物只生效一次。',
  skill: '全队共享技能强化。禁用星雨的关卡仍不可施放星雨。',
}
function RelicArt({ item, size }: { item: Relic; size: number }) {
  return h(
    'span',
    { className: 'rc-art', style: tint(item) },
    typeof document === 'undefined' ? h(Gem, { size: size }) : h(Icon, { name: item.icon, size: size }),
  )
}
type Filter = 'all' | 'owned' | 'equipped' | 'missing'
export function RelicCodex({ state, coins, gems, team, initialId, baseBonuses, onBuy, onEquip }: RelicCodexProps) {
  const [category, filterCategory] = useState<RelicCategory | 'all'>('all')
  const [filter, setFilter] = useState<Filter>('all')
  const [query, search] = useState('')
  const [showSets, setShowSets] = useState(false)
  const [selected, select] = useState<RelicId>(initialId ?? relics[0].id)
  const [target, setTarget] = useState(team[0])
  const [inspect, setInspect] = useState(!!initialId)
  const detail = useRef<HTMLElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const squad = [...new Set(team)].filter(id => Number.isInteger(id) && !!guards[id]).slice(0, RELIC_SLOTS)
  const guard = squad.includes(target) ? target : squad[0]
  const loadout = relicLoadout(state, squad)
  const build = calculateRelicBonuses(loadout, baseBonuses)
  const owned = new Set(relics.filter(item => relicCount(state, item.id)).map(item => item.id))
  const keyword = query.trim().toLowerCase()
  const results = relics.filter(item => {
    if (category !== 'all' && item.category !== category) return false
    if (
      (filter === 'owned' && !owned.has(item.id)) ||
      (filter === 'missing' && owned.has(item.id)) ||
      (filter === 'equipped' && !loadout.includes(item.id))
    )
      return false
    return (
      !keyword ||
      [
        item.name,
        item.id,
        item.desc,
        relicRarities[item.tier],
        relicSets[item.setId].name,
        relicCategories[item.category],
      ].some(text => text.includes(keyword))
    )
  })
  // Preserve the selected item when buying the last missing copy, or removing an
  // equipped item under a filter. It remains accessible in the inspector.
  const item = relicById(selected)!
  const set = relicSets[item.setId]
  const group = collections.find(c => c.id === item.setId)!
  const progress = build.sets.find(s => s.id === item.setId)!
  const active = build.sets.filter(s => s.two).length
  const available = state.bag[item.id] ?? 0
  const worn = state.equipment[guard]
  const removing = worn === selected
  const owners = guards.flatMap((_, id) => (state.equipment[id] === selected ? [id] : []))
  const change = equipRelic(state, guard, removing ? null : selected)
  const preview = calculateRelicBonuses(
    loadout.map((id, i) => (squad[i] === guard ? (removing ? null : selected) : id)),
    baseBonuses,
  )
  const transitions = preview.sets.flatMap((next, i) => {
    const prev = build.sets[i]
    return (['two', 'four'] as const).flatMap((key, index) =>
      prev[key] === next[key]
        ? []
        : [(next[key] ? '激活' : '失去') + '「' + relicSets[next.id].name + '」' + (index ? 4 : 2) + ' 件效果'],
    )
  })
  function resetFilters() {
    filterCategory('all')
    setFilter('all')
    search('')
  }
  function open(id: RelicId) {
    select(id)
    setInspect(true)
    detail.current?.scrollTo(0, 0)
    requestAnimationFrame(() => {
      if (detail.current?.querySelector<HTMLElement>('.rc-back')?.offsetWidth) detail.current.focus()
    })
  }
  function back() {
    setInspect(false)
    requestAnimationFrame(() => {
      const grid = list.current
      const button = grid?.querySelector<HTMLButtonElement>('[aria-pressed=true]') ?? grid?.querySelector('button')
      button?.focus()
    })
  }
  function switchView(sets: boolean) {
    setShowSets(sets)
    setInspect(false)
    list.current?.scrollTo(0, 0)
  }
  const switcher = h(
    'div',
    { className: 'rc-switch', role: 'group', 'aria-label': '图鉴视图' },
    h(
      'button',
      { type: 'button', 'aria-pressed': !showSets, onClick: () => switchView(false) },
      h(Gem, null),
      '遗物',
    ),
    h(
      'button',
      { type: 'button', 'aria-pressed': showSets, onClick: () => switchView(true) },
      h(Layers, null),
      '套装 ',
      active,
      '/',
      relicSetIds.length,
    ),
  )
  return h(
    'section',
    {
      className: 'relic-codex',
      'aria-label': '遗物图鉴',
      onKeyDown: event => {
        if (event.key === 'Escape' && inspect && !list.current?.offsetWidth) {
          event.stopPropagation()
          back()
        }
      },
    },
    h('style', null, styles),
    h(
      'div',
      { className: 'rc-frame', 'data-inspect': inspect },
      h(
        'header',
        { className: 'rc-head' },
        h(BookOpen, { className: 'rc-mark', 'aria-hidden': 'true' }),
        h('h2', null, '遗物图鉴'),
        h(
          'div',
          { className: 'rc-meter' },
          h('span', null, '已收藏 ', h('b', null, owned.size, ' / ', relics.length)),
          h('progress', { value: owned.size, max: relics.length, 'aria-label': '遗物收藏进度' }),
        ),
        h(
          'div',
          { className: 'rc-wallet', 'aria-live': 'polite', 'aria-label': '当前余额' },
          h('span', null, h(Coins, { 'aria-hidden': true }), coins.toLocaleString('zh-CN'), ' 金币'),
          h('span', { className: 'rc-gems' }, h(Gem, { 'aria-hidden': true }), gems.toLocaleString('zh-CN'), ' 晶石'),
        ),
        switcher,
      ),
      h(
        'div',
        { className: 'rc-body' },
        h(
          'div',
          { className: 'rc-browser' },
          !showSets &&
            h(
              Fragment,
              null,
              h(
                'div',
                { className: 'rc-filters' },
                h(
                  'label',
                  null,
                  h(Search, { 'aria-hidden': 'true' }),
                  h('input', {
                    type: 'search',
                    'aria-label': '搜索遗物',
                    value: query,
                    placeholder: '搜索名称、效果、套装或品质',
                    onChange: event => search(event.target.value),
                  }),
                  query &&
                    h(
                      'button',
                      { type: 'button', 'aria-label': '清除搜索', onClick: () => search('') },
                      h(X, null),
                    ),
                ),
                h(
                  'select',
                  {
                    'aria-label': '持有状态',
                    value: filter,
                    onChange: (event: React.ChangeEvent<HTMLSelectElement>) => setFilter(event.currentTarget.value as Filter),
                  },
                  h('option', { value: 'all' }, '全部状态'),
                  h('option', { value: 'owned' }, '已拥有'),
                  h('option', { value: 'equipped' }, '出战中'),
                  h('option', { value: 'missing' }, '未收藏'),
                ),
                h('span', { 'aria-live': 'polite' }, results.length, ' 件'),
              ),
              h(
                'div',
                { className: 'rc-tabs', role: 'group', 'aria-label': '遗物类别' },
                h(
                  'button',
                  { type: 'button', 'aria-pressed': category === 'all', onClick: () => filterCategory('all') },
                  '全部',
                ),
                categories.map(key =>
                  h(
                    'button',
                    {
                      type: 'button',
                      key: key,
                      'aria-pressed': category === key,
                      onClick: () => filterCategory(key),
                    },
                    relicCategories[key],
                  ),
                ),
              ),
            ),
          showSets &&
            h(
              'p',
              { className: 'rc-hint' },
              '出战守卫每人佩戴 1 件。同套不同遗物达到 2 / 4 件时，全队获得对应加成，两档可叠加。',
            ),
          h(
            'div',
            {
              className: showSets ? 'rc-list rc-sets' : 'rc-list',
              ref: list,
              role: 'group',
              'aria-label': showSets ? '套装列表' : '遗物列表',
            },
            showSets
              ? collections.map(({ id, items }, i) => {
                  const setInfo = relicSets[id]
                  const n = build.sets[i].count
                  return h(
                    'button',
                    {
                      key: id,
                      type: 'button',
                      className: 'rc-set',
                      'aria-pressed': item.setId === id,
                      onClick: () => open(items.find(r => loadout.includes(r.id))?.id ?? items[0].id),
                    },
                    h(
                      'span',
                      { className: 'rc-set-title' },
                      h('b', null, setInfo.name),
                      h('span', null, '出战 ', n, ' 件'),
                    ),
                    h(
                      'span',
                      { className: 'rc-members' },
                      items.map(r =>
                        h(
                          'span',
                          { key: r.id, 'data-worn': loadout.includes(r.id), 'data-owned': owned.has(r.id) },
                          h(RelicArt, { item: r, size: 42 }),
                        ),
                      ),
                    ),
                    h('span', { className: 'rc-tier', 'data-active': n >= 2 }, '2 件 · ', describe(setInfo.two)),
                    h('span', { className: 'rc-tier', 'data-active': n >= 4 }, '4 件 · ', describe(setInfo.four)),
                  )
                })
              : results.length
                ? results.map(r => {
                    const count = relicCount(state, r.id)
                    const equipped = loadout.includes(r.id)
                    return h(
                      'button',
                      {
                        type: 'button',
                        key: r.id,
                        style: tint(r),
                        'aria-pressed': r.id === selected,
                        className: 'rc-card',
                        onClick: () => open(r.id),
                      },
                      h(
                        'span',
                        { className: 'rc-rank', 'aria-label': relicRarities[r.tier] },
                        '✦'.repeat(r.tier + 1),
                      ),
                      h(
                        'span',
                        { className: 'rc-count' },
                        equipped ? h(Check, { 'aria-label': '出战中' }) : count ? '×' + count : '',
                      ),
                      h(RelicArt, { item: r, size: 88 }),
                      h('b', null, r.name),
                      h('span', { className: 'rc-collection' }, relicSets[r.setId].name),
                      r.gemPrice > 0 && h('span', { className: 'rc-gems' }, h(Gem, { 'aria-hidden': true }), '另需 ', r.gemPrice, ' 晶石'),
                    )
                  })
                : h(
                    'div',
                    { className: 'rc-empty' },
                    h(Search, null),
                    h('b', null, '没有符合条件的遗物'),
                    h('button', { type: 'button', className: 'rc-soft', onClick: resetFilters }, '清除筛选'),
                  ),
          ),
        ),
        h(
          'aside',
          { className: 'rc-detail', 'aria-label': '遗物详情', tabIndex: -1, ref: detail, style: tint(item) },
          h(
            'button',
            { type: 'button', className: 'rc-back rc-soft', onClick: back },
            h(ArrowLeft, null),
            '返回',
            showSets ? '套装' : '图鉴',
          ),
          h(
            'div',
            { className: 'rc-feature' },
            h(RelicArt, { item: item, size: 110 }),
            h(
              'div',
              { 'aria-live': 'polite' },
              h('span', null, relicRarities[item.tier], ' · ', relicCategories[item.category]),
              h('h3', null, item.name),
              h('span', null, '背包 ', available, ' 件 · 已装备 ', owners.length, ' 件'),
            ),
          ),
          h(
            'div',
            { className: 'rc-effect' },
            h('strong', null, item.scope === 'wearer' ? '佩戴者' : '全队'),
            item.desc,
          ),
          h('p', null, guidance[item.category]),
          h(
            'div',
            { className: 'rc-group' },
            h(
              'div',
              { className: 'rc-set-title' },
              h('b', null, set.name),
              h(
                'span',
                null,
                '出战 ',
                progress.count,
                ' 件 · 收藏 ',
                group.items.filter(r => owned.has(r.id)).length,
                '/',
                group.items.length,
              ),
            ),
            h(
              'div',
              { className: 'rc-members', role: 'group', 'aria-label': '同套遗物' },
              group.items.map(r =>
                h(
                  'button',
                  {
                    type: 'button',
                    key: r.id,
                    'aria-pressed': r.id === selected,
                    title: r.name,
                    'aria-label': r.name,
                    'data-worn': loadout.includes(r.id),
                    'data-owned': owned.has(r.id),
                    onClick: () => open(r.id),
                  },
                  h(RelicArt, { item: r, size: 52 }),
                ),
              ),
            ),
            h('span', { className: 'rc-tier', 'data-active': progress.two }, '2 件 · ', describe(set.two)),
            h('span', { className: 'rc-tier', 'data-active': progress.four }, '4 件 · ', describe(set.four)),
          ),
          squad.length > 0 &&
            h(
              'div',
              { className: 'rc-team' },
              h(
                'div',
                { className: 'rc-set-title' },
                h('b', null, '出战守卫'),
                h('span', null, guards[guard].name, ' · ', worn ? relicById(worn)?.name : '空位'),
              ),
              h(
                'div',
                { className: 'rc-guards', role: 'group', 'aria-label': '选择佩戴者' },
                squad.map(id => {
                  const wearing = state.equipment[id]
                  const label = guards[id].name + ' · ' + (wearing ? relicById(wearing)?.name : '空位')
                  return h(
                    'button',
                    {
                      type: 'button',
                      key: id,
                      'aria-pressed': id === guard,
                      title: label,
                      'aria-label': label,
                      onClick: () => setTarget(id),
                    },
                    typeof document === 'undefined' ? h(Shield, null) : h(Portrait, { id: id, size: 72 }),
                    wearing && h('span', { className: 'rc-dot', 'data-match': wearing === item.id }),
                  )
                }),
              ),
              transitions.length > 0 &&
                h(
                  'span',
                  { className: 'rc-preview', 'aria-live': 'polite' },
                  removing ? '卸下' : '装备',
                  '后',
                  transitions.join('、'),
                ),
            ),
          h(
            'div',
            { className: 'rc-actions' },
            owners.length > 0 && h('span', null, '佩戴中 · ', owners.map(id => guards[id].name).join('、')),
            owners
              .filter(id => !squad.includes(id))
              .map(id =>
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'rc-soft',
                    key: id,
                    onClick: () => onEquip(id, null),
                  },
                  '从替补',
                  guards[id].name,
                  '卸下',
                ),
              ),
            h(
              'div',
              null,
              h(RelicBuyButton, { className: 'rc-buy', item, state, coins, gems, bonuses: build.team, onBuy }),
              squad.length > 0 &&
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'rc-equip',
                    disabled: !change,
                    onClick: () => onEquip(guard, removing ? null : selected),
                  },
                  removing ? '卸下' : !change ? '背包暂无' : worn ? '替换装备' : '装备',
                ),
            ),
          ),
          h(
            'details',
            { className: 'rc-bonuses' },
            h('summary', null, h(Sparkles, null), '当前全队加成'),
            h('p', null, '含基地加成，个人佩戴属性另计。相同全队效果每种遗物仅计一次。'),
            h('p', null, describe(build.team) || '还没有全队加成'),
          ),
        ),
      ),
    ),
  )
}
// Size the two panes against their host, including when embedded in a modal.
const styles = `
.relic-codex{container:codex / inline-size;height:100%;min-height:0;min-width:0;color:#fff4da;font:650 17px/1.45 "Noto Sans CJK SC","Microsoft Yahei",sans-serif;--line:#9edbb13d;--muted:#bfdad2;--gold:#ffe198;--mint:#b2f8be}
.relic-codex *{box-sizing:border-box}
.relic-codex :is(button,input,select){font:inherit;color:inherit;border:0;background:none;min-width:0}
.relic-codex :is(button,select,summary){cursor:pointer;touch-action:manipulation}
.relic-codex button{position:relative;padding:0;display:inline-flex;align-items:center;justify-content:center;gap:.38em;white-space:normal;line-height:1.32}
.relic-codex button:disabled{cursor:default;filter:none}
.relic-codex :is(button,select,summary,input):focus-visible{outline:3px solid #fff591;outline-offset:-3px}
.relic-codex :is(h2,h3,p){font-size:inherit;margin:0}
.relic-codex :is(h2,h3){font-size:1.45em;line-height:1.25;color:var(--gold)}
.relic-codex svg{width:1.2em;height:1.2em;flex:none}
.rc-frame{height:100%;display:flex;flex-direction:column;gap:.85em;padding:1em;background:radial-gradient(ellipse at 24% 0%,#245e53,transparent 60%),linear-gradient(144deg,#113e36,#0a2629);border:2px solid #dbbb79;border-radius:1.5em;box-shadow:inset 0 0 0 5px #092b29,0 10px 30px #041c2080;overflow:auto}
.rc-head,.rc-switch,.rc-wallet,.rc-filters,.rc-filters label,.rc-tabs,.rc-feature,.rc-effect,.rc-set-title,.rc-actions>div,.rc-bonuses summary{display:flex;align-items:center;gap:.6em}
.rc-head{flex-wrap:wrap;gap:.8em;border-bottom:1px solid var(--line);padding:0 .3em .75em}
.rc-head .rc-mark{width:1.9em;height:1.9em;color:var(--gold)}
.rc-meter{display:grid;gap:.26em;color:var(--muted);font-size:.88em;margin-left:.75em}
.rc-meter b,.rc-wallet{color:var(--gold);font-variant-numeric:tabular-nums}
.rc-meter progress{width:100%;height:6px;accent-color:var(--mint)}
.rc-wallet{margin-left:auto;flex-wrap:wrap;justify-content:flex-end;gap:.2em .9em}
.rc-wallet span,.rc-gems{display:inline-flex;align-items:center;gap:.22em;white-space:nowrap}
.rc-gems{color:#9ae7ff}
.rc-switch{border-radius:.85em;background:#082d2a;border:1px solid var(--line);padding:3px;gap:2px}
.relic-codex :is(.rc-switch,.rc-tabs) button,.relic-codex .rc-soft{font-size:.94em;min-height:max(40px,2.5em);padding:.38em .75em;border-radius:.68em;color:#d0eee0;border:1px solid transparent}
.relic-codex .rc-soft,.relic-codex .rc-tabs button{background:#123a33;border-color:var(--line)}
.relic-codex :is(.rc-switch,.rc-tabs) button[aria-pressed=true]{color:#203c32;background:linear-gradient(#ffe8aa,#f6c36f);border-color:#ffedb4}
.rc-body{display:grid;grid-template-columns:minmax(0,1fr) clamp(350px,31%,440px);min-height:0;flex:1;gap:1em}
.rc-browser{display:flex;flex-direction:column;min-height:0;min-width:0;gap:.68em}
.rc-filters,.rc-tabs{color:var(--muted);font-size:.95em}
.rc-filters label,.rc-filters select{min-height:max(42px,2.7em);border:1px solid #acdabb70;background:#0a2d2a;border-radius:.65em;padding:0 .7em;color:#e3faeb}
.rc-filters label{flex:1;min-width:0;gap:.42em}
.rc-filters input{padding:.46em .15em;flex:1;user-select:text;-webkit-user-select:text}
.rc-filters input::placeholder{color:#a5c7be}
.rc-filters input::-webkit-search-cancel-button{display:none}
.rc-filters label button{width:2.3em;height:2.3em}
.rc-filters>span{min-width:3em;text-align:right}
.rc-tabs{flex-wrap:wrap;gap:.45em}
.rc-tabs button{flex:1 0 auto}
.rc-list,.rc-detail{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#91b897 #0c332c}
.rc-list{flex:1;display:grid;gap:.65em;padding:4px 5px 6px;align-content:start;grid-template-columns:repeat(auto-fill,minmax(7.6em,1fr))}
.relic-codex .rc-card,.relic-codex .rc-set{flex-direction:column;gap:.15em;min-width:0;padding:.8em .25em;border-radius:.9em;box-shadow:0 3px #061e1a;border:2px solid #86b49373;background:linear-gradient(155deg,#235749,#103731)}
.relic-codex .rc-card{background:radial-gradient(circle at 50% 32%,color-mix(in srgb,var(--rarity) 22%,transparent),transparent 64%),linear-gradient(145deg,#214c45,#113831)}
.relic-codex :is(.rc-card,.rc-set)[aria-pressed=true]{border-color:var(--gold);box-shadow:0 0 0 3px #cda95e55,0 3px #061e1a}
.rc-card b{font-size:1.04em;text-shadow:0 2px 2px #102520}
.rc-card .rc-collection,.rc-card .rc-gems{font-size:.82em}
.rc-card .rc-collection{color:var(--muted)}
.rc-rank,.rc-count{position:absolute;top:.55em;font-size:.82em;z-index:1}
.rc-rank{color:var(--rarity);left:.7em;letter-spacing:.06em}
.rc-count{right:.65em;color:var(--mint)}
.rc-count svg{background:var(--mint);color:#123e32;border-radius:50%;stroke-width:3.5;padding:.08em}
.rc-art{display:grid;place-items:center;aspect-ratio:1;flex:none;background:radial-gradient(closest-side,color-mix(in srgb,var(--rarity) 24%,transparent),transparent);color:var(--rarity)}
.rc-art :is(canvas,svg),.rc-guards canvas{width:100%;height:auto;max-width:100%;display:block;aspect-ratio:1}
.rc-card .rc-art{width:4.7em;margin:.38em 0 .1em}
.rc-empty{grid-column:1/-1;text-align:center;display:grid;justify-items:center;gap:.8em;padding:2em .5em;color:var(--muted)}
.rc-empty svg{width:2em;height:2em}
.rc-list.rc-sets{grid-template-columns:repeat(auto-fit,minmax(min(100%,20em),1fr))}
.relic-codex .rc-set{align-items:stretch;gap:.44em;text-align:left;padding:.9em}
.rc-set-title{justify-content:space-between;flex-wrap:wrap;gap:.3em;color:var(--gold)}
.rc-set-title>span{font-size:.86em;color:var(--muted)}
.rc-members,.rc-guards{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:.25em}
.rc-members>span,.rc-members>button,.rc-guards>button{display:grid;place-items:center;min-width:0;padding:.07em;aspect-ratio:1;background:#0b302c;border:1px solid var(--line);border-radius:.52em}
.rc-members [data-owned=false] .rc-art{opacity:.55;filter:grayscale(.65)}
.rc-members [data-worn=true]{background:#345d43;border-color:#90d491}
.rc-members .rc-art{width:100%}
.rc-tier,.relic-codex :is(.rc-hint,.rc-detail p),.rc-actions>span{color:var(--muted);font-size:.9em;line-height:1.5;font-weight:550}
.rc-tier[data-active=true]{color:var(--mint);font-weight:800}
.rc-tier[data-active=true]::before{content:"✓ "}
.rc-detail{display:flex;flex-direction:column;gap:.65em;outline:none;padding:.95em;background:linear-gradient(150deg,#1c4f43,#0b302d);border:1px solid #c4d59859;border-radius:1em}
.rc-detail>*{flex-shrink:0}
.rc-feature{gap:1em}
.rc-feature .rc-art{width:5.6em;border-radius:1.05em;background-color:#102e2b;border:2px solid var(--rarity)}
.rc-feature span{font-size:.89em;color:var(--muted)}
.rc-feature div>span:first-child{color:var(--rarity)}
.rc-feature h3{margin:.12em 0}
.rc-effect{align-items:baseline;color:var(--mint)}
.rc-effect strong{font-size:.87em;white-space:nowrap;color:#153928;background:var(--mint);border-radius:.46em;padding:.12em .4em}
.rc-team,.rc-group,.rc-actions,.rc-bonuses{display:grid;gap:.42em}
.rc-group,.rc-bonuses{padding:.7em;border-radius:.75em;border:1px solid var(--line);background:#082b29ad}
.rc-guards{grid-template-columns:repeat(6,minmax(0,1fr));gap:.32em}
.rc-guards>button{overflow:hidden;border-radius:50%}
.relic-codex :is(.rc-members,.rc-guards) button[aria-pressed=true]{border:2px solid var(--gold);background:#416642;box-shadow:0 0 0 1px #0b2622}
.rc-dot{position:absolute;right:13%;bottom:5%;border-radius:50%;width:.7em;height:.7em;background:#a3c7ce;border:2px solid #092c29}
.rc-dot[data-match=true]{background:var(--gold)}
.rc-preview{color:var(--gold);font-size:.9em}
.rc-actions{margin-top:auto}
.rc-actions>div>button{flex:1;flex-wrap:wrap;min-height:max(44px,2.75em);padding:.4em .2em;border-radius:.7em;border:1px solid #ffe9b3;background:linear-gradient(#ffe7a2,#f6be60);color:#493117;box-shadow:inset 0 -3px #9e712c55,0 3px #082522}
.rc-actions>div>.rc-buy{flex:2}
.rc-actions>div>.rc-equip{color:#133727;background:linear-gradient(#c8ffad,#7cdb9b);border-color:#d6ffbe}
.rc-actions>div>button:disabled{color:#c3dad2;background:#34564e;border-color:#648479;box-shadow:none}
.rc-bonuses summary{min-height:1.65em;color:var(--gold);font-size:.93em}
.rc-bonuses summary::after{content:"＋";margin-left:auto}
.rc-bonuses[open] summary::after{content:"－"}
.relic-codex .rc-back{display:none}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
  .rc-card .rc-art{transition:transform .15s}
  .rc-card:hover .rc-art{transform:scale(1.06)}
}
@container codex (max-width:1150px){
  .rc-frame{font-size:15px;padding:.85em;gap:.7em}
  .rc-body{grid-template-columns:minmax(0,1fr) minmax(318px,36%);gap:.68em}
  .rc-head{padding:0 0 .55em}
  .rc-list{gap:.55em;grid-template-columns:repeat(auto-fill,minmax(7em,1fr))}
  .rc-detail{padding:.8em}
  .relic-codex .rc-tabs button{padding:.4em .5em}
}
@container codex (max-width:800px){
  .rc-frame{font-size:14px;padding:.65em;gap:.52em;border-radius:1em}
  .rc-body{grid-template-columns:minmax(0,1fr) 303px;gap:.5em}
  .rc-head{gap:.55em}
  .rc-head .rc-mark,.rc-filters>span{display:none}
  .rc-meter{margin-left:0}
  .rc-filters{gap:.4em}
  .rc-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.32em}
  .relic-codex .rc-tabs button{font-size:.96em;padding:.3em .1em}
  .rc-browser{gap:.5em}
  .rc-detail{padding:.65em}
  .rc-group{padding:.55em}
  .rc-list{grid-template-columns:repeat(auto-fill,minmax(6.3em,1fr));gap:.48em}
  .rc-card .rc-art{width:4.1em}
}
@container codex (max-width:640px){
  .rc-body{display:flex}
  .rc-frame .rc-detail,.rc-frame[data-inspect=true] .rc-browser{display:none}
  .rc-frame[data-inspect=true] .rc-detail{display:flex;width:100%}
  .rc-browser{width:100%}
  .relic-codex .rc-back{display:inline-flex;align-self:flex-start}
  .rc-head h2{font-size:1.3em}
  .rc-head .rc-mark{display:block;width:1.46em;height:1.46em}
  .rc-head{display:grid;grid-template-columns:auto 1fr auto;gap:.4em .55em}
  .rc-meter{grid-column:1/3;grid-row:2}
  .rc-switch{grid-column:3;grid-row:2}
  .rc-wallet{grid-column:3;grid-row:1;font-size:.9em;gap:.15em .5em}
  .rc-switch button svg{display:none}
  .relic-codex .rc-switch button{padding:.32em .6em;min-height:36px}
  .rc-filters input{font-size:16px}
  .rc-guards,.rc-members{gap:.38em}
  .rc-team,.rc-group{gap:.52em}
  .rc-set .rc-members{max-width:340px}
}
@container codex (max-width:360px){
  .rc-frame{padding:.52em}
  .rc-head .rc-mark,.rc-switch button svg{display:none}
  .rc-head h2{grid-column:1/3}
  .rc-head{column-gap:.22em}
  .rc-filters :is(label,select){padding:0 .35em}
  .rc-filters label svg{display:none}
  .rc-meter,.relic-codex .rc-switch button{font-size:.86em}
  .rc-guards,.rc-members{gap:.2em}
}
@media(max-height:500px){
  .rc-frame{gap:.35em;padding:.45em}
  .rc-head{padding-bottom:.25em}
  .rc-meter progress{display:none}
  .rc-browser{gap:.35em;overflow:auto}
  .rc-list{min-height:9em}
  .rc-detail{gap:.5em}
}
`
