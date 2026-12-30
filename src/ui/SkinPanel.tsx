import {useState,type CSSProperties} from 'react'
import {Check,Palette,RefreshCw} from 'lucide-react'
import {guards} from '../game/content'
import {evolutions,pathsFor} from '../game/evolution'
import {buyGuardSkin,dyesFor,equipGuardSkin,guardColors,motifNames,previewGuardSkin,skinForGuard,skinsFor} from '../game/skins'
import {Icon,Pop,Portrait,type Actions} from './common'
import './skins.css'

type Props=Pick<Actions,'p'|'update'>&{id:number;close:()=>void}
export function SkinPanel({id,p,update,close}:Props){
 const worn=p.guardSkins.equipped[id]
 const wornSkin=skinForGuard(id,worn)
 const [preview,select]=useState(worn)
 const [dyeMode,setDyeMode]=useState(!!wornSkin?.dye)
 const [pose,cycle]=useState(0)
 const paths=pathsFor(id),form=paths[pose-1]
 const {style,price,active,locked,requirement,missing}=previewGuardSkin(p,id,preview)!
 const skin='guard' in style?style:undefined
 const base=skin?.dye?skinForGuard(id,skin.dye.baseId):skin
 const dyes=base?dyesFor(base.id):[]
 const choices=dyeMode&&base?[base,...dyes]:skinsFor(id)
 const dye='colors' in style?style.colors[1]:style.id?style.swatch:guards[id].theme
 const action=locked||(active?'已穿戴':price?price+' 晶石购买并穿戴':preview?'穿戴':'恢复原色')
 const scope=skin?.dye?'仅此皮肤':skin?'守卫专属':'全员共享'
 const hint=price&&!requirement&&missing?'售价 '+price+' 晶石 · 首次通关、节日活动、任务或温室可获得晶石':
  price&&!locked?scope+' · 永久解锁，购买后余 '+(p.gems-price)+' 晶石':
  !skin?'配色全员共享，专属皮肤可单独染色。':
  dyeMode?'本款染色 '+dyes.filter(d=>p.guardSkins.unlocked.includes(d.id)).length+'/'+dyes.length+' · 解锁后可免费切换。':
  '皮肤仅改变外观'+(paths.length>0?'，进化后保留':'')+'。'
 function toggleDyes(){
  // Leaving the dye grid must dismiss an unpurchased colour preview.
  if(dyeMode&&base)select(wornSkin?.dye?.baseId===base.id?worn:base.id)
  setDyeMode(!dyeMode)
 }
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
        aria-pressed={preview===color.id} onClick={()=>{setDyeMode(false);select(color.id)}}>
        <span style={{backgroundColor:color.swatch}}>{current?<Check/>:paid?color.price:null}</span>
        {color.label}
       </button>
      })}
     </div>
    </div>
   </div>
   <div className="skinControls">
    <div className="skinTitle" aria-live="polite"><strong>{base?.name??style.name}</strong>
     <span>{skin?(skin.dye?.label??motifNames[skin.motif])+' · '+skin.rarity:'基础配色'}</span>
     <span aria-label={'晶石余额 '+p.gems}><Icon name="crystal" size={27}/>{p.gems}</span>
    </div>
    <div className="skinChoices" role="group" aria-label={dyeMode?'可预览染色':'可预览皮肤'}>
     {choices.map(s=>{
      const choice=!dyeMode&&wornSkin?.dye?.baseId===s.id?wornSkin:s
      const status=p.guardSkins.unlocked.includes(s.id)?s.dye?'已解锁':choice.dye?'已染色':s.rarity:
       s.price?s.price+' 晶石':s.level===1?'招募解锁':s.level+' 级解锁'
      return <button key={s.id} aria-pressed={choice.id===preview} onClick={()=>select(choice.id)}
       style={{'--dye':choice.colors[1]} as CSSProperties}>
       <Portrait id={id} skinId={choice.id} size={92}/>
       <span><b>{dyeMode?s.dye?.label??'原版':s.name}</b><small>{status}</small></span>
       {worn===choice.id&&<Check aria-label="当前穿戴"/>}
      </button>
     })}
    </div>
    <span className="skinHint" aria-live="polite">{hint}</span>
    <div className="skinFooter">
     {base&&<button className="btn skinDye" onClick={toggleDyes}>
      <Palette/>{dyeMode?'返回皮肤':'染色'}</button>}
     <button className="gold skinApply" disabled={active||!!locked} onClick={apply}>{action}</button>
    </div>
   </div>
  </div>
 </Pop>
}
