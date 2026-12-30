import type { BossSkill } from './bosses'

// Keep literal part IDs for the renderer and targeting. Locations use the
// same 160px canvas as world bosses. Timings are seconds before rush scaling.
export function skill<Id extends string>(
  id: Id, partName: string, x: number, y: number, radius: number, hp: number,
  name: string, hint: string, pattern: BossSkill<string>['pattern'],
  windup: number, recovery: number, damage: number, effect: BossSkill<string>['effect'],
): BossSkill<Id> {
  return { part: { id, name: partName, x, y, radius, hp }, name, hint, pattern, windup, recovery, damage, effect }
}
