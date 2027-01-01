import {useState} from 'react'
import {Check,ChevronRight,Clock,Gift,Lock} from 'lucide-react'
import {audio} from '../audio/sound'
import {claim,claimPass,claimBonus,tasks} from '../game/profile'
import {badgeProgress,passLevels,passXpCap,seasonBadges,taskXp,tierXp,type Profile} from '../game/profile'
import {goods,seasons,mods,modInfo} from '../game/content'
import {makeLevel,calendar} from '../game/levels'
import {Icon,Progress,type Actions,LevelInfo,Pop} from './common'
import {experienceHint} from './experienceHint'

export function Quests({p,update}:Actions){
 const [type,pick]=useState(0)
 const list=tasks(p,type)
 const done=(id:string)=>p.claims.includes(id)
 const completed=list.filter(t=>done(t.id)).length
 const ready=list.filter(t=>!done(t.id)&&t.value>=t.need)
 return <div className="split tasks">
 <section className="panel challenge"><Icon name="flag" size={155}/><h2>守望委托</h2>
 <div className="questTypes">{['每日任务','每周任务','成就收藏'].map((title,i)=><button className={type===i?'gold':'btn'} key={i} onClick={()=>pick(i)}>{title}</button>)}</div>
 <p>{['本地时间午夜更新','周一开启下一期任务','记录守种人的成长历程'][type]}</p>
 <span>已领取 {completed} / {list.length}</span></section>
 <section className="panel taskList">
 <div className="row between"><h2>{['今日委托','本周委托','永久成就'][type]}</h2><button className="btn" disabled={!ready.length} onClick={()=>{
 update(s=>{ready.forEach(t=>claim(s,type,t.id))},'已领取全部可用奖励');audio.play('claim')
 }}><Gift/>全部领取</button></div>
 <p>{experienceHint(p,'每领取一项任务奖励',taskXp)}</p>
 <div className="scroll">{list.map(t=><div className="listItem" key={t.id}>
 <Icon name={type===2?'star':'book'} size={68}/>
 <div className="grow"><div className="row between"><strong>{t.name}</strong>{Math.min(t.value,t.need)} / {t.need}</div><Progress value={t.value} max={t.need}/><div className="row"><Icon name="coin"/>{t.coins}<Icon name="crystal"/>{t.gems}</div></div>
 <button className="gold" disabled={done(t.id)||t.value<t.need} onClick={()=>{if(update(d=>claim(d,type,t.id),'已领取 '+t.coins+' 金币和 '+t.gems+' 幻晶'))audio.play('claim')}}>{done(t.id)?'已领取':t.value>=t.need?'领取':'进行中'}</button>
 </div>)}</div>
 </section></div>
}
function BadgeAlbum({p,close}:{p:Profile;close:()=>void}){
 const {points,earned,next}=badgeProgress(p)
 const history=Object.keys(p.seasonAlbum).filter(month=>month!==p.season&&p.seasonAlbum[month]>=seasonBadges[0].need).sort().reverse()
 return <Pop title="年轮徽章" wide close={close}>
 <div className="album">
  <div className="row between"><strong>{p.season} · {seasons[calendar().month]}</strong><span>已收藏 {earned.length} / {seasonBadges.length}</span></div>
  <Progress value={points} max={next?.need??points}/>
  <div className="row between"><span>徽章经验 {points}</span><strong>{next?'距「'+next.name+'」还差 '+(next.need-points):'本月已集齐'}</strong></div>
  <p>通行证满级后，战斗、收获和任务多出的每点经验都转为 1 点徽章经验。达标自动收藏，无需开启星辉。每月重新累计，已收藏的徽章永久保留，不影响战力。</p>
  <div className="badgeGrid">{seasonBadges.map(b=>{
   const owned=points>=b.need
   return <div key={b.name} className={'seasonBadge'+(owned?' owned':next===b?' upcoming':'')}>
    <span className="medallion"><Icon name={b.icon} size={65}/></span>
    <b>{b.name}</b><small>{owned?'已收藏':b.need+' 经验'}</small>
   </div>
  })}</div>
  {history.length>0&&<section className="albumHistory"><h3>往期收藏</h3>
   {history.map(month=><div className="row between" key={month}>
    <strong>{month} · {seasons[Number(month.slice(5))-1]}</strong>
    <span className="row">{badgeProgress(p,month).earned.map(b=><span key={b.name} className="row"><Icon name={b.icon}/>{b.name}</span>)}</span>
   </div>)}
  </section>}
 </div>
 </Pop>
}

export function Season({p,play,update,portrait}:Actions){
 const [modal,show]=useState<'level'|'album'|null>(null)
 const month=calendar().month,level=makeLevel('season'),rank=Math.floor(p.xp/tierXp)
 const {points,earned,next}=badgeProgress(p)
 return <div className="split season">
 <section className="panel challenge"><h2>{seasons[month]}</h2>
 <span className="row"><Clock/>{p.season} · 每月更新</span>
 <div className="row center"><Icon name="crown" size={116}/><h2>Lv. {rank}</h2></div>
 <Progress value={p.xp} max={passXpCap}/><span>赛季经验　{p.xp} / {passXpCap}</span>
 <button className="btn albumLink" aria-haspopup="dialog" onClick={()=>show('album')}>
  <Icon name={next?.icon??'crown'} size={50}/>
  <span>年轮徽章 {earned.length} / {seasonBadges.length}<small>{p.xp<passXpCap?'满级后收集':next?next.name+' · '+points+' / '+next.need:'本月已集齐'}</small></span>
  <ChevronRight/>
 </button>
 <p>本月远征 · {mods[month]}　{modInfo[month]}。战斗、收获和任务都能获得经验。</p>
 <button className="gold" onClick={()=>show('level')}><Icon name="swords"/>赛季远征</button>
 </section>
 <section className="panel taskList">
 <div className="row between"><h2>赛季通行证</h2><button className="btn" disabled={p.pass||p.gems<28} onClick={()=>update(s=>{if(s.pass||s.gems<28)return false;s.gems-=28;s.pass=true},'本月星辉奖励已开启')}>{p.pass?<><Check/>星辉已开启</>:<>开启星辉<Icon name="crystal"/>28</>}</button></div>
 <p>免费每级 100 金币和 5 幻晶。星辉每级额外赠送 1 件道具，仅用游戏内幻晶兑换。</p>
 <div className="scroll">{Array.from({length:passLevels},(_,i)=>{
 const tier=i+1,done=p.claims.includes('pass'+p.season+'-'+tier),bonus=p.claims.includes('bonus'+p.season+'-'+tier)
 return <div key={i} className="listItem"><strong>Lv. {tier}</strong>
 <span className="row grow"><Icon name="coin"/>100 <Icon name="crystal"/>5</span>
 <button className="btn" disabled={rank<tier||done} onClick={()=>{if(update(d=>claimPass(d,tier),'免费奖励已领取'))audio.play('claim')}}>{done?'已领取':'免费领取'}</button>
 <button className="btn" disabled={!p.pass||rank<tier||bonus} onClick={()=>update(d=>claimBonus(d,tier),'星辉道具已入背包')}><Icon name={goods[i%3].icon}/>{!p.pass?<Lock/>:bonus?'已领取':'星辉'}</button>
 </div>})}</div>
 </section>
 {modal==='level'&&<Pop title="赛季远征" wide close={()=>show(null)}><LevelInfo level={level} portrait={portrait}/><button className="gold centerBtn" onClick={()=>play(level)}>进入战场</button></Pop>}
 {modal==='album'&&<BadgeAlbum p={p} close={()=>show(null)}/>}
 </div>
}
