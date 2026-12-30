import { advancementCost, MAX_ADVANCEMENT, partNames, PASSIVE_RANK, specialties } from './advancement'
import { guards } from './content'
import { talentCosts, upgradeCost, type Profile } from './profile'

export const trainingSteps = 2 + PASSIVE_RANK

// Follow an active, sustained attacker. An investment on the bench should
// never send a new player to upgrade a guard they have already replaced.
export function trainingGoal(p: Profile) {
  const { team, levels, talents, advancementRanks: ranks } = p
  const damageDealers = team.filter(id => guards[id].atk > 0)
  const sustained = damageDealers.filter(id => !['wall', 'mine'].includes(guards[id].role))
  // A two-slot team can pair a bell with just a wall or mine.
  const attackers = sustained.length ? sustained : damageDealers
  const score = (id: number) => levels[id] + ranks[id] * 2 + Number(!!talents[id])
  const lead = attackers.reduce((a, b) => score(b) > score(a) ? b : a, attackers[0] ?? team[0])
  const trained = (id: number) => levels[id] >= 2 && talents[id] && ranks[id] >= PASSIVE_RANK
  const beginner = !attackers.some(trained)
  // Graduate to the rest of the squad. Keep the home screen clear after
  // the first passive and stop recommending purchases at the caps.
  const id = beginner ? lead :
    team.find(i => levels[i] < 2 || !talents[i]) ??
    team.find(i => ranks[i] < PASSIVE_RANK) ??
    team.find(i => levels[i] < 10) ??
    team.find(i => ranks[i] < MAX_ADVANCEMENT)
  if (id === undefined) return
  const name = guards[id].name, level = levels[id], rank = ranks[id]
  const upgrade = level < 2 || (rank >= PASSIVE_RANK && level < 10 && !!talents[id])
  const step = upgrade ? 1 : !talents[id] ? 2 : 3 + rank
  const label = beginner ? `新手养成 ${step}/${trainingSteps}` : '队伍养成'
  const base = { id, beginner, label }
  if (!upgrade && !talents[id]) {
    const talent = guards[id].atk && guards[id].role !== 'wall' ? '锐意' : '坚毅'
    const missing = talentCosts.unlock - p.gems
    const price = missing > 0 ? `还缺 ${missing} 晶石` : `解锁需 ${talentCosts.unlock} 晶石`
    return { ...base, tab: 1, title: `${name}选择天赋`, detail: `推荐「${talent}」· ${price}` }
  }
  const cost = upgrade ? null : advancementCost(id, rank)
  const coins = cost?.coins ?? upgradeCost(level)
  const shortages: string[] = []
  if (coins > p.coins) shortages.push(`${coins - p.coins} 金币`)
  if (cost) {
    if (cost.gems > p.gems) shortages.push(`${cost.gems - p.gems} 晶石`)
    if (cost.prismStones > p.prismStones) shortages.push(`${cost.prismStones - p.prismStones} 彩石`)
    if (cost.parts > p.parts[cost.part]) shortages.push(`${cost.parts - p.parts[cost.part]} ${partNames[cost.part]}`)
  }
  const title = upgrade ? `${name}升至 ${level + 1} 级` : `${name}进阶至 ${rank + 1} 阶`
  const ready = upgrade ? `${coins} 金币 · ${level === 1 ? '可选择天赋' : '提高基础属性'}` :
    rank + 1 === PASSIVE_RANK ? `材料齐备 · 解锁「${specialties[id].name}」` : '材料齐备 · 提高基础属性'
  return { ...base, tab: upgrade ? 0 : 3, title, detail: shortages.length ? '还缺 ' + shortages.join('、') : ready }
}
