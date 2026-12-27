import {useLayoutEffect,useRef,type ReactNode, type CSSProperties} from 'react'
import {X,ChevronLeft,Check,Lock} from 'lucide-react'
import {type IconName,iconCanvas,elementIcons} from '../art/items'
import {sprite} from '../art/sprites'
import {guards,colors,elements,mods,modInfo,weatherInfo,weathers,terrains,terrainInfo,goals,monsterFor,chapters,eventById} from '../game/content'
import type {Profile} from '../game/profile'
import type {Level} from '../game/levels'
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
export function Portrait({id,size=132,enemy=false}:{id:number;size?:number;enemy?:boolean}){
 return <Picture source={sprite(id,enemy)} size={size} className="portrait"/>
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
export function Pop({title,close,children,wide=false}:{title:string;close:()=>void;children:ReactNode;wide?:boolean}){
 return <div className="scrim" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
 <section className={'pop panel '+(wide?'wide':'')} role="dialog" aria-modal="true" aria-label={title}>
 <header className="popHeader">
 <h2 className="fancy">{title}</h2>
 <button className="round close" aria-label="关闭" onClick={close}><X/></button>
 </header>
 <div className="popBody" key={title}>{children}</div>
 </section></div>
}
export function Currencies({p}:{p:Profile}){return <div className="currencies"><span><Icon name="coin"/>{p.coins}</span><span><Icon name="crystal"/>{p.gems}</span></div>}
export function Top({title,back,p}:{title:string;back:()=>void;p:Profile}){return <div className="top"><button className="round" aria-label="返回" onClick={back}><ChevronLeft/></button><h2>{title}</h2><Currencies p={p}/></div>}
export function Progress({value,max}:{value:number;max:number}){return <div className="progress"><i style={{width:Math.min(100,value/max*100)+'%'}}/></div>}
export function Checked(){return <span className="checked"><Check size={20} strokeWidth={4}/></span>}
export function LevelInfo({level:l}:{level:Level}){
 const boss=monsterFor(l.boss)
 return <div className="lvlInfo">
 {l.mode==='story'&&<p>{chapters[l.chapter][1]}</p>}
 {l.mode==='event'&&l.event&&<p><strong>{eventById(l.event)?.mechanicName}</strong>　{eventById(l.event)?.mechanicDesc}</p>}
 <div className="fact"><Icon name="flag"/><strong>目标</strong>{goals[l.goal]}{l.goal===4?'（树心零漏怪）':''}</div>
 <div className="fact"><Icon name="sun"/><strong>{weathers[l.weather]}</strong>{weatherInfo[l.weather]}</div>
 <div className="fact"><Icon name="leaf"/><strong>{terrains[l.terrain]}</strong>{terrainInfo[l.terrain]}</div>
 <div className="fact"><Icon name="crystal"/><strong>{mods[l.mod]}</strong>{modInfo[l.mod]}</div>
 <div className="bossInfo"><Portrait id={l.boss} enemy size={114}/><div><strong>首领 · {boss.name}</strong> <El el={boss.el}/><p>{boss.desc}</p></div></div>
 </div>
}

