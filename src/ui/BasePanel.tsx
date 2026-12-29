import { createElement as h, Fragment, useId, useRef, useState, type CSSProperties } from 'react'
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
export interface BasePanelProps {
  state: BaseState
  /** Commit the new levels and both balances together. */
  onUpgrade: (next: BaseState, id: BuildingId) => void
  onOpenRelics?: () => void
}
const colors: Record<BuildingId, [string, string, string]> = {
  hall: ['#75edb2', '#1e806c', '#437897'],
  training: ['#ffb36d', '#bf503c', '#b06060'],
  lab: ['#72e9fb', '#3788ad', '#355892'],
  workshop: ['#ffbd61', '#b95333', '#834362'],
  warehouse: ['#f8d667', '#ac762a', '#467f82'],
  museum: ['#c1b2ff', '#7065af', '#584377'],
  expedition: ['#77d8ff', '#34789e', '#31799e'],
  garden: ['#ffadcc', '#bb557c', '#796499'],
}
// The same miniature is used on the site and the inspection card. Architectural
// silhouettes stay distinct even when a site is still awaiting construction.
function BuildingArt({ id, level }: { id: BuildingId; level: number }) {
  const uid = useId()
  const [lit, roof, sky] = colors[id]
  const wood = '#9d6250',
    gold = '#ffdb83',
    stone = '#ffe7af',
    ink = '#243f46'
  const window = level ? '#fff3a0' : '#61808a'
  const tree = (x: number, y: number, scale: number) =>
    h(
      'g',
      { transform: `translate(${x} ${y}) scale(${scale})`, stroke: ink, strokeWidth: '2' },
      h('path', { d: 'M-3 0v-30h6V0', fill: wood }),
      h('path', { d: 'M0-71l-14 25 5-1-12 21 7-2-12 17Q0-3 26-11L14-28l7 2L9-47l5 1Z', fill: '#287666' }),
      h('path', { d: 'M0-70l-14 24 13-6-9 17 12-6 7 5-5-19 7 4Z', fill: '#6bc88b', stroke: 'none' }),
    )
  const tower = (x: number, y: number, scale: number) =>
    h(
      'g',
      { transform: `translate(${x} ${y}) scale(${scale})` },
      h('path', { d: 'M-15 0v-52h30V0Z', fill: stone }),
      h('path', { d: 'M-15-2v-46h7v46', fill: '#d8a26e', stroke: 'none' }),
      h('path', { d: 'M-22-48Q-8-57 0-87Q8-57 22-48Q0-40-22-48Z', fill: roof }),
      h('path', { d: 'M-18-50Q-5-61 0-84L-4-54Z', fill: lit, stroke: 'none' }),
      h('path', { d: 'M-21-48Q0-42 21-48', fill: 'none', stroke: gold, strokeWidth: '3' }),
      h('circle', { cy: '-85', r: '4', fill: gold }),
      h('path', { d: 'M-5-23v-8q5-10 10 0v8Z', fill: window }),
    )
  const flag = h(
    'g',
    null,
    h('path', { d: 'M0 0v-32', stroke: gold, strokeWidth: '3' }),
    h('path', { d: 'M1-32q13-7 28 1L18-24l9 6q-10-3-26 1Z', fill: roof }),
    h('path', { d: 'M6-25l4-4 4 4-4 4Z', fill: gold, stroke: 'none' }),
  )
  const hall = h(
    'g',
    null,
    tower(-41, -3, 0.8),
    tower(41, -3, 0.8),
    h('path', { d: 'M-31 0v-51h62V0Z', fill: stone }),
    h('path', { d: 'M-32-34h64v7h-64z', fill: wood }),
    h('path', { d: 'M-42-51Q-11-58 0-94Q11-58 42-51L0-37Z', fill: roof }),
    h('path', { d: 'M-34-52Q-12-60 0-92L-10-49Z', fill: lit, stroke: 'none' }),
    h('path', { d: 'M-42-51L0-37 42-51', fill: 'none', stroke: gold, strokeWidth: '4' }),
    h('path', { d: 'M-12 0v-16Q0-34 12-16V0Z', fill: wood }),
    h('path', { d: 'M0-21V0', stroke: ink }),
    h('path', { d: 'M0-64l9 11-9 12-9-12Z', fill: gold }),
    h('g', { transform: 'translate(0 -92) scale(.7)' }, flag),
  )
  const sites: Record<BuildingId, React.ReactNode> = {
    hall,
    training: h(
      'g',
      null,
      h('g', { transform: 'translate(-12 -74)' }, flag),
      h('path', { d: 'M-61-4l6-40 43-36 46 37 4 39Z', fill: '#ffe09b' }),
      h('path', { d: 'M-61-42l49-38 51 38-14 8-11-7-13 7-13-7-13 7-11-7-11 7Z', fill: roof }),
      h('path', { d: 'M-38-43l26-36 26 36-14 7-12-41-13 41Z', fill: lit, stroke: 'none' }),
      h('path', { d: 'M-12-40L-33-4H8Z', fill: '#5b3b37' }),
      h('path', { d: 'M32-5l11-47 12 47', stroke: wood, strokeWidth: '7' }),
      h('circle', { cx: '42', cy: '-42', r: '25', fill: '#f8dca2' }),
      h('circle', { cx: '42', cy: '-42', r: '17', fill: 'none', stroke: roof, strokeWidth: '7' }),
      h('circle', { cx: '42', cy: '-42', r: '6', fill: roof }),
      h('path', { d: 'M42-42l28-25', strokeWidth: '3' }),
      h('path', { d: 'M62-61l1-10 10-6-1 11 8 1-11 6Z', fill: gold }),
    ),
    lab: h(
      'g',
      null,
      tower(-42, -2, 0.74),
      tower(42, -2, 0.74),
      h('path', { d: 'M-39-1v-30h78V-1Z', fill: '#abcfcd' }),
      h('path', { d: 'M-45-33h90l-6 9h-78Z', fill: roof }),
      h('circle', { cy: '-61', r: '32', fill: `url(#${uid}-glow)` }),
      h('ellipse', {
        cy: '-61',
        rx: '53',
        ry: '14',
        transform: 'rotate(-23 0 -61)',
        fill: 'none',
        stroke: gold,
        strokeWidth: '3',
      }),
      h('path', { d: 'M0-86l14 22L0-40l-14-24Z', fill: lit }),
      h('path', { d: 'M0-86v44l-14-22Z', fill: '#e6ffff', stroke: 'none' }),
      [-22, 0, 22].map(x =>
        h('rect', { key: x, x: x - 5, y: '-18', width: '10', height: '12', rx: '4', fill: window }),
      ),
    ),
    workshop: h(
      'g',
      null,
      h('path', { d: 'M-47-1v-42l39-26 54 30v38Z', fill: '#d58b58' }),
      h('path', { d: 'M12-42v-47h22v53M8-83v-11h30v11Z', fill: '#764a46' }),
      h('path', { d: 'M-62-39l51-36 70 36-8 10-61-29-44 29Z', fill: roof }),
      h('path', { d: 'M-33-1v-13c0-29 43-29 43 0v13Z', fill: ink, stroke: '#ffca74', strokeWidth: '5' }),
      h('path', { d: 'M-24-3q-9-8 3-19l4 8 9-19Q9-9-5-3Z', fill: '#ff933c' }),
      h('path', { d: 'M-17-4l7-14 4 14Z', fill: '#fff8a7', stroke: 'none' }),
      h('path', { d: 'M13-20h49q-3 11-19 11l6 9H23l7-10q-14-1-17-10Z', fill: '#739192' }),
      h('path', { d: 'M22-28L49-55', strokeWidth: '7', stroke: wood }),
      h('path', { d: 'M33-58l10-12 24 23-12 11Z', fill: '#b1d4d5' }),
    ),
    warehouse: h(
      'g',
      null,
      h('path', { d: 'M-52-4l10-60H0l7 60Z', fill: stone }),
      h('path', { d: 'M-53-60l30-30L8-60Z', fill: roof }),
      h('path', { d: 'M-1-2v-37l29-19 27 19v37Z', fill: '#d59559' }),
      h('path', { d: 'M-11-37l38-28 38 28-8 5-30-18L-4-31Z', fill: roof }),
      h('path', { d: 'M10-2v-28h32v28ZM10-2l32-28M10-30L42-2', fill: wood, stroke: stone }),
      h(
        'g',
        { transform: 'translate(-23 -57) rotate(27)' },
        [0, 90, 180, 270].map(angle =>
          h('path', { key: angle, transform: `rotate(${angle})`, d: 'M0 0v-45h-13l5 35Z', fill: '#fff1ba' }),
        ),
        h('circle', { r: '7', fill: gold }),
      ),
    ),
    museum: h(
      'g',
      null,
      h('path', { d: 'M-48-5v-48h96v48Z', fill: '#70749a' }),
      h('path', { d: 'M-57-9H57l6 9H-63Z', fill: stone }),
      [-42, -25, 25, 42].map(x =>
        h('path', { key: x, transform: `translate(${x} 0)`, d: 'M-5-10v-37h10v37Z', fill: stone }),
      ),
      h('path', { d: 'M-62-48v-7L0-93l62 38v7Z', fill: roof }),
      h('path', { d: 'M-43-57L0-82l43 25Z', fill: lit }),
      h('path', { d: 'M0-69q-9-7-18-3v15q10-3 18 3 8-6 18-3v-15q-9-4-18 3Z', fill: '#fff1b4' }),
      h('path', { d: 'M-11-10v-18q11-18 22 0v18Z', fill: window }),
    ),
    expedition: h(
      'g',
      null,
      h('path', { d: 'M-59-4v-11H63v11ZM-42-2v-22M43-2v-22', fill: wood, strokeWidth: '5' }),
      h('path', { d: 'M-32-66l17 38M32-66L15-28', stroke: gold, strokeWidth: '3' }),
      h('path', { d: 'M-48-71l-20-14v33l21-10', fill: roof }),
      h('ellipse', { cy: '-71', rx: '53', ry: '31', fill: stone }),
      h('ellipse', { cy: '-71', rx: '53', ry: '21', fill: roof }),
      h('path', { d: 'M-52-71Q0-84 52-71Q0-61-52-71Z', fill: lit }),
      h('path', { d: 'M-18-100q-10 29 0 58M18-100q10 29 0 58', stroke: gold, fill: 'none', strokeWidth: '4' }),
      h('path', { d: 'M-31-35h64l-15 15h-36Z', fill: wood }),
      h('circle', { cy: '-71', r: '10', fill: gold }),
      h('path', { d: 'M0-80l4 9-4 9-4-9Z', fill: roof, stroke: 'none' }),
    ),
    garden: h(
      'g',
      null,
      h('path', {
        d: 'M-50-3V-43Q0-126 50-43V-3M-40-3V-43Q0-106 40-43V-3',
        fill: 'none',
        stroke: wood,
        strokeWidth: '6',
      }),
      h('path', { d: 'M-32-35Q0-6 32-35Q25-14 8-14l9 10h-34l9-10q-17 0-24-21Z', fill: '#aed8c8' }),
      h('ellipse', { cy: '-35', rx: '32', ry: '6', fill: '#76ecff' }),
      h('path', {
        d: 'M-20-36Q-18-68 0-35Q18-68 20-36M0-36v-24',
        fill: 'none',
        stroke: '#bcfbff',
        strokeWidth: '3',
      }),
      [-1, 1].map(side =>
        h(
          'g',
          { key: side, transform: `scale(${side} 1)` },
          [
            [0, -82],
            [17, -74],
            [30, -69],
            [44, -56],
            [49, -35],
            [55, -16],
          ].map(([x, y]) =>
            h(
              'g',
              { key: x, transform: `translate(${x} ${y})` },
              h('circle', { r: '13', fill: '#477c53' }),
              h('circle', { r: '9', cy: '-5', fill: x % 2 ? lit : '#f283aa' }),
              h('circle', { r: '3', cy: '-5', fill: gold, stroke: 'none' }),
            ),
          ),
        ),
      ),
    ),
  }
  return h(
    'svg',
    { className: 'sb-art', viewBox: '0 0 240 156', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMax slice' },
    h(
      'defs',
      null,
      h(
        'linearGradient',
        { id: uid + '-sky', x2: '0', y2: '1' },
        h('stop', { stopColor: sky }),
        h('stop', { offset: '.7', stopColor: lit }),
        h('stop', { offset: '1', stopColor: '#f9e69c' }),
      ),
      h(
        'radialGradient',
        { id: uid + '-glow' },
        h('stop', { stopColor: '#fffbd3' }),
        h('stop', { offset: '1', stopColor: roof }),
      ),
    ),
    h('path', { fill: `url(#${uid}-sky)`, d: 'M0 0h240v156H0z' }),
    h('circle', { cx: '183', cy: '42', r: '26', fill: '#fff5c647' }),
    h('circle', { cx: '183', cy: '42', r: '19', fill: '#fff5c6a1' }),
    h('path', { d: 'M0 77L33 43l16 23 17-11 64 49 63-49 19 12 28-21v100H0Z', fill: '#275865', opacity: '.42' }),
    h('path', { d: 'M0 78q44-7 83 37 80 7 157-38v79H0Z', fill: '#286265' }),
    tree(24, 131, 1.12),
    tree(202, 119, 0.78),
    tree(227, 131, 1.25),
    h('ellipse', { cx: '120', cy: '153', rx: '165', ry: '38', fill: '#639552' }),
    h('ellipse', { cx: '120', cy: '135', rx: '91', ry: '15', fill: '#324e45' }),
    h('ellipse', { cx: '120', cy: '130', rx: '91', ry: '13', fill: '#b2ce6f' }),
    h('ellipse', { cx: '120', cy: '132', rx: '74', ry: '8', fill: '#607946' }),
    h(
      'g',
      { transform: 'translate(120 130)', stroke: ink, strokeWidth: '2.5', strokeLinejoin: 'round' },
      sites[id],
    ),
    h('path', { d: 'M108 132h24l27 24H81Z', fill: '#e2c282' }),
    h('path', { d: 'M99 142h43m-51 9h56', stroke: '#af905e', strokeWidth: '2' }),
    tree(3, 173, 1.15),
    tree(247, 179, 1.45),
    [35, 55, 68, 175, 194, 207].map((x, i) =>
      h('circle', { key: x, cx: x, cy: 139 + (i % 3) * 4, r: '3', fill: i % 2 ? lit : '#ffdb73' }),
    ),
    Array.from({ length: level }, (_, i) =>
      h('path', {
        key: i,
        transform: `translate(${[76, 162, 49, 206, 109][i]} ${[39, 21, 76, 45, 15][i]})`,
        d: 'M0-6l2 4 4 2-4 2-2 5-2-5-4-2 4-2Z',
        fill: '#fff9c2',
      }),
    ),
  )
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
export function BasePanel({ state, onUpgrade, onOpenRelics }: BasePanelProps) {
  const [selection, select] = useState<BuildingId>('hall')
  const [inspect, setInspect] = useState(false)
  const [summary, setSummary] = useState(false)
  const detail = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const current = baseBuildings.find(item => item.id === selection)!
  const info = previewUpgrade(state, selection)
  const { level, cost, missing } = info
  const total = baseBuildings.reduce((sum, { id }) => sum + state.levels[id], 0)
  const perks = describeBonuses(calculateBaseBonuses(state.levels))
  function open(id: BuildingId, totals = false) {
    select(id)
    setSummary(totals)
    setInspect(true)
    detail.current?.scrollTo(0, 0)
    requestAnimationFrame(() => {
      if (detail.current?.querySelector<HTMLElement>('.sb-back')?.offsetWidth) detail.current.focus()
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
      'aria-label': '星芽基地',
      onKeyDown: event => {
        if (event.key === 'Escape' && (summary || (inspect && !grid.current?.offsetWidth))) {
          event.stopPropagation()
          goBack()
        }
      },
    },
    h('style', null, styles),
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
                'aria-pressed': selection === id && !summary,
                style: { '--tint': colors[id][0] } as CSSProperties,
                onClick: () => open(id),
              },
              h('span', { className: 'sb-picture' }, h(BuildingArt, { id: id, level: site.level })),
              h('span', { className: 'sb-level' }, site.level ? 'Lv. ' + site.level : '待建'),
              site.canUpgrade &&
                h(
                  'span',
                  { className: 'sb-ready', 'aria-label': site.level ? '可升级' : '可建造' },
                  site.level ? h(ArrowUp, null) : h(Hammer, null),
                ),
              h('b', null, name),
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
            style: { '--tint': colors[selection][0] } as CSSProperties,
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
                h('div', { className: 'sb-hero' }, h(BuildingArt, { id: selection, level: level })),
                h(
                  'div',
                  { className: 'sb-title' },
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
// Scoped to the panel's available space so this also works in a hub page or modal.
const styles = `
.star-base{height:100%;min-height:0;container:starbase / inline-size;color:#fff4d8;font:650 18px/1.45 "Noto Sans CJK SC","Microsoft Yahei",sans-serif;--pale:#bcdace;--honey:#ffe29a;--line:#9edbb13d}
.star-base *{box-sizing:border-box}
.star-base button{font:inherit;color:inherit;display:inline-flex;cursor:pointer;align-items:center;justify-content:center;gap:.45em;white-space:normal;line-height:1.3;touch-action:manipulation}
.star-base button:disabled{cursor:default;filter:none}
.star-base button:focus-visible{outline:3px solid #fff792;outline-offset:-4px}
.star-base :is(h2,h3,p){margin:0;font-size:inherit}
.star-base :is(h2,h3){font-size:1.46em;line-height:1.25;color:#ffebb0}
.star-base svg{flex:none}
.sb-frame{height:100%;display:flex;flex-direction:column;gap:1em;padding:1em;border:2px solid #dbbb79;border-radius:1.55em;background:radial-gradient(ellipse at 28% 0%,#24604f 0%,transparent 68%),linear-gradient(144deg,#103e36,#0a2829);box-shadow:inset 0 0 0 5px #092b29,0 10px 30px #041c2080;overflow:auto;scrollbar-width:thin}
.sb-head,.sb-title,.sb-line,.sb-wallet,.sb-wallet>span,.sb-benefits>div,.sb-perks>div{display:flex;align-items:center;gap:.65em}
.sb-head{padding:0 .4em .85em;border-bottom:1px solid var(--line);flex-wrap:wrap}
.sb-head .sb-mark{width:2em;height:2em;color:#c1f3a1}
.sb-head>.sb-wallet{margin-left:auto}
.sb-total,.sb-line,.sb-sub,.sb-title>b,.sb-wallet{color:var(--pale);font-size:.94em}
.sb-total{padding-left:.85em;border-left:1px solid var(--line)}
.sb-total b{color:#f5e7be;font-variant-numeric:tabular-nums}
.sb-wallet{gap:.9em;color:#ffe393;font-variant-numeric:tabular-nums}
.sb-wallet>span{gap:.22em}.sb-wallet>span+span{color:#a8e9ff}
.sb-wallet svg{width:1.16em;height:1.16em}
.sb-wallet .sb-unit{font-size:.88em}
.star-base .sb-soft{font-size:.94em;min-height:max(38px,2.4em);padding:.4em .9em;border-radius:1.5em;border:1px solid #93ddbc66;background:#10362f;color:#c9f5da}
.sb-soft[aria-pressed=true]{border-color:var(--honey);color:var(--honey)}
.sb-body{display:grid;grid-template-columns:minmax(0,2.25fr) minmax(340px,1fr);min-height:0;flex:1;gap:1em}
.sb-sites,.sb-detail{min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#89ad88 #0c332c;overscroll-behavior:contain}
.sb-sites{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(13.4em,1fr));gap:.82em;padding:4px}
.star-base .sb-site{flex-direction:column;position:relative;overflow:hidden;gap:0;padding:0 0 .9em;border-radius:1em;border:2px solid #8db89d80;background:linear-gradient(157deg,#215643,#103731);box-shadow:0 4px #061f1b;transition:border-color .16s,background .16s}
.star-base .sb-site[aria-pressed=true]{border-color:#ffe794;background:linear-gradient(#337653,#1c5142);box-shadow:0 0 0 3px #cda95e66,0 4px #061f1b}
.sb-picture,.sb-hero{position:relative;display:block;width:100%;overflow:hidden}
.sb-picture{flex:1;min-height:0;margin-bottom:.65em;border-bottom:2px solid var(--tint);background:var(--tint)}
.sb-art{height:100%;width:100%;display:block}
.sb-picture .sb-art{position:absolute;inset:0;transition:transform .25s}
.sb-site b{font-size:1.2em;text-shadow:0 2px 2px #102520}
.sb-sub{font-weight:500;font-size:.9em;margin-top:.24em}
.sb-ready,.sb-level{position:absolute;top:.6em;display:grid;place-items:center;border-radius:1em;color:var(--honey);background:#092d2df0;border:1px solid #fff1be7a;box-shadow:0 2px 5px #17393840}
.sb-level{left:.68em;font-size:.86em;padding:.22em .62em}
.sb-ready{right:.58em;color:#153b2a;background:#c9ff93;width:1.7em;height:1.7em}
.sb-ready svg{width:1.1em;height:1.1em}
.sb-pips{display:flex;gap:4px;margin-top:.6em}
.sb-pips i{height:5px;width:1.15em;border-radius:2px;background:#051f1c}
.sb-pips i[data-lit=true]{background:var(--tint);box-shadow:0 0 6px color-mix(in srgb,var(--tint),transparent 65%)}
.sb-detail{display:flex;flex-direction:column;padding:1em;gap:.8em;outline:none;border:1px solid #c4d59859;background:linear-gradient(150deg,#1b4d42,#0b302d);border-radius:1em}
.sb-detail>*{flex-shrink:0}
.sb-hero{height:10em;min-height:6em;flex-shrink:2;border-radius:.7em;background:linear-gradient(110deg,#132e31,var(--tint),#132e31)}
.sb-hero .sb-art{position:absolute;inset:0;margin:auto;width:100%;max-width:16em;mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent)}
.sb-title,.sb-line,.sb-benefits>div{justify-content:space-between}
.sb-title>b{color:var(--tint)}
.star-base .sb-detail p{color:#dceee1;font-size:.98em;line-height:1.65}
.sb-benefits,.sb-perks{border-radius:.8em;padding:.55em .8em;background:#082b29b8;border:1px solid var(--line)}
.sb-benefits>div,.sb-perks>div{min-height:2.05em;font-size:.97em}
.sb-benefits>div:first-child{font-size:.85em;color:var(--pale);border-bottom:1px solid var(--line);padding-bottom:.25em;margin-bottom:.3em}
.sb-benefits span{margin-right:auto}.sb-benefits svg,.sb-perks svg{color:#93dcae}
.sb-benefits strong{color:#beff99}
.sb-actions{display:grid;gap:.66em;margin-top:auto}
.sb-line{flex-wrap:wrap}
.sb-short{font-size:.92em;color:#ffbd9d}
.star-base .sb-action{min-height:max(44px,2.8em);font-size:1.1em;background:linear-gradient(#ffe7a2,#f6be60);border:2px solid #ffe8a8;border-radius:.72em;color:#473016;box-shadow:inset 0 -3px #ad732c61,0 3px #082522;letter-spacing:.02em}
.star-base .sb-action:disabled{background:#34564e;color:#d1e9d7;border-color:#648479;box-shadow:none}
.star-base .sb-back{display:none}
@media(hover:hover) and (prefers-reduced-motion:no-preference){.sb-site:hover .sb-art{transform:scale(1.05)}}
@container starbase (max-width:1150px){
  .sb-frame{font-size:15px;gap:.7em;padding:.8em}
  .sb-body{grid-template-columns:minmax(0,1.8fr) minmax(295px,1fr);gap:.75em}
  .sb-sites{gap:.6em;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));grid-template-rows:none;grid-auto-rows:minmax(14.5em,1fr)}
  .sb-head{padding:0 0 .55em}
}
@container starbase (max-width:850px){
  .sb-frame{font-size:14px;border-radius:1em;padding:.65em}
  .sb-sites{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sb-body{grid-template-columns:minmax(0,1.1fr) minmax(261px,1fr);gap:.45em}
  .sb-head .sb-mark,.sb-total{display:none}
  .sb-detail{padding:.8em}
  .sb-site b{font-size:1.12em}
}
@container starbase (max-width:555px){
  .sb-body{display:flex}
  .sb-frame .sb-detail,.sb-frame[data-inspect=true] .sb-sites{display:none}
  .sb-frame[data-inspect=true] .sb-detail{display:flex;width:100%}
  .sb-sites{width:100%;grid-auto-rows:minmax(13em,1fr)}
  .star-base .sb-back{display:inline-flex;align-self:start}
  .sb-head{gap:.5em}
  .sb-head h2{font-size:1.26em}
  .sb-head .sb-unit{display:none}
  .sb-head .sb-soft{font-size:13px;padding:.3em .6em}
  .sb-head .sb-soft svg{display:none}
  .sb-head .sb-wallet{gap:.5em}
  .sb-hero{height:12em}
}
`
