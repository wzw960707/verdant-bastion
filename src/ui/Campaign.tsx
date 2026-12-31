import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {BookOpen,Check,ChevronDown,Cog,Gem,Lock,Skull,Waves} from 'lucide-react'
import {chapterScenes,drawChapter,drawStage,type ChapterScene,type Landscape} from '../art/chapter'
import {advancementDrops,partIds,partNames} from '../game/advancement'
import {bossForm,bosses} from '../game/bosses'
import {allMonsters as monsters} from '../game/content'
import {isCampaign,isChallenge,label,type Level} from '../game/levels'
import {repeatGemChance,victoryCoins,victoryGems} from '../game/profile'
import {bossRushTitle} from '../game/worlds'
import {BossPortrait} from './BossPortrait'
import {ChallengePayout,Icon,LevelInfo,LevelStart,Pop,Portrait,type Actions} from './common'

const worldScenes:Landscape[]=['forest','lava','frost','storm','ruins','rift']
const guardians:Record<Landscape,number>={forest:0,tide:6,lava:3,frost:4,storm:5,citadel:2,ruins:10,rift:11}

export function ChapterBanner({chapter,onSwitchWorld,rush=false,title,before,after}:{
 chapter:number;onSwitchWorld?:()=>void;rush?:boolean;title:string;before?:ReactNode;after:ReactNode
}){
 const scene=rush?'rift':(onSwitchWorld?worldScenes:chapterScenes)[chapter]
 const canvas=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>drawChapter(canvas.current!.getContext('2d')!,scene),[scene])
 return <header className="chapterBanner">
  <canvas ref={canvas} width={1600} height={360} aria-hidden="true"/>
  <Portrait id={guardians[scene]} size={190}/>
  {before}
  {onSwitchWorld?<h2 className="chapterTitle">
   <button className="worldPicker" aria-haspopup="dialog" onClick={onSwitchWorld}>
    <span>{rush?'首领连战':'世界 '+(chapter+1)} · 切换世界</span>
    {title}<ChevronDown/>
   </button>
  </h2>:<div className="chapterTitle">
   <span>第 {chapter+1} 章</span>
   <h2>{title}</h2>
  </div>}
  {after}
 </header>
}

export function StagePicture({scene,stage,boss}:{scene:ChapterScene;stage:number;boss?:number}){
 const canvas=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>drawStage(canvas.current!.getContext('2d')!,scene,stage),[scene,stage])
 return <>
  <canvas className="stageLandscape" ref={canvas} width={384} height={288} aria-hidden="true"/>
  {boss!==undefined&&<Portrait enemy id={boss} size={144}/>}
 </>
}

export function StageCard({number,name,selected,locked,kind='normal',stars,best,art,onSelect,world=false}:{
 number:string;name:string;selected:boolean;locked:boolean;kind?:'normal'|'elite'|'boss'
 stars?:number;best?:number;art:ReactNode;onSelect:()=>void;world?:boolean
}){
 const state=locked?'未解锁':stars!==undefined?stars+' 星':best!==undefined?'最高 '+best+' 分':'未通关'
 return <button className={['mapCard',world?'routeNode':'stage',kind,selected?'active':'',locked?'locked':''].join(' ')}
  aria-pressed={selected} aria-label={number+' '+name+(kind==='boss'?' 首领':kind==='elite'?' 精英':'')+' · '+state} onClick={onSelect}>
  <span className="routeNumber">{number}</span>
  {selected&&<Check className="cardCheck" aria-hidden="true"/>}
  <span className="stageArt">{art}</span>
  <b className="nodeName">{name}</b>
  <span className="nodeMeta">
   {locked?<Lock/>:stars!==undefined?[0,1,2].map(n=><Icon key={n} name="star" size={26} className={n<stars?'':'spent'}/>):
    best!==undefined?<><span>{best} 分</span>{world&&<Check/>}</>:<span>未通关</span>}
  </span>
  {kind!=='normal'&&<small>{kind==='boss'?'首领':'精英'}</small>}
 </button>
}

function EnemyPreview({level,enemyId,inspect}:{level:Level;enemyId?:number;inspect?:(id?:number)=>void}){
 const guardian=level.world&&'guardian' in level.world?level.world.guardian:undefined
 const leader=monsters[guardian?.enemyId??level.boss]
 const form=level.world&&leader?.boss?bosses[bossForm(leader.id)]:undefined
 const title=leader&&[leader.boss?'首领':'精英头目',guardian?.name,form?.name??leader.name].filter(Boolean).join(' · ')
 // Keep the named defender in view even when its family appears in an earlier wave.
 const types=new Map<number,number>()
 for(const wave of level.waves)for(const {id} of wave){
  const {boss,family}=monsters[id]
  if(!boss&&family!==leader?.family&&!types.has(family))types.set(family,id)
 }
 const ids=[...types.values()].slice(0,leader?3:4)
 if(leader)ids.push(leader.id)
 return <div className="enemyPreview">
  <span>敌军预览</span>
  {ids.map(id=>{
   const isLeader=id===leader?.id
   const name=isLeader?title:monsters[id].name
   const props={className:isLeader?'foe leader':'foe',title:name,'aria-label':name}
   const art=isLeader&&form?<BossPortrait id={id} size={82}/>:<Portrait id={id} enemy size={82}/>
   return inspect?<button key={id} {...props} aria-pressed={id===(enemyId??leader?.id)}
    onClick={()=>inspect(isLeader?undefined:id)}>{art}</button>:<span key={id} {...props} role="img">{art}</span>
  })}
 </div>
}

function WorldIntel({level,portrait}:{level:Level;portrait:boolean}){
 const [enemyId,inspect]=useState<number>()
 return <>
  <EnemyPreview level={level} enemyId={enemyId} inspect={inspect}/>
  <LevelInfo level={level} portrait={portrait} enemyId={enemyId}/>
 </>
}

function Rewards({level,cleared}:{level:Level;cleared:boolean}){
 const {mode}=level
 const {prismStones,parts}=advancementDrops({level,won:true,kills:0})
 const breakdown=partIds.map(id=>partNames[id]+' +'+parts[id]).join('、')
 const chance=repeatGemChance[mode]
 return <section className="lootPreview" aria-label="掉落预览">
  <div className="lootTitle"><strong><Icon name="chest" size={42}/>{cleared?'再战':'首通'}奖励</strong><small>基础掉落 · 击杀与加成另计</small></div>
  <div className="lootItems">
   <span><Icon name="coin" size={50}/><span>金币</span><b>+{victoryCoins.base+(cleared?0:victoryCoins.firstBonus)}</b></span>
   {!cleared&&<span><Icon name="crystal" size={50}/><span>晶石</span><b>+{victoryGems.first}</b></span>}
   <span>{level.world?<Icon name="prism" size={50}/>:<Gem/>}<span>彩石</span><b>+{prismStones}</b></span>
   <span title={breakdown} aria-label={breakdown}>{level.world?<Icon name="ruins/gear" size={50}/>:<Cog/>}<span>零件</span><b>+{partIds.reduce((sum,id)=>sum+parts[id],0)}</b></span>
  </div>
  {isChallenge(mode)?<div className="challengePayout"><ChallengePayout mode={mode} cleared={cleared}/></div>:
   cleared&&chance>0&&<div className="challengePayout"><Icon name="crystal"/>{chance*100}% 概率获得 {victoryGems.repeat} 颗晶石</div>}
 </section>
}

export function MissionPanel({level,p,play,portrait,lockReason}:Pick<Actions,'p'|'play'|'portrait'>&{level:Level;lockReason?:string}){
 const [reading,open]=useState(false)
 const cleared=p.cleared.includes(level.key)
 const number=isCampaign(level.mode)?label(level).split(' ').at(-1):undefined
 const name=level.mode==='rush'?bossRushTitle:level.name
 return <>
  <section className={'panel missionPanel '+(level.world?'atlasDetails':'details')} aria-label="选中关卡">
   <header className="missionHeading">
    <h2 aria-live="polite">{number&&<span>{number}</span>}{name}</h2>
    <button className="intelButton" aria-haspopup="dialog" onClick={()=>open(true)}><BookOpen/>关卡情报</button>
    <div className="missionStats">
     <span><Waves/>{level.waves.length} 波</span><span><Skull/>{level.waves.flat().length} 名敌军</span>
     {cleared&&<strong>最高 {p.records[level.key]} 分</strong>}
    </div>
   </header>
   {!level.world&&<div className="missionIntel" key={level.key} tabIndex={0} aria-label="战场与敌军详情" role="region">
    <EnemyPreview level={level}/>
    <LevelInfo level={level} portrait={portrait}/>
   </div>}
   <Rewards level={level} cleared={cleared}/>
   <LevelStart level={level} play={play} lockReason={lockReason}/>
  </section>
  {reading&&<Pop title={'关卡情报 · '+name} close={()=>open(false)} wide>
   {level.world?<WorldIntel level={level} portrait={portrait}/>:<LevelInfo level={level} portrait={portrait}/>}
  </Pop>}
 </>
}
