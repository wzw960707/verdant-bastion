import {badgeProgress,seasonGain,type Profile} from '../game/profile'

export function experienceHint(p:Profile,source:string,amount:number){
 const {xp,badgeXp}=seasonGain(p,amount)
 if(xp&&badgeXp)return source+'可得 '+xp+' 赛季经验和 '+badgeXp+' 徽章经验。'
 if(xp)return source+'可得 '+xp+' 赛季经验，满级后转为徽章经验。'
 const {points,next}=badgeProgress(p)
 if(!next)return '本月年轮徽章已集齐。'
 return source+'可得 '+badgeXp+' 徽章经验，距「'+next.name+'」还差 '+(next.need-points)+'。'
}
