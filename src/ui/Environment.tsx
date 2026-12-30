import type {BoardView} from '../art/board'
import {boons} from '../game/boons'
import {useState,type CSSProperties} from 'react'
import {ChevronRight} from 'lucide-react'
import {changeIcon} from '../art/environment'
import {elementIcons,type IconName} from '../art/items'
import type {Battle} from '../game/battle'
import {guards,weatherInfo,weathers} from '../game/content'
import {affinities,recipes,reactionIds} from '../game/reactions'
import {secondsToChange,changes,position,stones} from '../game/terrain'
import {battleText,Icon,Pop,ThemeInfo} from './common'

const icons:IconName[]=[...elementIcons,'wind','rock','ruins']
const tint=(color:string)=>({'--tint':color} as CSSProperties)

function FieldGuide({battle:b,view}:{battle:Battle;view:BoardView}){
 const {charge,change:plot,tunnels}=b.terrain
 const guard=b.units.find(u=>u.uid===charge?.uid)
 const delay=secondsToChange(b.waveTime)
 const warning=b.disaster.warning
 return <>
  <ThemeInfo level={b.level}/>
  {warning&&<p><strong>{b.disaster.theme.name} · 还有 {Math.ceil(warning.at-b.waveTime-1e-9)} 秒</strong>　危险格为{warning.cells.map(c=>position(view.grid(c.col,c.row))).join('、')}。</p>}
  <p className="climate">{b.build.stacks.conductor?'雷暴只会加速守卫，落雷伤害提高到 240 点':weatherInfo[b.level.weather]}。{charge&&guard&&<strong> {guards[guard.id].name} {charge.factor>1?'加速':'减速'}中，剩余 {Math.ceil(charge.until-b.time)} 秒。</strong>}</p>
  {plot&&<div className="landChange" style={tint(changes[plot.kind].color)}>
   <Icon name={changeIcon[plot.kind]} size={68}/>
   <div><b>{changes[plot.kind].name} · {position(view.grid(plot.col,plot.row))}</b>　{plot.spent?'已消耗':delay>0?delay+' 秒后生效':'生效中'}
    <p>{b.terrain.changeHint}。{b.wave+1<b.total&&'下一波转移到新格。'}</p></div>
  </div>}
  <p>风眼和遗迹可直接驻守，岩石只能借同线邻格触发反应。每格冷却 {b.terrain.stoneCooldown} 秒。</p>
  <div className="stoneGrid">
   {b.terrain.stones.map(s=>{
    const {name,color,hint}=stones[s.kind]
    return <div key={s.row+'-'+s.col} style={tint(color)}>
     <div><Icon name={s.kind} size={50}/><b>{name}</b></div>
     <span>{position(view.grid(s.col,s.row))}{s.readyAt>b.time?' · '+Math.ceil(s.readyAt-b.time)+' 秒':''}</span>
     <p>{hint}</p>
    </div>
   })}
  </div>
  {b.build.stacks.seal?<p>封土生效，掘机无法再开通地下通道。</p>:(tunnels.size>0||b.level.waves.some(w=>w.some(s=>s.id<240&&s.id%16===10)))&&
   <p>掘机留下 7 秒通道，允许一名地面小怪从{view.portrait?'第 3 行绕到第 5 行':'第 7 列绕到第 5 列'}。{b.terrain.tunnelHint}。
    {tunnels.size>0&&<strong> 第 {[...tunnels.keys()].map(r=>r+1).join('、')} {view.portrait?'列':'行'}已开通。</strong>}</p>}
 </>
}

function ReactionGuide({battle:b,view}:{battle:Battle;view:BoardView}){
 return <>
  <p>在 {b.markDuration} 秒内用两种属性命中同一个敌人，或借地块附加风、土、影。相同区域效果不叠加。</p>
  <div className="recipeGrid">
   {reactionIds.map(id=>{
    const {name,color,description,pair,duration}=recipes[id]
    const count=b.fields.counts.get(id)??0,upgrade=id==='void'?'abyss':id
    return <div className={count?'discovered':''} key={id} style={tint(color)}>
     <div><b>{name}</b><small>{duration} 秒</small><span>{count?'已触发 ×'+count:'未触发'}</span></div>
     <div className="recipePair">{pair.map(el=><span key={el}><Icon name={icons[affinities.indexOf(el)]} size={31}/>{el}</span>)}</div>
     <p>{battleText(b.build.stacks[upgrade]?boons[upgrade].description:description,view.portrait)}</p>
    </div>
   })}
  </div>
 </>
}

export function Environment({battle:b,view,close,rules}:{battle:Battle;view:BoardView;close:()=>void;rules:()=>void}){
 const [book,setBook]=useState(false)
 return <Pop title={'天气 · '+weathers[b.level.weather]} close={close} wide>
  <div className="fieldGuide">
   <div className="tabs">
    <button className={!book?'active':''} aria-pressed={!book} onClick={()=>setBook(false)}>本波地形</button>
    <button className={book?'active':''} aria-pressed={book} onClick={()=>setBook(true)}>元素反应 {b.fields.counts.size} / {reactionIds.length}</button>
   </div>
   {book?<ReactionGuide battle={b} view={view}/>:<FieldGuide battle={b} view={view}/>}
   <button className="btn centerBtn" onClick={rules}>查看本关规则<ChevronRight/></button>
  </div>
 </Pop>
}
