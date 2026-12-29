import {useMemo,useState,type ReactNode} from 'react'
import {Check,Gift,Lock,Medal,Shield,ShoppingBag,Swords,Tag,Users} from 'lucide-react'
import {type Profile} from '../game/profile'
import {
 attackGuildBoss,buyGuildItem,claimGuildBossReward,claimGuildTask,guildName,guildRaid,guildState,type GuildState
} from '../game/guild'
import {achievements,claimAchievement,equipTitle,equippedTitle,playerTitles} from '../game/achievements'
import {Icon,Portrait,Progress} from './common'
import {type IconName} from '../art/items'

export type GuildPanelProps={
 p:Profile
 /** Return false when the host rejected a transaction, matching Actions.update. */
 update?:(fn:(p:Profile)=>boolean,msg?:string)=>boolean
 toast?:(message:string)=>void
}

function icon(name:string,size=30){
 return <Icon name={name as IconName} size={size}/>
}

function ActionButton({disabled,children,onClick}:{disabled?:boolean;children:ReactNode;onClick:()=>void}){
 return <button className="gold" disabled={disabled} onClick={onClick}>{children}</button>
}

/**
 * A self-contained guild screen. It deliberately accepts the host's Profile
 * update callback instead of importing App or changing the shared navigation.
 */
export function GuildPanel({p,update,toast}:GuildPanelProps){
 const [revision,redraw]=useState(0)
 const [tab,setTab]=useState<'guild'|'achievements'|'titles'>('guild')
 const state=useMemo(()=>guildState(p),[p,revision])
 const done=(fn:(profile:Profile)=>boolean,message:string)=>{
  const ok=update?update(fn,message):fn(p)
  if(ok){redraw(n=>n+1);toast?.(message)}
  else if(!update)toast?.('当前条件未满足')
 }
 const title=equippedTitle(p)
 return <><style>{guildStyles}</style><div className="split equal guildPanel">
  <section className="panel guildHero">
   <div className="row between"><div><small className="eyebrow">本地模拟 · {p.day||'本期'}</small><h2><Users/> {guildName}</h2></div><strong>{state.contribution} 贡献</strong></div>
   <div className="tabs" role="tablist" aria-label="公会内容">
    <button className={tab==='guild'?'active':''} aria-selected={tab==='guild'} onClick={()=>setTab('guild')}>公会大厅</button>
    <button className={tab==='achievements'?'active':''} aria-selected={tab==='achievements'} onClick={()=>setTab('achievements')}>成就</button>
    <button className={tab==='titles'?'active':''} aria-selected={tab==='titles'} onClick={()=>setTab('titles')}>称号</button>
   </div>
   {tab==='guild'?<GuildOverview state={state} onAction={done}/>:tab==='achievements'?
    <AchievementList p={p} onAction={done}/>:<TitleList p={p} onAction={done}/>}
  </section>
  {tab==='guild'?<GuildSide state={state} onAction={done}/>:<AchievementSide p={p} title={title}/>}
 </div></>
}

function GuildOverview({state,onAction}:{state:GuildState;onAction:(fn:(p:Profile)=>boolean,msg:string)=>void}){
 const b=state.boss
 return <div className="guildOverview">
  <div className="panel bossCard">
   <div className="row between"><div><small>本周公会首领</small><h2>{b.monster.name}</h2></div><span className="badge">{b.defeated?'讨伐完成':'第 '+b.next?.phase+' 阶段'}</span></div>
   <div className="row center"><Portrait enemy id={b.monster.id} size={150}/><div className="grow">
    <div className="row between"><strong>首领生命</strong><span>{b.hp.toLocaleString()} / {b.maxHp.toLocaleString()}</span></div>
    <Progress value={b.hp} max={b.maxHp}/>
    <small>个人伤害 {b.personal}　协同伤害 {b.support}</small>
   </div></div>
   {b.next&&<p className="guildHint">下一击由「{b.next.ally.name}」协同，预计造成 {b.next.damage} 伤害。每次出击 +{guildRaid.contribution} 贡献。</p>}
   <ActionButton disabled={!b.attackId} onClick={()=>onAction(p=>attackGuildBoss(p,b.attackId!), '已完成公会出击')}>
    <Swords/> {b.defeated?'本周讨伐完成':b.attackId?'出击 · 讨伐 × '+b.remaining:'再击退 '+b.killsNeeded+' 名敌军可出击'}
   </ActionButton>
  </div>
  <div className="panel taskList">
   <div className="row between"><h2>公会任务</h2><span>{state.tasks.filter(t=>t.claimed).length} / {state.tasks.length}</span></div>
   {state.tasks.map(task=><div className="listItem guildTask" key={task.id}>
    <Icon name={task.period==='daily'?'sun':'moon'} size={43}/><div className="grow"><div className="row between"><b>{task.name}</b><small>{task.period==='daily'?'每日':'每周'} +{task.contribution} 贡献</small></div><small>{task.goal} · {Math.min(task.value,task.need)} / {task.need}</small><Progress value={task.value} max={task.need}/></div>
    <ActionButton disabled={!task.ready} onClick={()=>onAction(p=>claimGuildTask(p,task.id),'已领取公会贡献')}>
     {task.claimed?<Check/>:task.ready?<Gift/>:<Lock/>}{task.claimed?'已领取':task.ready?'领取':'进行中'}
    </ActionButton>
   </div>)}
  </div>
 </div>
}

function GuildSide({state,onAction}:{state:GuildState;onAction:(fn:(p:Profile)=>boolean,msg:string)=>void}){
 const b=state.boss
 return <section className="panel guildSide">
  <div className="row"><Shield/><h2>公会账房</h2></div>
  <div className="guildStat"><span>贡献余额</span><strong>{state.contribution}</strong></div>
  <div className="guildStat"><span>首领生命已削减</span><strong>{b.maxHp-b.hp} / {b.maxHp}</strong></div>
  <ActionButton disabled={!b.defeated||b.claimed} onClick={()=>onAction(p=>claimGuildBossReward(p,b.chestId),'已领取首领宝箱')}>
   <Gift/> {b.claimed?'宝箱已领取':b.defeated?'领取首领宝箱':'击败首领后领取宝箱'}
  </ActionButton>
  <h3><ShoppingBag/> 公会商店</h3>
  {state.shop.map(item=><div className="guildShopItem" key={item.id}>
   {icon(item.icon,42)}<span className="grow"><b>{item.name}</b><small>{item.desc}<br/>剩余 {item.left} · {item.cost} 贡献</small></span>
   <button className="btn" disabled={!item.available} onClick={()=>onAction(p=>buyGuildItem(p,item.id),'已兑换 '+item.name)}>兑换</button>
  </div>)}
 </section>
}

function AchievementList({p,onAction}:{p:Profile;onAction:(fn:(p:Profile)=>boolean,msg:string)=>void}){
 const list=achievements(p)
 return <div className="achievementList">{list.map(a=><div className={'listItem achievement '+(a.hidden?'secret':'')} key={a.id}>
  <span className="medallion">{a.hidden&&!a.unlocked?<Lock/>:<Medal/>}</span>
  <div className="grow"><b>{a.name}</b><small>{a.description}</small>{a.need!==null&&<Progress value={a.value??0} max={a.need}/>} {a.reward&&<small>{a.reward.coins} 金币 · {a.reward.gems} 幻晶 · 称号「{a.title}」</small>}</div>
  <ActionButton disabled={!a.unlocked||a.claimed} onClick={()=>onAction(p=>claimAchievement(p,a.id),'已领取成就奖励')}>{a.claimed?<Check/>:a.unlocked?<Gift/>:<Lock/>}{a.claimed?'已领取':a.unlocked?'领取':'未解锁'}</ActionButton>
 </div>)}</div>
}

function AchievementSide({p,title}:{p:Profile;title:ReturnType<typeof equippedTitle>}){
 const list=achievements(p),unlocked=list.filter(a=>a.unlocked).length,claimed=list.filter(a=>a.claimed).length
 return <section className="panel achievementSide"><Medal size={90}/><h2>成就长卷</h2><p>已发现 {unlocked} / {list.length}，已领取 {claimed} 项奖励。</p><div className="equippedTitle">{title?<><Tag/><b>{title.name}</b><small>当前佩戴</small></>:<><Lock/><span>领取成就后可佩戴称号</span></>}</div><p>隐藏成就会在满足条件后显现，线索会保留在成就卷轴中。</p></section>
}

function TitleList({p,onAction}:{p:Profile;onAction:(fn:(p:Profile)=>boolean,msg:string)=>void}){
 const list=playerTitles(p),active=equippedTitle(p)?.id
 if(!list.length)return <div className="emptyState"><Lock size={48}/><h3>尚无可佩戴称号</h3><p>领取隐藏或普通成就奖励，解锁第一枚称号。</p></div>
 return <div className="titleList">{list.map(t=><div className={'listItem titleCard '+(t.id===active?'active':'')} key={t.id}><Tag/><div className="grow"><b>{t.name}</b><small>来自「{t.source}」{t.hidden?' · 隐藏成就':''}</small></div><button className={t.id===active?'btn':'gold'} onClick={()=>onAction(p=>equipTitle(p,t.id===active?null:t.id),t.id===active?'已卸下称号':'已佩戴「'+t.name+'」')}>{t.id===active?'卸下':'佩戴'}</button></div>)}</div>
}

const guildStyles=`
.guildPanel{--guild-line:#b8e7af;--guild-glow:#76e3ab;gap:24px}
.guildPanel>section{gap:18px}
.guildHero{overflow:hidden}
.guildHero>.row:first-child{padding:4px 4px 10px;border-bottom:1px solid #dcb97455}
.guildHero h2,.guildSide h2{display:flex;align-items:center;gap:10px}
.guildHero h2 svg,.guildSide h2 svg{color:var(--guild-line);width:30px}
.guildPanel .eyebrow{color:var(--guild-line);font-size:14px;letter-spacing:2px}
.guildPanel .tabs{margin-top:2px}
.guildOverview{display:flex;flex-direction:column;gap:18px;min-height:0;overflow:auto;padding:2px 6px 10px 2px}
.guildOverview>*,.guildSide>*,.achievementList>*,.titleList>*{flex-shrink:0}
.guildPanel .bossCard{display:flex;flex-direction:column;gap:10px}
.bossCard{padding:24px 26px;background:radial-gradient(ellipse at 80% 0%,#dcae4b25,transparent 55%),linear-gradient(145deg,#255d4d,#102f30)}
.bossCard h2{font-size:31px}
.bossCard .row.center{gap:20px;align-items:center}
.bossCard .portrait{filter:drop-shadow(0 8px 5px #061c1db3)}
.bossCard .progress{height:17px;margin:7px 0 6px;border-color:#27453e}
.bossCard .progress i{background:linear-gradient(90deg,#ef8f4f,#e34a4f);box-shadow:0 0 11px #ff985c}
.badge{padding:5px 11px;border:1px solid #f0cc78;border-radius:20px;color:#ffe79d;background:#6b452a99;white-space:nowrap}
.guildHint{padding:9px 12px;border-left:3px solid var(--guild-line);background:#08252199;border-radius:5px;font-size:18px}
.bossCard>.gold{align-self:stretch}
.guildPanel .taskList{padding:22px 24px}
.guildTask{min-height:84px;padding:10px 0;border-bottom:1px solid #b9ddaa2b;gap:12px}
.guildTask:last-child{border-bottom:0}
.guildTask>.icon{filter:drop-shadow(0 0 6px #85efad88)}
.guildTask .progress{height:9px;margin-top:4px}
.guildTask>.gold,.guildTask>.btn{min-width:102px}
.guildSide{padding:28px 27px;overflow:auto;background:radial-gradient(ellipse at 100% 0%,#8ed96b25,transparent 52%),var(--panel)}
.guildStat{display:flex;justify-content:space-between;align-items:center;padding:13px 15px;border-radius:15px;background:#082a2680;border:1px solid #a8d99f38}
.guildStat strong{font-size:29px;color:#ffe28e}
.guildSide>.gold{width:100%}
.guildSide h3{display:flex;align-items:center;gap:8px;margin-top:8px}
.guildSide h3 svg{width:24px;color:#ffe28e}
.guildShopItem{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #b9ddaa2b}
.guildShopItem:last-child{border-bottom:0}
.guildShopItem .icon{filter:drop-shadow(0 0 5px #ffe27a66)}
.guildShopItem small{display:block;font-size:15px;line-height:1.35;color:#d6e8ce}
.guildShopItem .btn{min-height:48px;padding:5px 12px;font-size:17px}
.achievementList,.titleList{display:flex;flex-direction:column;gap:8px;overflow:auto;padding:2px 5px 10px 2px}
.achievement{gap:12px;padding:12px 8px;border:1px solid #b8d99c28;border-radius:14px;background:#082a2680}
.achievement.secret{border-color:#c79cf354;background:linear-gradient(90deg,#392d4c66,#082a2680)}
.achievement small{display:block;color:#d8e8d0;font-size:15px;line-height:1.35}
.achievement .progress{height:8px;margin:5px 0}
.achievement>.gold{min-width:108px}
.medallion{width:48px;height:48px;display:grid;place-items:center;flex:none;border-radius:50%;color:#ffdd75;background:radial-gradient(circle,#926339,#352e2a);border:2px solid #f2cf76;box-shadow:0 0 12px #f7c96b55}
.medallion svg{width:27px}
.achievement.secret .medallion{color:#d8b5ff;border-color:#c695f0;background:radial-gradient(circle,#60477c,#29253b)}
.achievementSide{align-items:center;text-align:center;justify-content:center}
.achievementSide>svg{color:#ffdb70;filter:drop-shadow(0 0 12px #ffd87299)}
.achievementSide p{max-width:360px}
.equippedTitle{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;padding:18px;border:1px solid #f2ce7455;border-radius:18px;background:linear-gradient(120deg,#66462b99,#254b4088);color:#ffe49a}
.equippedTitle b{font-size:25px}
.equippedTitle small{display:block;color:#d7e7d2}
.emptyState{display:grid;place-items:center;text-align:center;gap:8px;padding:70px 20px;color:#c9deca}
.emptyState svg{color:#d7b867}
.titleCard{gap:12px;padding:13px 12px;border:1px solid #b8d99c28;border-radius:14px;background:#082a2680}
.titleCard>svg{color:#ffe083;flex:none}
.titleCard small{display:block;color:#d6e8ce}
.titleCard.active{border-color:#f2cf76;background:linear-gradient(90deg,#6b4a2c88,#214d4588);box-shadow:0 0 15px #f2c5682b}
.titleCard .gold,.titleCard .btn{min-width:90px}
@media (max-width:1099px), (max-height:649px), (orientation:portrait){
 .guildPanel{gap:11px}
 .guildPanel>section{gap:10px}
 .guildOverview,.achievementList,.titleList{overflow:visible;padding:0}
 .bossCard,.guildPanel .taskList,.guildSide{padding:12px 11px}
 .guildTask .row{flex-wrap:wrap;gap:2px}
 .bossCard h2{font-size:18px}
 .bossCard .row.center{gap:8px}
 .bossCard .portrait{--art:82px}
 .guildHint{font-size:var(--body-size)}
 .guildTask{min-height:61px;gap:7px;padding:7px 0}
 .guildTask>.icon{--art:28px}
 .guildTask>.gold,.guildTask>.btn{min-width:67px}
 .guildShopItem small,.achievement small,.titleCard small{font-size:var(--caption-size)}
 .guildShopItem .btn,.achievement>.gold,.titleCard .gold,.titleCard .btn{min-width:62px}
 .guildStat strong{font-size:20px}
 .medallion{width:35px;height:35px}
 .medallion svg{width:20px}
 .equippedTitle b{font-size:17px}
}
` 
