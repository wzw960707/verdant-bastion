import {useState,type KeyboardEvent} from 'react'
import {CalendarDays,Check,Clock} from 'lucide-react'
import {mods,monsters,rng,weathers} from '../game/content'
import {calendar,makeLevel,modeNames,type Mode} from '../game/levels'
import {repeatGemChance,victoryGems} from '../game/profile'
import {Icon,LevelInfo,LevelStart,Portrait,type Actions} from './common'

const modes=['daily','weekly','endless'] as const
type ChallengeTab=typeof modes[number]

export function Challenges({p,play,portrait}:Actions){
 const [mode,setMode]=useState<ChallengeTab>('daily')
 function switchTab(e:KeyboardEvent<HTMLDivElement>){
  const index=modes.indexOf(mode)
  const next=e.key==='Home'?0:e.key==='End'?modes.length-1:
   e.key==='ArrowLeft'?(index+modes.length-1)%modes.length:e.key==='ArrowRight'?(index+1)%modes.length:-1
  if(next<0||e.altKey||e.ctrlKey||e.metaKey)return
  e.preventDefault()
  setMode(modes[next])
  e.currentTarget.querySelectorAll('button')[next].focus()
 }
 const l=makeLevel(mode),end=mode==='endless',daily=mode==='daily'
 return <>
 <div className="tabs challengeTabs" role="tablist" aria-label="挑战模式" onKeyDown={switchTab}>
  {modes.map(m=><button key={m} role="tab" id={'tab-'+m} aria-controls="challengePanel"
   className={mode===m?'active':''} aria-selected={mode===m} tabIndex={mode===m?0:-1}
   onClick={()=>setMode(m)} title={modeNames[m]}>
   <Icon name={m==='daily'?'sun':m==='weekly'?'moon':'skull'}/>{modeNames[m].slice(0,2)}
  </button>)}
 </div>
 <div key={mode} className="split equal challengePage" role="tabpanel" tabIndex={0}
  id="challengePanel" aria-labelledby={'tab-'+mode}>
 <section className="panel challenge">
 <h2>{l.name}</h2>
 <div className="row center"><CalendarDays/>{daily?p.day+'　·　第 '+calendar().ordinal+' 天':end?'无限波次，随时撤离':'每周一更新挑战'}</div>
 <div className="previewMob">{l.waves[0].slice(0,3).map((s,i)=><Portrait key={i} id={s.id} size={146} enemy/>)}</div>
 <p>{daily?'树心记录了整年的潮汐。每天都会遇见全新的天气、地形与敌军组合。':end?'每五波出现一位首领。潮群的生命和攻势会逐波增强，暂停时可撤离并结算收益。':'守种人试炼每周轮换。挑战更强的敌军，争取无伤守护。'}</p>
 <h3>{end?'个人最高　'+p.best+' 波':'本期最高分　'+(p.records[l.key]||0)}</h3>
 <div className="row center">{end?'按击退数结算奖励':p.cleared.includes(l.key)?<><Check/>再次通关有 {repeatGemChance[mode]*100}% 概率获得 {victoryGems.repeat} 颗晶石</>:<><Icon name="coin"/>首胜额外 110 <Icon name="crystal"/>{victoryGems.first}</>}</div>
 </section>
 <section className="panel details"><h2>挑战情报</h2><LevelInfo level={l} portrait={portrait}/>
 {end?<p>首领按波次轮替，第一位为{monsters[l.boss].name}。</p>:<span className="row center"><Clock/>共 {l.waves.length} 波</span>}
 <LevelStart level={l} play={play}>开始挑战</LevelStart>
 </section>
 </div>
 </>
}
export function Ranking({p}:Actions){
 const [mode,setMode]=useState<Mode>('season')
 const l=makeLevel(mode),rand=rng(l.seed),mine=p.records[l.key]||0
 const list=['鹿栖','云间舟','花信','北岸','枫影','蓝雀','春潮','拾光','露珠','芽尖'].map((name,i)=>({name,score:Math.floor(4500+rand()*9000+i*150),me:false}))
 if(mine)list.push({name:'我',score:mine,me:true})
 list.sort((a,b)=>b.score-a.score)
 return <div className="split">
 <section className="panel ranking"><div className="tabs">{(['season','daily','weekly','endless'] as Mode[]).map(m=><button key={m} className={mode===m?'active':''} onClick={()=>setMode(m)}>{modeNames[m]}</button>)}</div>
 <div className="scroll">{list.map((x,i)=><div key={x.name} className={'listItem '+(x.me?'highlight':'')}><strong>{i+1}</strong><Icon name={i<3?'crown':'shield'} size={40}/><b className="grow">{x.name}</b><span>{x.score} 分</span></div>)}</div></section>
 <section className="panel challenge"><Icon name="crown" size={205}/><h2>本地模拟榜</h2><strong>{weathers[l.weather]} · {mods[l.mod]}</strong><p>记录个人本期最高分，其他守种人为种子模拟对手。得分来自击退、波次、剩余树心与胜利时的速度加分。</p>
 <h3>{mine?'我的排名　第 '+(list.findIndex(a=>a.me)+1)+' 名':'本期尚未上榜'}</h3></section>
 </div>
}
