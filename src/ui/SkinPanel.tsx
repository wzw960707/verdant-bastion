import {useState,type CSSProperties} from 'react'
import {Check,Lock,RefreshCw} from 'lucide-react'
import {guards} from '../game/content'
import {evolutions,pathsFor} from '../game/evolution'
import {appearanceFor,buyGuardSkin,equipGuardSkin,guardColors,motifNames,skinsFor} from '../game/skins'
import {Icon,Pop,Portrait,type Actions} from './common'
import './skins.css'

type Props=Pick<Actions,'p'|'update'>&{id:number;close:()=>void}
export function SkinPanel({id,p,update,close}:Props){
 const worn=p.guardSkins.equipped[id]
 const [preview,select]=useState(worn)
 const [pose,cycle]=useState(0)
 const paths=pathsFor(id),form=paths[pose-1]
 const style=appearanceFor(id,preview)!
 const owned=preview===null||p.guardSkins.unlocked.includes(preview)
 const price=owned?0:style.price
 const recruited=p.levels[id]>0
 const active=worn===preview
 const dye='colors' in style?style.colors[1]:style.id?style.swatch:guards[id].theme
 const locked=!recruited?'尚未招募':!owned&&!price&&'level' in style?'达到 '+style.level+' 级解锁':
  price>p.gems?'还差 '+(price-p.gems)+' 晶石':''
 const action=locked||(active?'已穿戴':price?price+' 晶石购买并穿戴':preview?'穿戴':'恢复原色')
 function apply(){
  if(locked||active)return
  update(next=>{
   if(price&&preview&&!buyGuardSkin(next,id,preview))return false
   return equipGuardSkin(next,id,preview)
  })
 }
 return <Pop title={guards[id].name+' · 专属皮肤'} close={close} wide>
  <div className="wardrobe" style={{'--dye':dye} as CSSProperties}>
   <div className="skinStage">
    <div className="skinDisplay"><Portrait id={id} skinId={preview} form={form} size={275}/></div>
    <div className="skinActions">
     {paths.length>0&&<button className="btn skinPose" onClick={()=>cycle((pose+1)%(paths.length+1))}
      aria-label="切换进化预览"><RefreshCw/>{form?evolutions[form].name:'预览进化'}</button>}
     <div className="skinColors" role="group" aria-label="可预览配色">
      {guardColors.map(color=>{
       const current=worn===color.id
       const paid=color.id!==null&&!p.guardSkins.unlocked.includes(color.id)
       return <button key={color.name} title={color.name} aria-label={color.name}
        aria-description={current?'当前穿戴':paid?color.price+' 晶石':'已解锁'}
        aria-pressed={preview===color.id} onClick={()=>select(color.id)}>
        <span style={{backgroundColor:color.swatch}}>{current?<Check/>:paid?<Lock/>:null}</span>
        {color.label}
       </button>
      })}
     </div>
    </div>
   </div>
   <div className="skinControls">
    <div className="skinTitle" aria-live="polite"><strong>{style.name}</strong>
     <span>{'motif' in style?motifNames[style.motif]+' · '+style.rarity:'基础配色'}</span>
     <span><Icon name="crystal" size={27}/>{p.gems}</span>
    </div>
    <div className="skinChoices" role="group" aria-label="可预览皮肤">
     {skinsFor(id).map(s=>{
      const status=p.guardSkins.unlocked.includes(s.id)?s.rarity:
       s.price?s.price+' 晶石':s.level===1?'招募解锁':s.level+' 级解锁'
      return <button key={s.id} aria-pressed={s.id===preview} onClick={()=>select(s.id)}
       style={{'--dye':s.colors[1]} as CSSProperties}>
       <Portrait id={id} skinId={s.id} size={92}/>
       <span><b>{s.name}</b><small>{status}</small></span>
       {worn===s.id&&<Check aria-label="当前穿戴"/>}
      </button>
     })}
    </div>
    <span className="skinHint">{'hue' in style?'配色只需解锁一次，每位守卫可单独穿戴。':
     '皮肤仅改变外观'+(paths.length>0?'，进化后保留':'')+'。'}</span>
    <button className="gold skinApply" disabled={active||!!locked} onClick={apply}>{action}</button>
   </div>
  </div>
 </Pop>
}
