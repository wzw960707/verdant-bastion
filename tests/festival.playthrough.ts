import {eventDefinitions} from '../src/game/content'
import {playFestival} from './festivalScenario'

for(const i of eventDefinitions.keys()){
 const run=playFestival(i)
 console.log(run.kind,run.seconds,'seconds, hp',run.hp,'mastery at',run.masteryTime.toFixed(1),'wave',run.masteryWave,'tokens',run.tokens)
}
