import {useLayoutEffect,useRef,type ReactNode,type KeyboardEventHandler, type CSSProperties} from 'react'
import {Pause,X,ChevronLeft,Check,Lock} from 'lucide-react'
import {festivalIcons} from '../art/festival'
import {type IconName,iconCanvas,elementIcons} from '../art/items'
import type {EvolutionId} from '../game/evolution'
import {sprite} from '../art/sprites'
import {guards,colors,elements,mods,modInfo,weatherInfo,weathers,terrains,terrainInfo,goals,monsterFor,chapters,eventById} from '../game/content'
import {festivalAdvice,masteryGoal} from '../game/festival'
import {disasterInterval,firstWarning,offThemePercent,themeFor,warningSeconds,type DisasterKind} from '../game/disaster'
import type {Profile} from '../game/profile'
import {campaignPattern,challengeRules,isChallenge,pursuitMultiplier,type Level} from '../game/levels'
export type Page='home'|'story'|'daily'|'weekly'|'season'|'endless'|'events'|'team'|'book'|'quests'|'bag'|'garden'|'shop'|'rank'
export type Actions={p:Profile;update:(fn:(p:Profile)=>void|boolean,msg?:string)=>boolean;toast:(s:string)=>void;play:(l:Level)=>void;settings:()=>void;help:()=>void}
export function Icon({name,size=34,className=''}:{name:IconName;size?:number;className?:string}){
 return <Picture source={iconCanvas(name)} className={'icon '+className} size={size}/>
}
function Picture({source,size,className}:{source:HTMLCanvasElement;size:number;className:string}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
 const c=ref.current!
 const w=c.width=c.height=Math.min(448,Math.ceil(size*2))
 c.getContext('2d')!.drawImage(source,0,0,w,w)
 },[source,size])
 return <canvas ref={ref} className={className} style={{'--original-size':size+'px'} as CSSProperties} aria-hidden="true"/>
}
export function Portrait({id,size=132,enemy=false,form}:{id:number;size?:number;enemy?:boolean;form?:EvolutionId}){
 return <Picture source={sprite(id,enemy,0,false,form)} size={size} className="portrait"/>
}
export function El({el}:{el:number}){
 return <span className="el" style={{color:colors[el]}}><Icon name={elementIcons[el]} size={28}/>{elements[el]}</span>
}
export function GuardCard({id,active,onClick,level,children}:{id:number;active?:boolean;onClick?:()=>void;level?:number;children?:ReactNode}){
 const g=guards[id]
 return <button className={'gcard '+(active?'active':'')} style={{'--theme':g.theme} as CSSProperties} onClick={onClick}>
 <Portrait id={id}/><b>{g.name}</b>
 {level!==undefined&&<span className="cost">{level?'Lv.'+level:<Lock size={21}/>}</span>}{children}</button>
}
export function Pop({title,close,children,wide=false,pause=false,onKeyDown}:{title:string;close:()=>void;children:ReactNode;wide?:boolean;pause?:boolean;onKeyDown?:KeyboardEventHandler<HTMLElement>}){
 const panel=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{
  const prior=document.activeElement
  panel.current?.focus({preventScroll:true})
  return ()=>{if(prior instanceof HTMLElement&&prior.isConnected)prior.focus({preventScroll:true})}
 },[title])
 // Keep focus inside while pressed. Closing on mousedown would send the
 // matching pointerup to the battlefield and could cast a selected skill.
 return <div className="scrim" onMouseDown={e=>{if(e.target===e.currentTarget)e.preventDefault()}}
 onClick={e=>{if(e.target===e.currentTarget)close()}}>
 <section ref={panel} tabIndex={-1} onKeyDown={e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
  if(e.key!=='Tab'){onKeyDown?.(e);return}
  const targets=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:enabled,input:enabled:not([hidden])')).filter(el=>el.getClientRects().length>0)
  const edge=e.shiftKey?targets[0]:targets.at(-1)
  if(e.target===edge||e.target===e.currentTarget){
   e.preventDefault();(e.shiftKey?targets.at(-1):targets[0])?.focus()
  }
 }} className={'pop panel '+(wide?'wide':'')} role="dialog" aria-modal="true" aria-label={title}>
 <header className="popHeader">
 <h2 className="fancy">{title}</h2>
 <button className="round close" aria-label={pause?"暂停":"关闭"} onClick={close}>{pause?<Pause/>:<X/>}</button>
 </header>
 <div className="popBody" key={title}>{children}</div>
 </section></div>
}
export function Currencies({p}:{p:Profile}){return <div className="currencies"><span><Icon name="coin"/>{p.coins}</span><span><Icon name="crystal"/>{p.gems}</span></div>}
export function Top({title,back,p}:{title:string;back:()=>void;p:Profile}){return <div className="top"><button className="round" aria-label="返回" onClick={back}><ChevronLeft/></button><h2>{title}</h2><Currencies p={p}/></div>}
export function Progress({value,max}:{value:number;max:number}){return <div className="progress"><i style={{width:Math.min(100,value/max*100)+'%'}}/></div>}
export function Checked(){return <span className="checked"><Check size={20} strokeWidth={4}/></span>}
// Only convert lane terms in world-space descriptions. Screen positions
// (e.g. the keyboard cursor) have already been mapped by BoardView.grid.
export function battleText(text:string,portrait:boolean){
 if(!portrait)return text
 return text.replace(/同排相邻三列|同排三列/g,'同线三格').replaceAll('三列连爆','三格连爆')
  .replaceAll('第五列','第五行').replaceAll('向左移动','向下移动')
  .replace(/(本|邻|跨|每|一|三|五|各|该|同|整|其他|不同|龙舟|浮圈)行/g,'$1列')
}

const hazardIcons:Record<DisasterKind,IconName>={fog:'bog',surge:'dew',lava:'fire',frost:'frost',bolt:'bolt',rift:'gate'}
export function ThemeInfo({level}:{level:Level}){
 const theme=themeFor(level)
 return <div className="themeInfo" style={{'--hazard':theme.color} as CSSProperties}>
  <div><Icon name={hazardIcons[theme.kind]}/><strong>主题灾害 · {theme.name}</strong>
   <span>契合元素 {theme.elements.map(el=><El key={el} el={el}/>)}</span>
  </div>
  <p>其他元素的守卫仅保留 <b>{offThemePercent}% 攻击力</b>。固定伤害、治疗与产露不受元素惩罚。</p>
  <p>每波第 {firstWarning} 秒起，每 {disasterInterval} 秒锁定{theme.area}。预警 {warningSeconds} 秒后，格内守卫受到 {theme.damage} 点伤害，{theme.effect}。可提前回收避险。</p>
 </div>
}

export function LevelInfo({level:l,portrait=false}:{level:Level;portrait?:boolean}){
 const boss=monsterFor(l.boss),event=l.event&&eventById(l.event)
 const challenge=isChallenge(l.mode)?challengeRules[l.mode]:undefined
 return <div className="lvlInfo">
 <ThemeInfo level={l}/>
 {l.mode==='story'&&<p>{chapters[l.chapter][1]}{l.index>=3&&<strong>　首波 · {campaignPattern(l,0).name}</strong>}</p>}
 {challenge&&<p><strong>密集敌潮</strong>　敌军攻击倍率 ×{challenge.attack}，非穿透伤害减免 {Math.round(challenge.reduction*100)}%。优先进阶主力，搭配圣物、穿透与控制。</p>}
 {pursuitMultiplier(l)>1&&<p><strong>追击</strong>　每波敌军全部入场后，相邻的不同属性守卫亮起金色双箭头，造成 {pursuitMultiplier(l)} 倍伤害，斜角也算。</p>}
 {event&&<><p><strong>主场优势</strong>　{festivalAdvice(event)}</p><p className="eventLevelFact"><Icon name={festivalIcons[event.id].action} size={34}/><strong>{event.mechanicName}</strong>　{battleText(event.mechanicDesc,portrait)}</p><p className="eventLevelFact"><Icon name={festivalIcons[event.id].badge} size={34}/><strong>技艺挑战</strong>　{battleText(masteryGoal(event.mechanic),portrait)}并通关。<Icon name={festivalIcons[event.id].currency} size={30}/></p></>}
 <div className="fact"><Icon name="flag"/><strong>目标</strong>{goals[l.goal]}{l.goal===4?'（树心零漏怪）':''}</div>
 <div className="fact"><Icon name="sun"/><strong>{weathers[l.weather]}</strong>{weatherInfo[l.weather]}</div>
 <div className="fact"><Icon name="leaf"/><strong>{terrains[l.terrain]}</strong>{terrainInfo[l.terrain]}</div>
 <div className="fact"><Icon name="crystal"/><strong>{mods[l.mod]}</strong>{modInfo[l.mod]}</div>
 <div className="bossInfo"><Portrait id={l.boss} enemy size={114}/><div><strong>首领 · {boss.name}</strong> <El el={boss.el}/><p>{boss.desc}</p></div></div>
 </div>
}

