import {useEffect,useState} from 'react'
import {Check,Clock,Gift,Lock,Sparkles} from 'lucide-react'
import {audio} from '../audio/sound'
import {claim,claimPass,claimBonus,buy,skinNames,tasks,crops,grow} from '../game/profile'
import {goods,relics,seasons,mods,modInfo} from '../game/content'
import {makeLevel,calendar} from '../game/levels'
import {Icon,Portrait,Progress,type Actions,type Page,LevelInfo,Pop} from './common'
import type {IconName} from '../art/items'
export function Quests({p,update}:Actions){
 const [type,pick]=useState(0)
 const list=tasks(p,type)
 const done=(id:string)=>p.claims.includes(id)
 const completed=list.filter(t=>done(t.id)).length
 const ready=list.filter(t=>!done(t.id)&&t.value>=t.need)
 return <div className="split tasks">
 <section className="panel challenge"><Icon name="flag" size={155}/><h2>守望委托</h2>
 {['每日任务','每周任务','成就收藏'].map((title,i)=><button className={type===i?'gold':'btn'} key={i} onClick={()=>pick(i)}>{title}</button>)}
 <p>{['本地时间午夜更新','周一开启下一期任务','记录守种人的成长历程'][type]}</p>
 <span>已领取 {completed} / {list.length}</span></section>
 <section className="panel taskList">
 <div className="row between"><h2>{['今日委托','本周委托','永久成就'][type]}</h2><button className="btn" disabled={!ready.length} onClick={()=>{
 update(s=>{ready.forEach(t=>claim(s,type,t.id))},'已领取全部可用奖励');audio.play('claim')
 }}><Gift/>全部领取</button></div>
 <p>完成每项任务还可获得 30 赛季经验。</p>
 <div className="scroll">{list.map(t=><div className="listItem" key={t.id}>
 <Icon name={type===2?'star':'book'} size={68}/>
 <div className="grow"><div className="row between"><strong>{t.name}</strong>{Math.min(t.value,t.need)} / {t.need}</div><Progress value={t.value} max={t.need}/><div className="row"><Icon name="coin"/>{t.coins}<Icon name="crystal"/>{t.gems}</div></div>
 <button className="gold" disabled={done(t.id)||t.value<t.need} onClick={()=>{if(update(d=>claim(d,type,t.id),'已领取 '+t.coins+' 金币和 '+t.gems+' 幻晶'))audio.play('claim')}}>{done(t.id)?'已领取':t.value>=t.need?'领取':'进行中'}</button>
 </div>)}</div>
 </section></div>
}
export function Season({p,play,update}:Actions){
 const [modal,show]=useState(false)
 const month=calendar().month,level=makeLevel('season'),rank=Math.min(20,Math.floor(p.xp/100))
 return <div className="split season">
 <section className="panel challenge"><h2>{seasons[month]}</h2>
 <span className="row"><Clock/>{p.season} · 每月更新</span>
 <div className="row center"><Icon name="crown" size={162}/><h2>Lv. {rank}</h2></div>
 <Progress value={p.xp} max={2000}/><span>赛季经验　{p.xp} / 2000</span>
 <p>本月远征 · {mods[month]}　{modInfo[month]}。参加任意战斗、完成任务或在温室收获，均可推进通行证。</p>
 <button className="gold" onClick={()=>show(true)}><Icon name="swords"/>赛季远征</button>
 </section>
 <section className="panel taskList">
 <div className="row between"><h2>赛季通行证</h2><button className="btn" disabled={p.pass||p.gems<28} onClick={()=>update(s=>{if(s.pass||s.gems<28)return false;s.gems-=28;s.pass=true},'本月星辉奖励已开启')}>{p.pass?<><Check/>星辉已开启</>:<>开启星辉<Icon name="crystal"/>28</>}</button></div>
 <p>免费每级 100 金币和 5 幻晶。星辉每级额外赠送 1 件道具，仅用游戏内幻晶兑换。</p>
 <div className="scroll">{Array.from({length:20},(_,i)=>{
 const tier=i+1,done=p.claims.includes('pass'+p.season+'-'+tier),bonus=p.claims.includes('bonus'+p.season+'-'+tier)
 return <div key={i} className="listItem"><strong>Lv. {tier}</strong>
 <span className="row grow"><Icon name="coin"/>100 <Icon name="crystal"/>5</span>
 <button className="btn" disabled={rank<tier||done} onClick={()=>{if(update(d=>claimPass(d,tier),'免费奖励已领取'))audio.play('claim')}}>{done?'已领取':'免费领取'}</button>
 <button className="btn" disabled={!p.pass||rank<tier||bonus} onClick={()=>update(d=>claimBonus(d,tier),'星辉道具已入背包')}><Icon name={goods[i%3].icon}/>{!p.pass?<Lock/>:bonus?'已领取':'星辉'}</button>
 </div>})}</div>
 </section>
 {modal&&<Pop title="赛季远征" wide close={()=>show(false)}><LevelInfo level={level}/><button className="gold centerBtn" onClick={()=>play(level)}>进入战场</button></Pop>}
 </div>
}
export function Garden({p,update}:Actions){
 const [seed,plant]=useState(0),[now,time]=useState(Date.now)
 useEffect(()=>{const t=setInterval(()=>time(Date.now()),1000);return ()=>clearInterval(t)},[])
 return <section className="panel garden">
 <div className="row between"><h2>星舟温室</h2><div className="row"><Icon name="leaf"/>月华肥 × {p.bag[2]}　累计收获 {p.harvest}</div></div>
 <p>选择种子后在空花圃种下，离线也能生长。每次收获增加 10 赛季经验。</p>
 <div className="tabs">{crops.map((c,i)=><button key={c.name} onClick={()=>plant(i)} className={i===seed?'active':''}><Icon name={c.icon}/>{c.name}　{c.time/60} 分钟　产出 × {c.amount}</button>)}</div>
 <div className="plots">{p.plots.map((v,i)=>{
 const crop=crops[v?.crop??seed]
 const remain=v?Math.max(0,Math.ceil((v.time+crop.time*1000-now)/1000)):0
 return <div className="plot" key={i}>
 <div className="plant"><Icon name={v&&!remain?crop.icon:'seed'} size={v?166:108}/></div>
 <h3>{v?crop.name:'空花圃'} · {i+1}</h3>
 <span>{remain?Math.floor(remain/60)+' 分 '+remain%60+' 秒':v?'已成熟':'等待播种'}</span>
 <button className={remain?'btn':'gold'} disabled={!!remain&&!p.bag[2]} onClick={()=>{
 update(s=>grow(s,i,seed,Date.now(),remain>0),v?'收获 '+crop.name+'，奖励已入账':'已种下 '+crop.name);time(Date.now())
 }}>{v?remain?'用月华肥催熟并收获':'收获':'种下'+crop.name}</button>
 </div>
 })}</div>
 </section>
}
export function Store({p,update,shop,go}:Actions&{shop:boolean;go:(x:Page)=>void}){
 const [tab,choose]=useState(0)
 const items=tab===0?goods:relics
 return <section className="panel store">
 <div className="row between"><div className="tabs">{['补给道具','圣物','守卫外观'].map((t,i)=><button key={i} className={tab===i?'active':''} onClick={()=>choose(i)}>{t}</button>)}</div>
 <button className="btn" onClick={()=>go(shop?'bag':'shop')}><Icon name={shop?'bag':'chest'}/>{shop?'查看背包':'前往商店'}</button></div>
 <p>{tab===2?'外观改变场上守卫配色，不影响战斗属性。':shop?'使用战斗与任务获得的金币购买物品。':tab===1?'此处展示未装备的圣物。进入守卫殿堂可装备或卸下。':'在战斗中点击灵露图标使用补给，月华肥可用于温室。'}</p>
 <div className="wares">
 {tab===2?skinNames.map((name,i)=>{
 const owned=i===0||p.skins.includes(i),inUse=p.skin===i
 return <div className="ware" key={name}><div style={{filter:'hue-rotate('+[0,-38,94,206][i]+'deg)'}}><Portrait id={0} size={191}/></div>
 <h3>{name}</h3><p>{owned?'已拥有':'未解锁'}</p>
 <button className="gold" disabled={inUse||!owned&&p.gems<35} onClick={()=>update(s=>{if(!owned)return buy(s,'skin',i);s.skin=i},'已应用 '+name)}>{inUse?'使用中':owned?'使用':<><Icon name="crystal"/>35 兑换</>}</button></div>
 }):items.map((it,i)=>{
 const count=tab?p.relics[i]:p.bag[i]
 return <div key={it.name} className="ware">
 <Icon name={it.icon as IconName} size={147}/><h3>{it.name} × {count}</h3><p>{it.desc}</p>
 {shop?<button className="gold" disabled={p.coins<it.price} onClick={()=>{if(update(s=>buy(s,tab?'relic':'item',i),it.name+' 已入背包'))audio.play('claim')}}><Icon name="coin"/>{it.price} 购买</button>:
 <button className="btn" onClick={()=>go(tab?'team':i===2?'garden':'story')}><Sparkles/>{tab?'前往装备':i===2?'前往温室':'前往战役'}</button>}
 </div>})}
 </div>
 </section>
}

