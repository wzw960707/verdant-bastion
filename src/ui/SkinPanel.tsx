import {useState,type CSSProperties} from 'react'
import {Check,RefreshCw} from 'lucide-react'
import {guards} from '../game/content'
import {evolutions,pathsFor} from '../game/evolution'
import {skinNames} from '../game/profile'
import {buyGuardSkin,equipGuardSkin,skinsFor,skinForGuard} from '../game/skins'
import {Icon,Pop,Portrait,type Actions} from './common'
import './skins.css'

type Props=Pick<Actions,'p'|'update'>&{id:number;close:()=>void}
export function SkinPanel({id,p,update,close}:Props){
 const worn=p.guardSkins.equipped[id]
 const [preview,select]=useState(worn)
 const [pose,cycle]=useState(0)
 const paths=pathsFor(id),form=paths[pose-1]
 const skin=skinForGuard(id,preview)
 const owned=!skin||p.guardSkins.unlocked.includes(skin.id)
 const price=!owned&&skin?skin.price:0
 const recruited=p.levels[id]>0
 const active=worn===preview
 const name=skin?.name??skinNames[p.skin]
 const locked=!recruited?'尚未招募':!owned&&!price?'达到 '+skin!.level+' 级解锁':
  price>p.gems?'还差 '+(price-p.gems)+' 晶石':''
 const action=locked||(active?'已穿戴':price?price+' 晶石购买并穿戴':preview?'穿戴':'恢复全队配色')
 function apply(){
  if(locked||active)return
  update(next=>{
   if(price&&preview&&!buyGuardSkin(next,id,preview))return false
   return equipGuardSkin(next,id,preview)
  })
 }
 return <Pop title={guards[id].name+' · 专属皮肤'} close={close} wide>
  <div className="wardrobe" style={{'--dye':skin?.colors[1]??guards[id].theme} as CSSProperties}>
   <div className="skinStage">
    <div className="skinDisplay"><Portrait id={id} profile={p} skinId={preview} form={form} size={275}/></div>
    {paths.length>0&&<button className="btn skinPose" onClick={()=>cycle((pose+1)%(paths.length+1))}
     aria-label="切换进化预览"><RefreshCw/>{form?evolutions[form].name:'预览进化'}</button>}
   </div>
   <div className="skinControls">
    <div className="skinTitle" aria-live="polite"><strong>{name}</strong>
     <span>{skin?.rarity??'全队'}</span><span><Icon name="crystal" size={27}/>{p.gems}</span>
    </div>
    <div className="skinChoices" role="group" aria-label="可预览皮肤">
     {[null,...skinsFor(id)].map(s=>{
      const key=s?.id??null,selected=key===preview
      const status=!s?'全队配色':p.guardSkins.unlocked.includes(s.id)?s.rarity:
       s.price?s.price+' 晶石':s.level===1?'招募解锁':s.level+' 级解锁'
      return <button key={key??'team'} aria-pressed={selected} onClick={()=>select(key)}
       style={{'--dye':s?.colors[1]??guards[id].theme} as CSSProperties}>
       <Portrait id={id} profile={p} skinId={key} size={85}/>
       <span><b>{s?.name??'跟随全队'}</b><small>{status}</small></span>
       {worn===key&&<Check aria-label="当前穿戴"/>}
      </button>
     })}
    </div>
    <span className="skinHint">仅改变外观，进化后保留专属配色。</span>
    <button className="gold skinApply" disabled={active||!!locked} onClick={apply}>{action}</button>
   </div>
  </div>
 </Pop>
}
