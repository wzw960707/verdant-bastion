import {fullSquad} from './battleActions'
import {expect,test} from 'vitest'
import {Battle,STEP} from '../src/game/battle'
import {guards} from '../src/game/content'
import {campaign} from '../src/game/levels'
import {fresh,stats} from '../src/game/profile'

function opening(kills:number){
 const p=fullSquad()
 p.kills=kills
 const b=new Battle(campaign[0],p)
 expect(b.deploy(0,3,0)).toBe('')
 return b
}

for(const [kills,id] of [[218,'volley'],[14,'pollen'],[71,'rebate']] as const){
 test(id+' descriptions agree with the real hand and action, and reset on restart',()=>{
  const b=opening(kills)
  b.start()
  b.advance(90)
  expect(b.drafting).toBe(true)
  const baseline=(run:Battle)=>{
   expect(run.skillText(0)).toContain('连射两箭')
   expect(run.skillText(1)).toContain('产露 24')
   expect(run.combatRefund).toBe(60)
  }
  const choice=b.build.choices.find(c=>c.id===id)!
  expect(choice).toBeDefined()
  baseline(b)
  expect(b.chooseBoon(choice)).toBe(true)
  const bow=b.at(3,0)!,bell=b.at(0,1)!
  if(id==='volley'){
   bow.timer=0;bow.casts=2
   const target=b.spawn(0,0,7)
   b.advance(STEP)
   expect(b.shots.filter(s=>s.from===bow&&s.to===target)).toHaveLength(3)
   expect(b.skillText(0)).toContain('连射三箭')
  }else if(id==='pollen'){
   bell.timer=0
   const before=b.energy
   b.advance(STEP)
   expect(b.energy-before-b.rate*STEP).toBeCloseTo(36)
   expect(b.skillText(1)).toContain('产露 36')
  }else{
   expect(b.combatRefund).toBe(85)
   const before=b.energy
   expect(b.recycle(3,0)).toBe('')
   expect(b.energy-before).toBe(63)
  }
  baseline(new Battle(b.level,b.profile))
 })
}

test('describes base intervals from equipment and talent and updates other skill amounts in place',()=>{
 const p=fresh()
 p.equipment[1]=1;p.talents[1]=1
 const b=new Battle(campaign[0],p)
 expect(b.skillText(1)).toContain('基础间隔 '+stats(p,1).cd.toFixed(2)+' 秒')
 const s=b.build.stacks
 s.bell=s.pollen=s.remedy=s.siphon=s.jump=s.wall=1
 expect(b.skillText(2)).toContain('85%')
 expect(b.skillText(1)).toContain('产露 36、邻格基础治疗 36')
 expect(b.skillText(5)).toContain('命中 4 名')
 expect(b.skillText(6)).toContain('基础回复 97')
 expect(b.skillText(11)).toContain('基础吸血 28')
 expect(guards[1].desc).toContain('产露 24')
})
