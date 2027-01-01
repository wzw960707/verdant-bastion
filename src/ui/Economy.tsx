import {appearanceFor} from '../game/skins'
import {SkinPanel} from './SkinPanel'
import {describeBonuses,relicGemPrices,relicRarities,relics,relicSetIds,relicSets,skillBonuses,type RelicId,type RelicSetId} from '../game/relics'
import {RelicBuyButton} from './RelicBuyButton'
import {squadBonuses} from '../game/loadout'
import {useState} from 'react'
import {Sparkles} from 'lucide-react'
import {audio} from '../audio/sound'
import {buy,itemLimit,type Profile} from '../game/profile'
import {goods,guards} from '../game/content'
import {Icon,Portrait,type Actions,type Page} from './common'
import './supplies.css'

type RelicShelfProps={p:Profile;shop:boolean;onBuy:(id:RelicId)=>void;openRelic:(id?:RelicId)=>void}

function RelicShelf({p,shop,onBuy,openRelic}:RelicShelfProps){
 const [setId,selectSet]=useState<RelicSetId>('oath')
 const {team:bonuses,sets}=squadBonuses(p)
 const set=relicSets[setId],progress=sets.find(s=>s.id===setId)!
 return <>
 <div className="row between relicToolbar">
  <label>套装 <select aria-label="秘宝套装" value={setId} onChange={e=>selectSet(e.target.value as RelicSetId)}>
   {relicSetIds.map(id=><option key={id} value={id}>{relicSets[id].name}</option>)}
  </select></label>
  <p>{shop?`除金币外，史诗另需 ${relicGemPrices[2]} 晶石，传说另需 ${relicGemPrices[3]} 晶石。`:'库存仅含未装备的秘宝，可在秘宝阁更换装备。'}</p>
 </div>
 <div className="wares relicWares">
 {relics.filter(item=>item.setId===setId).map(item=>
  <div key={item.id} className="ware">
   <Icon name={item.icon} size={90}/>
   <div className="relicCaption"><h3>{item.name}</h3><span>{relicRarities[item.tier]} · 库存 {p.relicState.bag[item.id]??0}</span></div>
   <p>{item.desc}</p>
   {shop?<RelicBuyButton className="gold" item={item} state={p.relicState} coins={p.coins} gems={p.gems} bonuses={bonuses} onBuy={onBuy}/>:
    <button className="btn" onClick={()=>openRelic(item.id)}><Sparkles/>{p.relicState.bag[item.id]?'前往装备':'查看详情'}</button>}
  </div>)}
 <div className="ware">
  <Icon name="book" size={90}/><div className="relicCaption"><h3>{set.name}</h3><span>出战 {progress.count} 件</span></div>
  <p>{progress.four?'已激活 4 件':progress.two?'出战 4 件':'出战 2 件'} · {describeBonuses(progress.two?set.four:set.two).join('、')}</p>
  <button className="btn" onClick={()=>openRelic()}>前往秘宝阁</button>
 </div>
 </div>
 </>
}

export function Store({p,update,shop,go,onBuy,openRelic}:Actions&RelicShelfProps&{go:(x:Page)=>void}){
 const [tab,choose]=useState(0)
 const [guard,showSkins]=useState<number|null>(null)
 return <section className="panel store">
 <div className="row between"><div className="tabs">{['补给道具','星辉秘宝','守卫外观'].map((t,i)=><button key={i} className={tab===i?'active':''} onClick={()=>choose(i)}>{t}</button>)}</div>
 <button className="btn" onClick={()=>go(shop?'bag':'shop')}><Icon name={shop?'bag':'chest'}/>{shop?'查看背包':'前往商店'}</button></div>
 {tab===1?<RelicShelf p={p} shop={shop} onBuy={onBuy} openRelic={openRelic}/>:<>
 <p>{tab===2?'选择一名出战守卫试穿皮肤或配色。其他守卫可在守卫殿堂换装。':
 (shop?'金币购买后存入背包。':'')+'点击战场的灵露图标使用补给，月华肥在温室使用。'}</p>
 <div className={'wares '+(tab===0?'supplies':'')}>
 {tab===2?p.team.map(id=>
 <div className="ware" key={id}><Portrait id={id} profile={p} size={152}/>
 <h3>{guards[id].name}</h3><p>{appearanceFor(id,p.guardSkins.equipped[id])?.name}</p>
 <button className="gold" aria-haspopup="dialog" aria-label={guards[id].name+'换装'} onClick={()=>showSkins(id)}>换装</button></div>
 ):goods.map((it,i)=>{
 const count=p.bag[i],price=it.price
 const full=count>=itemLimit
 const garden=it.effect==='fertilizer'
 const desc=it.effect==='bottle'?`战斗中补充 ${skillBonuses(squadBonuses(p).team).bottle} 灵露`:it.desc
 return <div key={it.name} className="ware">
 <Icon name={it.icon} size={147}/><h3>{it.name} <span>× {count}</span></h3><p>{desc}</p>
 {shop?<button className="gold" disabled={full||p.coins<price} aria-label={full?it.name+' 库存已满':`购买${it.name}，${price} 金币`}
  onClick={()=>{if(update(s=>buy(s,'item',i),it.name+' 已入背包'))audio.play('claim')}}>
  {full?'库存已满':<><Icon name="coin"/>{price} 购买</>}</button>:
 <button className="btn" onClick={()=>go(!count?'shop':garden?'garden':'worlds')}><Sparkles/>{!count?'去购买':garden?'前往温室':'前往战役'}</button>}
 </div>})}
 </div>
 </>}
 {guard!==null&&<SkinPanel key={guard} id={guard} p={p} update={update} close={()=>showSkins(null)}/>}
 </section>
}
