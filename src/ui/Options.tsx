import {useRef,useState} from 'react'
import {Download,Upload,History,ArrowRight,ChevronRight,Volume2,Music2,FileJson,Copy,Check} from 'lucide-react'
import {balanceSnapshot} from '../game/balanceSnapshot'
import {BACKUP,decode,type Profile} from '../game/profile'
import {DRAFT_SECONDS,type Battle} from '../game/battle'
import {campaignAffinity,standardAffinity,warningSeconds} from '../game/disaster'
import {bellDewPerLevel,markSeconds,mineRoot,refundPercent,relayMultiplier} from '../game/skills'
import {elements,matchup} from '../game/content'
import {Icon,El,Pop,Portrait,type Actions} from './common'
import './options.css'

type Snapshot=ReturnType<typeof balanceSnapshot>

function BalanceDialog({snapshot,back}:{snapshot:Snapshot;back:()=>void}){
 const {battle,resources}=snapshot
 const level=battle?.level
 const text=JSON.stringify(snapshot,null,2)
 const preview=useRef<HTMLTextAreaElement>(null)
 const [status,setStatus]=useState<'idle'|'copying'|'copied'|'manual'>('idle')
 async function copy(){
  // Keep focus inside Pop while the browser asks for clipboard access.
  if(status==='copying')return
  setStatus('copying')
  try{
   await navigator.clipboard.writeText(text)
   setStatus('copied')
  }catch{
   // Non-secure contexts may have no Clipboard API. Keep the selection
   // available for the native copy menu if the legacy command is denied too.
   const field=preview.current
   if(!field)return
   field.focus({preventScroll:true})
   field.select()
   try{
    if(document.execCommand('copy')){setStatus('copied');return}
   }catch{ /* manual copy remains available */ }
   setStatus('manual')
  }
 }
 return <Pop title="调试信息 · 平衡快照" close={back} wide>
  <div className="balanceOverview">
   <strong>{level?[...new Set([level.label,level.name])].join('　'):'家园 · 当前无对局'}</strong>
   <span>{battle?'第 '+battle.wave+' / '+(battle.totalWaves??'∞')+' 波':snapshot.team.length+' 位出战守卫'}</span>
  </div>
  <div className="balanceMetrics">
   {battle?<><span>树心 {battle.hp}</span><span>灵露 {Math.floor(battle.energy)}</span><span>击退 {battle.kills}</span><span>漏怪 {battle.escaped}</span></>:
    <><span><Icon name="coin"/>金币 {resources.coins}</span><span><Icon name="crystal"/>幻晶 {resources.gems}</span><span><Icon name="prismStones"/>彩石 {resources.prismStones}</span></>}
  </div>
  <textarea ref={preview} className="balanceJson" readOnly spellCheck={false} aria-label="平衡快照 JSON" value={text}/>
  <div className="balanceStatus" role="status">
   {status==='manual'?'已选中全文，请长按复制':
    status==='copied'?'已复制完整 JSON 快照':status==='copying'?'正在复制…':'仅含游戏数据，不能用于恢复存档'}
  </div>
  <div className="row center balanceActions">
   <button className="btn" onClick={back}>返回设置</button>
   <button className="gold" onClick={copy} aria-disabled={status==='copying'}>
    {status==='copied'?<Check/>:<Copy/>}一键复制
   </button>
  </div>
 </Pop>
}

export function Preferences({p,battle,update,restore,toast,close,saveError}:Actions&{battle:Battle|null;saveError:string;restore:(s:Profile)=>void;close:()=>void}){
 const [next,setNext]=useState<Profile>()
 const [snapshot,setSnapshot]=useState<Snapshot>()
 const picker=useRef<HTMLInputElement>(null)
 function offer(raw:string|null){
 try{
 if(!raw){toast('尚无可用备份');return}
 setNext(decode(raw))
 }catch{toast('存档不完整或版本不兼容，原进度已保留')}
 }
 function exportFile(){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}))
 link.download='翠境守望-'+p.day+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
 if(snapshot)return <BalanceDialog snapshot={snapshot} back={()=>setSnapshot(undefined)}/>
 if(next)return <Pop title="确认恢复进度" close={()=>setNext(undefined)}><p>存档日期 {next.day}　通关 {next.worldStars.filter(Boolean).length} 关　累计击退 {next.kills}</p><p>恢复将替换当前本地进度并离开本局。</p><div className="row center"><button className="btn" onClick={()=>setNext(undefined)}>取消</button><button className="gold" onClick={()=>restore(next)}>确认恢复</button></div></Pop>
 return <Pop title="游戏设置" close={close} wide>
 <div className="preferences">
 <div className="options">
 {(['music','sound'] as const).map(k=><label key={k}>{k==='music'?<Music2/>:<Volume2/>}{k==='music'?'背景音乐':'游戏音效'}
 <input type="range" min={0} max={100} value={Math.round(p.settings[k]*100)} onChange={e=>update(s=>{s.settings[k]=+e.target.value/100})}/><strong>{Math.round(p.settings[k]*100)}%</strong></label>)}
 {(['effects','guide'] as const).map(k=><label key={k}>{k==='effects'?'环境粒子与动态光效':'备战引导'}<button className={'switch '+(p.settings[k]?'on':'')} role="switch" aria-checked={p.settings[k]} onClick={()=>update(s=>{s.settings[k]=!s.settings[k]})}><i/></button></label>)}
 <button className="btn balanceOpen" onClick={()=>setSnapshot(balanceSnapshot(p,battle))}>
  <FileJson/>调试信息 / 导出平衡快照<ChevronRight/>
 </button>
 </div>
 <div className="savePanel">
 <h3>本地存档</h3>
 {saveError?<p role="alert"><strong>本页进度尚未保存。{saveError}</strong></p>:<p>进度自动保存在此浏览器。更换设备或清理网站数据前，请导出存档。</p>}
 <input hidden ref={picker} type="file" accept=".json,application/json" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value=''
 if(f)try{if(f.size>4e6)throw Error();offer(await f.text())}catch{toast('存档读取失败')}
 }}/>
 <div className="row center saveActions"><button className="btn" onClick={exportFile}><Download/>导出存档</button><button className="btn" onClick={()=>picker.current?.click()}><Upload/>导入存档</button>
 <button className="btn" onClick={()=>{try{offer(localStorage.getItem(BACKUP))}catch{toast('无法读取备份')}}}><History/>恢复上一份</button></div>
 </div></div>
 </Pop>
}
export function Guide({battle,close}:{battle:Battle|null;close:()=>void}){
 const s=battle?.build.stacks
 const affinity=battle?.disaster.theme??campaignAffinity
 const [i,set]=useState(0)
 return <Pop title={['守种人的第一战','五脉相克','守护树心'][i]} close={close} wide>
 <div className="guideBody">
 {i===0?<><div className="row center guideArt"><Portrait id={1}/><Icon name="dew" size={66}/><ArrowRight/><Portrait id={0}/><Icon name="swords" size={72}/><Portrait id={64} enemy/></div>
 <p>运送记忆的星舟坠毁了。失去方向的潮群正朝最后一颗树心涌来。初始可带两位守卫出战，在守卫殿堂可免费换人，或用晶石逐个解锁至六个出战位。</p>
 <p><strong>先布阵，再开战。</strong> 选中守卫后可连续点格部署，也可以拖动卡牌。灵露不足时卡牌保持选中，攒够后再点格子即可。再次轻点选中的卡牌可取消。敌人不阻挡部署，岩石、断层、浮岛间隙和已有守卫的格子不能放。日铃灵持续产出灵露，芽弓手守住一条战线，岩木卫挡在前方。</p>
 <p><strong>留意灾害预警。</strong> 红框标记的格子将在 {warningSeconds} 秒后受袭。点「回收」可连续回收守卫，再点一次取消。查看天气、关卡规则和战斗指南时战斗继续。</p>
 <p><strong>点场上守卫升级。</strong> 先取消手牌或技能选择，再点守卫查看战斗等级与下次费用。备战和波次中都能连续升级，费用逐级增加。日铃灵每升一级，每次基础产露增加 {bellDewPerLevel} 点。等级随守卫保留到离场，换波或进化不会重置。</p>
 <p>点击守卫或敌人可以查看技能。点进化再选高亮守卫，点击路线或按 1 至 3 立即进化。方向键切换焦点，回车选取。护送古树不能升级、进化或回收。日铃灵每次产露蓄力一次。赤伞菇引爆后退场，定身 {mineRoot(s)} 秒，进化后引爆即施放终技。回收按部署、升级和进化的实付总额计算，备战全额返还，战斗返还 {battle?.combatRefund??refundPercent(s)}%。</p></>:i===1?<><div className="row center cycle">{elements.map((e,j)=><span className="row" key={e}><El el={j}/><ArrowRight/></span>)}<El el={0}/></div>
 <p><strong>根据关卡情报选卡。</strong> 每关契合两种元素，其他元素仅保留 {affinity.offThemePercent}% 攻击力。卡面显示计入节日规则后的攻击比例，战场上的红色数字标出不契合的攻击守卫。可在家园的守卫殿堂替换出战阵容。</p>
 <p>沿箭头攻击造成 {matchup.strong*100}% 伤害，逆向为 {Math.round((s?.adapt?matchup.adapted:affinity.weak)*100)}%。{s?.cycle&&'顺向再增伤 25%。'}不同元素在 {markSeconds(s)} 秒内接力命中会引发共鸣。日铃灵给同线无印前敌附潮，遇森印造成 24 点伤害并开启生命领域，遇雷印触发大范围导电。</p>
 <p>主线及其挑战从第 6 关起，同印减伤随波次提高{battle?.repeatResistance?'，本波为 '+Math.round(battle.repeatResistance*100)+'%':''}。有减伤时，同元素连续命中同一敌人，从第三击起剩余伤害再减半，换人或穿透都不能绕过。换元素触发反应可清除连击并额外增伤。敌人对自身元素也有抗性，建议用岩木卫挡在前排。</p>
 {!battle&&<p>以上倍率适用于主线及其挑战第 6 关起。前 5 关和独立模式中，不契合主题保留 {standardAffinity.offThemePercent}% 攻击力，逆向克制造成 {Math.round(standardAffinity.weak*100)}% 伤害。</p>}
 <div className="fact"><Icon name="star"/>普通接力追加 {Math.round((relayMultiplier(s)-1)*100)}% 伤害，烬霜震爆可{s?.shatter?'清空护盾':'削盾'}并波及邻线。</div>
 <div className="fact"><Icon name="fire"/>焰尾狐站在风眼或暗影遗迹上可触发不同反应。想引发熔岩，就把它放在与岩石同一战线的相邻草地上。</div>
 <div className="fact"><Icon name="book"/>点击战场上的天气按钮，查看地块位置与八种反应。每波第 6 秒地形会变化，活动关沿用主题机关。</div></>:<>
 <div className="row center"><Icon name="shield" size={104}/><Icon name="heart" size={90}/><Icon name="meteor" size={100}/></div>
 <p>每条战线的守誓盾能拦下首次突破。随后每名漏过的敌人会消耗一颗心，首领消耗三颗。通关、保住四颗心、零漏怪各得一星。主线限时关将零漏怪改为限时内通关，超时仍可获胜。</p>
 <p>点击左上关卡名查看目标与地形。星雨能震击九宫格，点击灵露可用背包道具。无尽模式可在暂停菜单撤离结算。</p>
 <p>首波后首次赐福三选一，此后每 2 波一次，末波直接结算。流派起点能解锁两种进化分支，选中任一分支后有机会出现传说终阶。进化保留原有效果，重复选择可叠层。</p>
 <p>轻点一张卡片即可领取赐福。各战斗倍速下都有 {DRAFT_SECONDS} 秒选卡时间，发牌时会随机标记一张非风险卡，最后 1 秒亮起绿框，到时自动领取。暂停或查看本局构筑时倒计时停止。每次波间有 4 秒整备，也可以直接迎击。</p>
 <p>随时转动手机切换横竖屏。竖屏时敌人从上方来袭，横屏时从右侧来袭。轻点右上角的倍速按钮调整战斗速度。</p></>}
 </div>
 <div className="row between guideSteps"><button className="btn" onClick={()=>i?set(i-1):close()}>{i?'上一步':'稍后再看'}</button><span>{i+1} / 3</span><button className="gold" onClick={()=>i<2?set(i+1):close()}>{i<2?'下一步':'明白了'}<ChevronRight/></button></div>
 </Pop>
}

