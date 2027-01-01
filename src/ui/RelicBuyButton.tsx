import { previewRelicPurchase, type Bonuses, type Relic, type RelicId, type RelicState } from '../game/relics'
import { Icon } from './PictureParts'
import './relic-buy.css'

type Props = {
  item: Relic
  state: RelicState
  coins: number
  gems: number
  bonuses: Bonuses
  onBuy: (id: RelicId) => void
  className: string
}

export function RelicBuyButton({ item, state, coins, gems, bonuses, onBuy, className }: Props) {
  const { cost, missing, full, canBuy } = previewRelicPurchase(state, item, { coins, gems }, bonuses)
  const shortage = [missing.coins && missing.coins + ' 金币', missing.gems && missing.gems + ' 晶石']
    .filter(Boolean).join('、')
  const price = cost.coins + ' 金币' + (cost.gems ? ' + ' + cost.gems + ' 晶石' : '')
  const reason = full ? '库存已满' : shortage ? '还差 ' + shortage : ''
  return <button type="button" className={className + ' relicBuy'} disabled={!canBuy}
    aria-label={'购买' + item.name + '，' + price + (reason ? '，' + reason : '')}
    onClick={() => onBuy(item.id)}>
    <span title="金币">
      {typeof document === 'undefined' ? '金币' : <Icon name="coin"/>}
      {cost.coins}{cost.coins < item.price && <s>{item.price}</s>}
    </span>
    {cost.gems > 0 && <span title="晶石">
      {typeof document === 'undefined' ? '晶石' : <Icon name="crystal"/>}
      {cost.gems}
    </span>}
    {reason ? <small>{reason}</small> : '购买'}
  </button>
}
