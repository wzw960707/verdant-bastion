import type {Battle,Enemy,Unit} from './battle'
import {clamp,guards,isBoardCell,monsterFor,type EventDefinition,type EventMechanic} from './content'

const attackPenalty=20,dewPenalty=50,homeBonus=20
export const festivalPenalty=`非节日守卫攻击 -${attackPenalty}%、产露 -${dewPenalty}%`
export const festivalHome=`主场攻击 +${homeBonus}%`
export function festivalAdvice(event:EventDefinition){
 return `推荐节日专属守卫 · ${guards[event.guard].name}${festivalHome}。其他节日守卫免节日惩罚，${festivalPenalty}。攻击倍率与元素契合度相乘。`
}

export type Cell={col:number;row:number}
type Plot=Cell & {age:number;available:boolean}
export const eventActions:Record<EventMechanic,{name:string;aim:string;cooldown:number}>={
 lantern:{name:'点爆竹',aim:'点一格引爆同排三列，暖光治疗友军',cooldown:10},
 river:{name:'放龙舟',aim:'点一行净化、推敌、加速飞弹并阻止换线',cooldown:11},
 moonphase:{name:'引月',aim:'点一行增伤并破除月蚀，满月额外产露',cooldown:12},
 disguise:{name:'披糖衣',aim:'点守卫照亮整行，挡下本波首次攻击并反击',cooldown:8},
 ice:{name:'滑行',aim:'点守卫前滑一格并套盾，受阻时原地套盾',cooldown:9},
 waterpark:{name:'射水',aim:'点有敌人的泳道，水枪最多折射两次',cooldown:9},
 starpath:{name:'连星',aim:'依次点亮三条不同战线，落雷并刷新星雨',cooldown:14},
 harvest:{name:'收割',aim:'点麦穗收割并减速该行，守满三波收益最高',cooldown:3}
}
export const lanternCenter=(col:number)=>clamp(col,1,7)
export const harvestYield=[12,26,48,100] as const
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
const inRow=(e:Enemy,row:number)=>e.hp>0&&e.y===row
const range=(e:Enemy,x:number,y:number)=>Math.hypot(e.x-x,e.y-y)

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
 private tide=8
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
  if(this.mastered||!b.active||(b.breakTime>0&&challenges[this.kind].waves>1))return
  this.masteryWaves.add(b.wave)
 }
 onBlock(b:Battle,u:Unit,cloak:boolean){
  if(this.protectedUnits.has(u)&&this.kind===(cloak?'disguise':'ice')){
   this.credit(b)
   this.protectedUnits.delete(u)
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
   for(const row of [0,2,4])this.plots.push({row,col:row===2?4:3,age:0,available:true})
  }
 }
 get fullMoon(){return this.kind==='moonphase'&&this.phase===2}
 get eclipse(){return this.kind==='moonphase'&&this.phase===3}
 get ripe(){return this.plots.some(p=>p.available&&p.age===3)}
 get status(){
  switch(this.kind){
   case 'lantern':return this.zone?'暖光治疗 '+Math.ceil(this.duration)+' 秒':'爆竹 · 三列连爆'
   case 'river':return '逆潮 '+Math.ceil(this.tide)+' 秒'
   case 'moonphase':return '月相 · '+phases[this.phase]+(this.fullMoon?' · 产露加速':this.eclipse?' · 视野受限':'')
   case 'disguise':return '南瓜灯 · 糖衣反击'
   case 'ice':return '暖炉 · 滑行护盾'
   case 'waterpark':return '浪潮 '+Math.ceil(this.tide)+' 秒'
   case 'starpath':return '星轨 '+this.nodes.length+'/3'
   case 'harvest':return '余穗 '+this.plots.filter(p=>p.available).length+'/3'
  }
 }
 lane(row:number){return this.zone?.row===row}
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
     e.x=Math.min(9.5,e.x+.55);e.slow=Math.max(e.slow,2)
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
    this.slide(b,u,1)
    this.protectedUnits.add(u)
    u.shielded=true
    this.openZone(Math.floor(u.x),row)
    for(const a of b.units)if(a.y===row)a.jam=0
    for(const e of b.enemies)if(inRow(e,row))e.slow=Math.max(e.slow,3)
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
     hits.push(next);next.hidden=false;next.x=Math.min(9.6,next.x+.42)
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
    for(const node of this.nodes){
     b.fx('rain',node.col+.5,node.row,4)
     for(const e of b.enemies)if(inRow(e,node.row)){
      if(Math.abs(e.x-node.col-.5)<=1.65){
       if(b.starCD>0)this.credit(b)
       b.hurt(e,105,4)
      }
      if(arc&&e.hp>0){b.fx('ray',node.col+.5,node.row,4,undefined,e);b.hurt(e,45,4)}
     }
    }
    this.completed=this.nodes.splice(0);b.starCD=0
    gain=20
    break
   }
   case 'harvest':{
    const p=this.plots.find(a=>a.row===row)!
    if(p.age===3)this.credit(b)
    gain=harvestYield[p.age]
    for(const e of b.enemies)if(inRow(e,row)){
     e.slow=Math.max(e.slow,2+p.age)
     if(p.age===3)b.hurt(e,90,0)
    }
    p.available=false;p.age=0
    break
   }
  }
  b.energy=Math.min(9999,b.energy+gain)
  const text=(this.kind==='starpath'?'星雨已充能':this.action.name)+(gain?' +'+gain:'')
  b.fx('gain',col+.5,row,monsterFor(b.level.boss).el,text)
  b.notify(text)
  return ''
 }
 private ignite(b:Battle){
  if(!this.zone)return
  const {row,col}=this.zone,x=col+.5+[0,-1,1][this.detonated++]
  b.fx('boom',x,row,2)
  for(const e of b.enemies)if(inRow(e,row)&&Math.abs(e.x-x)<=.62){
   this.ignited.add(e.uid)
   if(this.ignited.size===2)this.credit(b)
   e.root=Math.max(e.root,1.15);b.hurt(e,125,2)
  }
  this.fuse=.32
 }
 private slide(b:Battle,u:Unit,direction:number){
  const col=Math.floor(u.x)+direction
  if(u.tree||u.id===16||!isBoardCell(col,u.y)||b.deploymentObstacle(col,u.y)||b.at(col,u.y))return
  if(b.enemies.some(e=>inRow(e,u.y)&&Math.abs(e.x-col-.5)<.6))return
  b.fx('spawn',u.x,u.y,3);u.x+=direction
 }
 private steal(b:Battle,e:Enemy,p:Plot){
  e.shield+=25+40*p.age
  p.age=0;p.available=false
  b.fx('gain',e.x,e.y,0,'吞食 · 护盾')
 }
 onWaveClear(b:Battle){
  this.ignited.clear()
  for(const p of this.plots){
   if(p.available)p.age=Math.min(3,p.age+1)
   else p.available=true
  }
  if(this.kind==='disguise')for(const u of b.units)if(u.id!==15)u.cloaked=false
  if(this.kind==='moonphase')this.phase=(this.phase+1)%4
 }
 onStage(b:Battle,boss:Enemy){
  switch(this.kind){
   case 'lantern':
    if(this.zone&&this.detonated<3)boss.shield+=70*(3-this.detonated)
    this.zone=null;boss.speed*=1.25
    break
   case 'river':this.tide=.8;break
   case 'moonphase':
    this.phase=boss.stage===1?3:2
    for(const u of b.units)if(u.y!==this.zone?.row)u.jam=2.5
    break
   case 'disguise':
    for(const e of b.enemies)if(e!==boss&&!this.lane(e.y)&&e.x>5)e.hidden=true
    break
   case 'ice':
    boss.shield+=boss.max*.14
    for(const u of b.units)if(!this.lane(u.y))u.jam=3
    break
   case 'waterpark':this.tide=.8;boss.speed*=1.18;break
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
  this.cooldown=Math.max(0,this.cooldown-dt)
  if(this.zone&&(this.duration-=dt)<=0)this.zone=null
  switch(this.kind){
   case 'lantern':
    if(this.zone){
     if(this.detonated<3&&(this.fuse-=dt)<=0)this.ignite(b)
     for(const u of b.units)if(this.lane(u.y)&&Math.abs(u.x-this.zone.col-.5)<=1)b.heal(u,dt*14)
    }
    break
   case 'river':case 'waterpark':
    this.tide-=dt
    if(this.tide<=0){
     this.tide+=8;this.phase=(this.phase+1)%2
     if(this.kind==='river'){
      for(const e of b.enemies)if(!this.lane(e.y)&&!monsterFor(e.id).boss){
       const next=e.y+(this.phase?1:-1)
       if(next>=0&&next<=4&&!this.lane(next))e.y=next
      }
      b.notify('逆潮换线 · 龙舟行不受影响')
     }else{
      for(const e of b.enemies)e.x=Math.min(9.7,e.x+(this.lane(e.y)?.85:.3))
      // Only the leading guard in each exposed lane drifts back.
      for(let row=0;row<5;row++)if(!this.lane(row)){
       const lead=b.units.filter(u=>u.y===row).sort((a,z)=>z.x-a.x)[0]
       if(lead)this.slide(b,lead,-1)
      }
      b.notify('浪潮推移 · 浮圈行定锚')
     }
    }
    if(this.kind==='river'&&this.zone){
     this.reveal(b,this.zone.row)
     for(const u of b.units)if(this.lane(u.y))u.poison=0
    }
    break
   case 'disguise':if(this.zone)this.reveal(b,this.zone.row);break
   case 'ice':if(this.zone)for(const u of b.units)if(this.lane(u.y))u.jam=0
    break
   case 'starpath':for(const n of this.nodes)this.reveal(b,n.row)
    break
   case 'harvest':
    for(const p of this.plots)if(p.available){
     const thief=b.enemies.find(e=>inRow(e,p.row)&&Math.abs(e.x-p.col-.5)<.47)
     if(thief)this.steal(b,thief,p)
    }
    break
  }
 }
}
