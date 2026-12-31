import {useLayoutEffect,useRef,type ReactNode,type KeyboardEventHandler, type CSSProperties} from 'react'
import {Pause,X,ChevronLeft,Check,Lock,Ticket} from 'lucide-react'
import {festivalIcons} from '../art/festival'
import {type IconName,elementIcons} from '../art/items'
import {Icon,Portrait} from './Picture'
import {guards,colors,elements,mods,modInfo,weatherInfo,weathers,terrains,terrainInfo,monsterFor,chapters,eventById} from '../game/content'
import {festivalAdvice,festivalEndlessRules,masteryGoal} from '../game/festival'
import {disasterInterval,firstWarning,themeFor,warningSeconds,type DisasterKind} from '../game/disaster'
import {challengeBonus,repeatGemChance,victoryGems,type Profile} from '../game/profile'
import {bossForm,bosses} from '../game/bosses'
import {BossPortrait} from './BossPortrait'
import {worlds} from '../game/worlds'
import {mapNames,modeNames,levelObjective,campaignPattern,challengeRules,isChallenge,pursuitMultiplier,type ChallengeMode,type Level} from '../game/levels'
export type Page='base'|'relics'|'guild'|'worlds'|'home'|'story'|'daily'|'weekly'|'season'|'endless'|'events'|'team'|'book'|'quests'|'bag'|'garden'|'shop'|'rank'
export type Actions={p:Profile;portrait:boolean;update:(fn:(p:Profile)=>void|boolean,msg?:string)=>boolean;toast:(s:string)=>void;play:(l:Level)=>void;settings:()=>void;help:()=>void}
export {Icon,Portrait}
export function El({el}:{el:number}){
 return <span className="el" style={{color:colors[el]}}><Icon name={elementIcons[el]} size={28}/>{elements[el]}</span>
}
export function GuardCard({id,active,onClick,level,children,profile}:{profile?:Profile;id:number;active?:boolean;onClick?:()=>void;level?:number;children?:ReactNode}){
 const g=guards[id]
 const locked=level===0
 const status=locked?(g.event?'活动首通解锁':'尚未招募'):`${level} 级${profile?.team.includes(id)?'，已出战':''}`
 return <button className={'gcard '+(active?'active':'')} style={{'--theme':g.theme} as CSSProperties} onClick={onClick}
  aria-pressed={active} aria-label={level===undefined?g.name:g.name+'，'+status} data-locked={locked||undefined}>
 <Portrait id={id} profile={profile}/><b>{g.name}</b>
 {level!==undefined&&<span className={'cost'+(locked&&g.event?' eventLock':'')}>{level?'Lv.'+level:g.event?<Ticket/>:<Lock/>}</span>}{children}</button>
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
function balance(n:number){
 if(n<100000)return String(n)
 return n>=100000000?'1亿':Math.floor(n/10000)+'万'
}
export function Currencies({p,home=false}:{p:Profile;home?:boolean}){
 return <div className="currencies" role="status" aria-label="当前余额">
  <span role="group" aria-label="金币余额" title={'金币 '+p.coins}><Icon name="coin"/>{home?balance(p.coins):p.coins}</span>
  <span role="group" aria-label="晶石余额" title={'晶石 '+p.gems}><Icon name="crystal"/>{home?balance(p.gems):p.gems}</span>
  {home&&<span role="group" aria-label="彩石余额" title={'彩石 '+p.prismStones}><Icon name="prismStones"/>{balance(p.prismStones)}</span>}
 </div>
}
export function ChallengePayout({mode,cleared}:{mode:ChallengeMode;cleared:boolean}){
 const bonus=challengeBonus[mode]
 return <>
  <strong>{cleared?'通关额外':'首通额外'}</strong><Icon name="coin"/>+{bonus.coins}
  <Icon name="crystal"/>{cleared?`${repeatGemChance[mode]*100}% 概率 +${victoryGems.repeat}`:`+${bonus.gems}`}
 </>
}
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
  <p>其他元素的守卫仅保留 <b>{theme.offThemePercent}% 攻击力</b>。固定伤害、治疗与产露不受元素惩罚。</p>
  <p>每波第 {firstWarning} 秒起，每 {disasterInterval} 秒锁定{theme.area}。预警 {warningSeconds} 秒后，格内守卫受到 {theme.damage} 点伤害，{theme.effect}。可提前回收避险。</p>
 </div>
}

export function LevelStart({level,play,lockReason,children}:Pick<Actions,'play'>&{level:Level;lockReason?:string;children?:string}){
 const action=children??(level.mode==='story'?'进入战场':'开始'+modeNames[level.mode])
 return <button className="gold levelStart" disabled={!!lockReason} onClick={()=>play(level)}>
  {lockReason?<><Lock/>{lockReason}</>:<><Icon name="swords"/>{action}</>}
 </button>
}

export function LevelInfo({level:l,portrait=false,enemyId}:{level:Level;portrait?:boolean;enemyId?:number}){
 const guardian=enemyId===undefined&&l.world&&'guardian' in l.world?l.world.guardian:undefined
 const leaderId=enemyId??guardian?.enemyId??l.boss
 const leader=leaderId>=0?monsterFor(leaderId):undefined,event=l.event&&eventById(l.event)
 const form=l.world&&leader?.boss?bosses[bossForm(leader.id)]:undefined
 const challenge=isChallenge(l.mode)?challengeRules[l.mode]:undefined
 return <div className="lvlInfo">
 {leader&&<div className={guardian?'bossInfo guardianInfo':'bossInfo'}>
  {form?<BossPortrait id={leader.id} size={114}/>:<Portrait id={leader.id} enemy size={114}/>}
  <div>
   <strong>{leader.boss?'首领':enemyId===undefined?'精英头目':'敌军'} · {guardian?.name??form?.name??leader.name}</strong> <El el={leader.el}/>
   {guardian&&<p>第 {l.waves.length} 波镇守 · {form?.name??leader.name}</p>}
   {form?<><p>{form.phases.map(s=>s.name).join(' · ')}</p>
    <p>点选部位集火。蓄力时击破可打断技能，每破坏一处增加 15% 易伤。</p></>:<p>{battleText(leader.desc,portrait)}</p>}
  </div>
 </div>}
 <ThemeInfo level={l}/>
 {l.world&&<p><strong>{mapNames[l.world.map.kind]}</strong>　{l.world.map.kind==='islands'?'沿桥穿越浮岛，高台增加一格射程。':l.world.map.kind==='hex'?'留意敌人的折线路径与元素石。':'每隔数波切换路径，注意转向。'}</p>}
 {l.world&&l.mode==='story'&&<p>{worlds[l.chapter].story}</p>}
 {!l.world&&l.mode==='story'&&<p>{chapters[l.chapter][1]}{l.index>=3&&<strong className="openingWave">首波 · {campaignPattern(l,0).name}</strong>}</p>}
 {challenge&&<p><strong>密集敌潮</strong>　敌军攻击倍率 ×{challenge.attack}，非穿透伤害减免 {Math.round(challenge.reduction*100)}%。优先进阶主力，搭配秘宝、穿透与控制。</p>}
 {pursuitMultiplier(l)>1&&<p><strong>追击</strong>　每波敌军全部入场后，相邻的不同属性守卫亮起金色双箭头，造成 {pursuitMultiplier(l)} 倍伤害，斜角也算。</p>}
 {event&&<>
  <p><strong>主场优势</strong>　{festivalAdvice(event)}</p>
  <p className="eventLevelFact"><Icon name={festivalIcons[event.id].action} size={34}/><strong>{event.mechanicName}</strong>　{battleText(event.mechanicDesc,portrait)}</p>
  {l.mode==='endless'?<p><strong>节日无尽</strong>　{festivalEndlessRules}</p>:
   <p className="eventLevelFact"><Icon name={festivalIcons[event.id].badge} size={34}/><strong>技艺挑战</strong>　{battleText(masteryGoal(event.mechanic),portrait)}并通关。<Icon name={festivalIcons[event.id].currency} size={30}/></p>}
 </>}
 <div className="fact"><Icon name="flag"/><strong>目标</strong>{levelObjective(l,portrait)}{l.goal===4?'（树心零漏怪）':''}</div>
 <div className="fact"><Icon name="sun"/><strong>{weathers[l.weather]}</strong>{weatherInfo[l.weather]}</div>
 {!l.world&&<div className="fact"><Icon name="leaf"/><strong>{terrains[l.terrain]}</strong>{terrainInfo[l.terrain]}</div>}
 <div className="fact"><Icon name="crystal"/><strong>{mods[l.mod]}</strong>{modInfo[l.mod]}</div>

 </div>
}

