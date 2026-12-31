import type {Battle,Enemy,Unit} from './battle'
import {BOARD_ROWS,clamp,guards,isBoardCell,monsterFor,type EventDefinition,type EventMechanic} from './content'
import {endlessBossInterval} from './levels'

export const festivalArmorPerWave=2
export const festivalEndlessRules=`每 ${endlessBossInterval} 波迎战活动首领。敌人生命和攻击逐波提升，每波增加 ${festivalArmorPerWave} 点护甲，穿透伤害无视护甲。暂停可撤离，按击退数结算。`
const attackPenalty=75,dewPenalty=75,homeBonus=20
export const festivalPenalty=`非节日守卫攻击 -${attackPenalty}%、产露 -${dewPenalty}%`
export const festivalHome=`主场攻击 +${homeBonus}%`
export function festivalTip(event:EventDefinition){
 return `推荐节日专属守卫${guards[event.guard].name}（${festivalHome}），务必配合节日机制「${eventActions[event.mechanic].name}」。${festivalPenalty}`
}
export function festivalAdvice(event:EventDefinition){
 return `${festivalTip(event)}。其他节日守卫免节日惩罚。攻击倍率与元素契合度相乘。`
}

export type Cell={col:number;row:number}
type Plot=Cell & {age:number;available:boolean;threatened:boolean}
export const eventActions:Record<EventMechanic,{name:string;aim:string;cooldown:number}>={
 lantern:{name:'点爆竹',aim:'点一格引爆同排三列，破盾驱退年兽，暖光治疗友军',cooldown:10},
 river:{name:'放龙舟',aim:'点一行净化、加速飞弹，迎潮锁线并击鼓加速',cooldown:11},
 moonphase:{name:'引月',aim:'点一行增伤并破除月蚀，满月额外产露',cooldown:12},
 disguise:{name:'披糖衣',aim:'点守卫亮灯 8 秒，照出幽灵，挡下本波一次攻击并反击',cooldown:8},
 ice:{name:'滑行',aim:'点守卫滑行套盾，冻结同线远敌，追击碎冰',cooldown:9},
 waterpark:{name:'射水',aim:'点有敌人的泳道定锚，折射打湿敌人，浪涌额外推退',cooldown:9},
 starpath:{name:'连星',aim:'点亮三条不同战线，沿节点和连线落雷，刷新星雨',cooldown:14},
 harvest:{name:'收割',aim:'点麦穗收割，敌人逼近时抢收可定身并额外产露',cooldown:3}
}
export const lanternCenter=(col:number)=>clamp(col,1,7)
export const harvestYield=[12,26,48,100] as const
const rushBonus=20
const challenges:Record<EventMechanic,{goal:string;waves:number}>={
 lantern:{goal:'一串爆竹击中两名不同敌人',waves:2},
 river:{goal:'放龙舟净化中毒或揭露潜行',waves:2},
 moonphase:{goal:'满月时引月照亮一行',waves:1},
 disguise:{goal:'用主动糖衣挡下攻击并反击',waves:2},
 ice:{goal:'用滑行获得的护盾格挡攻击',waves:1},
 waterpark:{goal:'一发水枪命中三名敌人',waves:2},
 starpath:{goal:'星雨冷却时连星落雷命中敌人',waves:2},
 harvest:{goal:'收割一块蓄满三段的麦田',waves:1}
}
export function masteryGoal(kind:EventMechanic){
 const {goal,waves}=challenges[kind]
 return waves===1?goal:'同一局内有 '+waves+' 波达成「'+goal+'」'
}
const phases=['朔月','上弦','满月','月蚀']
const moonSeconds=12,tideSeconds=8,freezeSeconds=3
const remaining=(time:number,dt:number)=>time-dt>1e-9?time-dt:0
const inRow=(e:Enemy,row:number)=>e.hp>0&&e.y===row
const range=(e:Enemy,x:number,y:number)=>Math.hypot(e.x-x,e.y-y)

// Project the enemy onto the finite segment, in board cells (not screen pixels).
function crosses(e:Enemy,a:Cell,z:Cell){
 const dx=z.col-a.col,dy=z.row-a.row
 const x=e.x-a.col-.5,y=e.y-a.row
 const t=clamp((x*dx+y*dy)/(dx*dx+dy*dy),0,1)
 return Math.hypot(x-t*dx,y-t*dy)<=.45
}

/** One instance per event run. All timers use battle seconds, including at 3×. */
export class Festival {
 readonly kind:EventMechanic
 readonly action:typeof eventActions[EventMechanic]
 readonly plots:Plot[]=[]
 readonly nodes:Cell[]=[]
 // Preserve the completed route briefly for the board, independently of particles.
 private completed:Cell[]=[]
 get visibleNodes(){return this.cooldown>this.action.cooldown-1.2?this.completed:this.nodes}
 cooldown=0
 phase=0
 zone:Cell|null=null
 duration=0
 private zoneLength=0
 get zoneFraction(){return this.zone&&this.zoneLength?this.duration/this.zoneLength:0}
 private fuse=0
 private tide=tideSeconds
 private sprint=0
 private moonTime=moonSeconds
 private readonly frozen=new Map<Enemy,number>()
 private readonly soaked=new WeakSet<Enemy>()
 private detonated=0
 private readonly ignited=new Set<number>()
 private readonly protectedUnits=new WeakSet<Unit>()
 private readonly masteryWaves=new Set<number>()
 get masteryProgress(){return this.masteryWaves.size}
 get mastered(){return this.masteryProgress>=challenges[this.kind].waves}
 masteryHint(wave:number){
  if(this.mastered)return '技艺达成 · 通关领奖'
  const {goal,waves}=challenges[this.kind]
  if(waves===1)return '技艺 · '+goal
  const tip=this.masteryWaves.has(wave)?'本波已计入':goal
  return '技艺 '+this.masteryProgress+'/'+waves+' 波 · '+tip
 }
 private credit(b:Battle){
  // Moonlight and ripe wheat are available during the intermission itself.
  if(b.level.mode==='endless'||this.mastered||!b.active||(b.breakTime>0&&challenges[this.kind].waves>1))return
  this.masteryWaves.add(b.wave)
 }
 onBlock(b:Battle,u:Unit,cloak:boolean,attacker:Enemy){
  if(this.protectedUnits.has(u)&&this.kind===(cloak?'disguise':'ice')){
   this.credit(b)
   this.protectedUnits.delete(u)
   if(!cloak)this.freeze(b,attacker)
  }
 }
 // Apply the modifiers to guard stats and production only. Festival skills,
 // natural regeneration and kill rewards are separate sources of dew.
 attackFactor(id:number){
  if(id===this.event.guard)return 1+homeBonus/100
  return guards[id].event?1:1-attackPenalty/100
 }
 dewFactor(id:number){return guards[id].event?1:1-dewPenalty/100}
 guardHint(id:number){
  return id===this.event.guard?festivalHome:guards[id].event?'节日专属 · 免节日惩罚':festivalPenalty
 }
 constructor(readonly event:EventDefinition){
  this.kind=event.mechanic
  this.action=eventActions[this.kind]
  if(this.kind==='harvest'){
   for(const row of [0,2,4])this.plots.push({row,col:row===2?4:3,age:0,available:true,threatened:false})
  }
 }
 get fullMoon(){return this.kind==='moonphase'&&this.phase===2}
 get eclipse(){return this.kind==='moonphase'&&this.phase===3}
 get cycleFraction(){return this.kind==='moonphase'?this.moonTime/moonSeconds:this.tide/tideSeconds}
 get drumming(){return this.sprint>0}
 frozenFor(e:Enemy){return this.frozen.get(e)??0}
 isSoaked(e:Enemy){return this.soaked.has(e)}
 soak(e:Enemy){if(this.kind==='waterpark')this.soaked.add(e)}
 guardSpeed(row:number){
  if(this.kind==='moonphase'&&this.phase===1)return 1.25
  if(!this.lane(row))return 1
  if(this.drumming)return 1.6
  return this.kind==='waterpark'||this.kind==='ice'?1.35:1
 }
 get ripe(){return this.plots.some(p=>p.available&&p.age===3)}
 get status(){
  switch(this.kind){
   case 'lantern':return this.zone?'暖光治疗 '+Math.ceil(this.duration)+' 秒':'爆竹 · 三列连爆'
   case 'river':return this.drumming?'击鼓加速 '+Math.ceil(this.sprint)+' 秒':'逆潮换线 '+Math.ceil(this.tide)+' 秒'
   case 'moonphase':return '月相 · '+phases[this.phase]+' '+Math.ceil(this.moonTime)+' 秒'+['',' · 行动加快',' · 产露加速',' · 视野受限'][this.phase]
   case 'disguise':return this.zone?'南瓜灯 '+Math.ceil(this.duration)+' 秒':'幽灵潜行 · 糖衣点灯'
   case 'ice':return this.frozen.size?'冰封 '+this.frozen.size+' · 追击碎冰':'暖炉 · 滑行护盾'
   case 'waterpark':return '浪涌推退 '+Math.ceil(this.tide)+' 秒'
   case 'starpath':return '星轨 '+this.nodes.length+'/3'
   case 'harvest':return this.plots.some(p=>p.threatened)?'麦田告急 · 抢收 +'+rushBonus:'余穗 '+this.plots.filter(p=>p.available).length+'/3'
  }
 }
 lane(row:number){return this.zone?.row===row}
 harvestValue(p:Plot){return harvestYield[p.age]+(p.threatened?rushBonus:0)}
 targetError(b:Battle,col:number,row:number){
  switch(this.kind){
   case 'disguise':case 'ice':{
    const u=b.at(col,row)
    if(!u||u.tree)return '请选择己方守卫'
    if(this.kind==='disguise'&&u.cloaked)return '已有糖衣，请选择其他守卫'
    if(this.kind==='ice'&&u.shielded)return '已有护盾，请选择其他守卫'
    break
   }
   case 'waterpark':
    if(!b.enemies.some(e=>inRow(e,row)))return '请点有敌人的泳道'
    break
   case 'starpath':
    if(this.nodes.some(n=>n.row===row))return '请选择尚未点亮的战线'
    break
   case 'harvest':
    if(!this.plots.some(p=>p.col===col&&p.row===row&&p.available))return '请点亮起的麦穗'
  }
  return ''
 }
 private reveal(b:Battle,row:number){
  for(const e of b.enemies)if(inRow(e,row))e.hidden=false
 }
 private openZone(col:number,row:number,seconds=6){
  this.zone={col,row};this.zoneLength=this.duration=seconds
 }
 use(b:Battle,col:number,row:number){
  if(!b.active)return '开战后可发动活动技能'
  if(!isBoardCell(col,row))return '请在草甸内选择目标'
  if(this.cooldown>0)return '活动技能冷却中'
  const error=this.targetError(b,col,row)
  if(error)return error
  let gain=0
  this.cooldown=this.action.cooldown
  switch(this.kind){
   case 'lantern':
    this.openZone(lanternCenter(col),row)
    this.ignited.clear();this.fuse=0;this.detonated=0
    this.ignite(b)
    break
   case 'river':
    if(b.units.some(u=>u.hp>0&&u.y===row&&u.poison>0)||b.enemies.some(e=>inRow(e,row)&&e.hidden))this.credit(b)
    this.openZone(col,row)
    this.reveal(b,row)
    for(const u of b.units)if(u.y===row)u.poison=u.jam=0
    for(const e of b.enemies)if(inRow(e,row)){
     b.push(e,.55);e.slow=Math.max(e.slow,2)
    }
    gain=12
    break
   case 'moonphase':
    this.openZone(col,row)
    this.reveal(b,row)
    for(const e of b.enemies)if(inRow(e,row))e.root=Math.max(e.root,this.eclipse?2.5:1)
    if(this.fullMoon)this.credit(b)
    gain=this.fullMoon?65:18
    break
   case 'disguise':
    this.protectedUnits.add(b.at(col,row)!)
    b.at(col,row)!.cloaked=true
    this.openZone(col,row,8);this.reveal(b,row)
    break
   case 'ice':{
    const u=b.at(col,row)!
    b.slide(u,1)
    this.protectedUnits.add(u)
    u.shielded=true
    this.openZone(Math.floor(u.x),row)
    this.warm(b)
    for(const e of b.enemies)if(inRow(e,row)){
     // Keep melee attackers moving so they can trigger the shield's freeze.
     if(e.x-u.x>1)this.freeze(b,e)
     else e.slow=Math.max(e.slow,3)
    }
    break
   }
   case 'waterpark':{
    const hits:Enemy[]=[]
    let x=col+.5,y=row
    for(let i=0;i<3;i++){
     const next=b.enemies.filter(e=>e.hp>0&&!hits.includes(e)&&(i?range(e,x,y)<=3:e.y===row))
      .sort((a,z)=>range(a,x,y)-range(z,x,y))[0]
     if(!next)break
     b.fx('ray',i?x:0,y,1,undefined,next)
     hits.push(next);next.hidden=false;b.push(next,.42)
     this.soak(next)
     x=next.x;y=next.y
     b.hurt(next,118-i*18,1)
    }
    this.openZone(col,row)
    if(hits.length===3)this.credit(b)
    gain=hits.length*5
    break
   }
   case 'starpath':{
    this.nodes.push({col,row})
    this.reveal(b,row)
    if(this.nodes.length<3){
     this.cooldown=0
     b.fx('gain',col+.5,row,4,'星轨 '+this.nodes.length+'/3')
     return ''
    }
    const arc=b.units.some(u=>u.hp>0&&u.id===18)
    const [a,m,z]=this.nodes
    for(const node of this.nodes)b.fx('rain',node.col+.5,node.row,4)
    // One bolt per enemy, even at a bend or where the two segments overlap.
    for(const e of b.enemies){
     if(e.hp<=0)continue
     const node=this.nodes.find(n=>n.row===e.y)
     if((node&&Math.abs(e.x-node.col-.5)<=1.65)||crosses(e,a,m)||crosses(e,m,z)){
      if(b.starCD>0)this.credit(b)
      e.hidden=false
      b.hurt(e,105,4)
     }
     if(arc&&node&&e.hp>0){b.fx('ray',node.col+.5,node.row,4,undefined,e);b.hurt(e,45,4)}
    }
    this.completed=this.nodes.splice(0);b.starCD=0
    gain=20
    break
   }
   case 'harvest':{
    const p=this.plots.find(a=>a.row===row)!
    if(p.age===3)this.credit(b)
    gain=this.harvestValue(p)
    for(const e of b.enemies)if(inRow(e,row)){
     e.slow=Math.max(e.slow,2+p.age)
     if(p.threatened)e.root=Math.max(e.root,2)
     if(p.age===3)b.hurt(e,90,0)
    }
    p.available=p.threatened=false;p.age=0
    break
   }
  }
  b.energy=Math.min(b.maxEnergy,b.energy+gain)
  const text=(this.kind==='starpath'?'星雨已充能':this.action.name)+(gain?' +'+gain:'')
  b.fx('gain',col+.5,row,monsterFor(b.level.boss).el,text)
  b.notify(text)
  return ''
 }
 private ignite(b:Battle){
  if(!this.zone)return
  const {row,col}=this.zone,x=col+.5+[0,-1,1][this.detonated++]
  b.fx('boom',x,row,2)
  for(const e of b.enemies)if(inRow(e,row)&&Math.abs(e.x-x)<=.62&&!this.ignited.has(e.uid)){
   this.ignited.add(e.uid)
   if(this.ignited.size===2)this.credit(b)
   const nian=e.id===this.event.enemyIds[2]||e.id===this.event.boss
   if(nian){
    e.shield=0
    b.fx('gain',e.x,e.y,2,'惊退年兽')
    b.push(e,1)
   }
   e.root=Math.max(e.root,nian?2:1.15);b.hurt(e,125,2)
  }
  this.fuse=.32
 }
 private warm(b:Battle){
  for(const u of b.units)if(this.lane(u.y))u.jam=u.frozen=0
 }
 private freeze(b:Battle,e:Enemy){
  if(e.hp<=0)return
  this.frozen.set(e,freezeSeconds)
  b.fx('gain',e.x,e.y,3,'冰封')
 }
 // Only a direct guard strike consumes the ice. Neither a damage tick nor
 // the shards themselves can trigger another burst or remove unrelated roots.
 shatter(b:Battle,e:Enemy){
  if(!this.frozen.delete(e))return
  b.fx('boom',e.x,e.y,3)
  b.fx('gain',e.x,e.y,3,'碎冰')
  for(const other of b.enemies)if(other.hp>0&&range(other,e.x,e.y)<=1.5)b.hurt(other,60,3)
 }
 private changeMoon(phase=(this.phase+1)%phases.length){
  this.phase=phase
  this.moonTime=moonSeconds
 }
 private reverseCurrent(b:Battle){
  this.phase=1-this.phase
  for(const e of b.enemies){
   if(e.hp<=0||this.lane(e.y)||monsterFor(e.id).boss)continue
   const next=e.y+(this.phase?1:-1)
   if(next>=0&&next<BOARD_ROWS&&!this.lane(next))e.y=next
  }
  if(this.zone){
   this.sprint=3
   this.duration=Math.max(this.duration,this.sprint)
   b.fx('gain',4.5,this.zone.row,1,'击鼓 · 加速 60%')
  }
  b.notify(this.zone?'龙舟锁线 · 击鼓加速 3 秒':'逆潮换线')
 }
 private surge(b:Battle){
  for(const e of b.enemies)if(e.hp>0){
   const soaked=this.soaked.delete(e)
   if(soaked)b.fx('gain',e.x,e.y,1,'浪涌 +1 格')
   b.push(e,(this.lane(e.y)?.85:.3)+(soaked?1:0))
  }
  // Only the leading guard in each exposed lane drifts back.
  for(let row=0;row<BOARD_ROWS;row++)if(!this.lane(row)){
   let lead:Unit|undefined
   for(const u of b.units)if(u.hp>0&&u.y===row&&(!lead||u.x>lead.x))lead=u
   if(lead)b.slide(lead,-1)
  }
  b.notify('浪涌推退 · 浮圈行定锚')
 }
 private steal(b:Battle,e:Enemy,p:Plot){
  e.shield+=25+40*p.age
  p.age=0;p.available=p.threatened=false
  b.fx('gain',e.x,e.y,0,'吞食 · 护盾')
 }
 onWaveClear(b:Battle){
  this.ignited.clear()
  this.frozen.clear()
  for(const p of this.plots){
   p.threatened=false
   if(p.available)p.age=Math.min(3,p.age+1)
   else p.available=true
  }
  if(this.kind==='disguise')for(const u of b.units)if(u.id!==15)u.cloaked=false
  if(this.kind==='moonphase')this.changeMoon()
 }
 onStage(b:Battle,boss:Enemy){
  switch(this.kind){
   case 'lantern':
    if(this.zone&&this.ignited.has(boss.uid)){
     b.fx('gain',boss.x,boss.y,2,'惊退 · 吞火中断')
     break
    }
    if(this.zone&&this.detonated<3)boss.shield+=70*(3-this.detonated)
    this.zone=null;this.duration=0;boss.speed*=1.25
    break
   case 'river':this.tide=Math.min(this.tide,.8);break
   case 'moonphase':
    this.changeMoon(boss.stage===1?3:2)
    for(const u of b.units)if(u.y!==this.zone?.row)u.jam=2.5
    break
   case 'disguise':
    for(const e of b.enemies)if(e!==boss&&!this.lane(e.y)&&e.x>5)e.hidden=true
    break
   case 'ice':
    boss.shield+=boss.max*.14
    for(const u of b.units)if(!this.lane(u.y))u.jam=3
    break
   case 'waterpark':this.tide=Math.min(this.tide,.8);boss.speed*=1.18;break
   case 'starpath':
    if(this.nodes.length)this.nodes.pop()
    else boss.shield+=65
    break
   case 'harvest':{
    const ripe=this.plots.filter(p=>p.available).sort((a,z)=>z.age-a.age)[0]
    if(ripe)this.steal(b,boss,ripe)
    break
   }
  }
 }
 tick(b:Battle,dt:number){
  this.cooldown=remaining(this.cooldown,dt)
  this.duration=remaining(this.duration,dt)
  if(this.zone&&!this.duration){
   // Only distant ghosts in the fading light vanish. Other lanes may have
   // been revealed independently by a spirit or an elemental reaction.
   if(this.kind==='disguise')for(const e of b.enemies){
    if(inRow(e,this.zone.row)&&e.id===this.event.enemyIds[0]&&e.x>5)e.hidden=true
   }
   this.zone=null
  }
  switch(this.kind){
   case 'lantern':
    if(this.zone){
     if(this.detonated<3&&(this.fuse-=dt)<=0)this.ignite(b)
     for(const u of b.units)if(this.lane(u.y)&&Math.abs(u.x-this.zone.col-.5)<=1)b.heal(u,dt*14)
    }
    break
   case 'river':
    this.sprint=remaining(this.sprint,dt)
    if((this.tide-=dt)<=1e-9){
     this.tide=tideSeconds
     this.reverseCurrent(b)
    }
    if(this.zone){
     this.reveal(b,this.zone.row)
     for(const u of b.units)if(this.lane(u.y))u.poison=0
    }
    break
   case 'moonphase':
    if((this.moonTime-=dt)<=1e-9)this.changeMoon()
    break
   case 'disguise':
    if(this.zone)this.reveal(b,this.zone.row)
    break
   case 'ice':
    if(this.zone)this.warm(b)
    for(const [e,time] of this.frozen){
     const left=remaining(time,dt)
     if(!left||e.hp<=0)this.frozen.delete(e)
     else this.frozen.set(e,left)
    }
    break
   case 'waterpark':
    if((this.tide-=dt)<=1e-9){
     this.tide=tideSeconds
     this.surge(b)
    }
    break
   case 'starpath':for(const n of this.nodes)this.reveal(b,n.row)
    break
   case 'harvest':
    for(const p of this.plots)if(p.available){
     p.threatened=false
     for(const e of b.enemies)if(inRow(e,p.row)){
      const gap=e.x-p.col-.5
      if(Math.abs(gap)<.47){this.steal(b,e,p);break}
      if(gap>=.47&&gap<=2)p.threatened=true
     }
    }
    break
  }
 }
}
