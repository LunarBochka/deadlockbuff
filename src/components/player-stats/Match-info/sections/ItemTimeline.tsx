// Показывает покупки игроков по времени матча
import type { HeroAsset } from '../../../PlayerStats';
import HeroIcon from '../../HeroIcon';
import {
  asRecords,
  formatMatchTime,
  getItemImage,
  getNumber,
  getPlayerName,
  getPlayerSlot,
  getText,
} from '../matchFormatters';
import type { ItemAsset, MatchRecord } from '../types';

type ItemTimelineProps = {
  players: MatchRecord[];
  heroesById: ReadonlyMap<number, HeroAsset>;
  itemsById: ReadonlyMap<number, ItemAsset>;
};

function ItemTimeline({ players, heroesById, itemsById }: ItemTimelineProps) {
  const lanes = players.map((player, index) => {
    const heroId = getNumber(player, 'hero_id');
    const hero = heroId === null ? undefined : heroesById.get(heroId);
    const purchases = asRecords(player.items)
      .map((purchase) => ({
        purchase,
        itemId: getNumber(purchase, 'item_id', 'id'),
        time: getNumber(purchase, 'time_s', 'game_time_s', 'purchase_time_s', 'timestamp_s'),
      }))
      .filter((purchase) =>
        purchase.itemId !== null && itemsById.get(purchase.itemId)?.type !== 'ability')
      .sort((left, right) => (left.time ?? 0) - (right.time ?? 0));

    return { player, index, hero, purchases };
  });

  return (
    <section className="match-info-section">
      <div className="match-info-section-heading">
        <div>
          <span className="player-section-label">Покупки</span>
          <h4>Таймлайн предметов</h4>
        </div>
      </div>
      {lanes.some((lane) => lane.purchases.length > 0) ? (
        <div className="match-item-timeline">
          {lanes.filter((lane) => lane.purchases.length > 0).map((lane) => (
            <div className="match-item-lane" key={getPlayerSlot(lane.player, lane.index)}>
              <div className="match-item-lane-player">
                <HeroIcon hero={lane.hero} />
                <span>{getPlayerName(lane.player, lane.index)}</span>
              </div>
              <div className="match-item-events">
                {lane.purchases.map(({ purchase, itemId, time }, index) => {
                  if (itemId === null) return null;
                  const item = itemsById.get(itemId);
                  const image = getItemImage(item);
                  const itemName = item?.name
                    || getText(purchase, 'item_name', 'name')
                    || `Предмет ${itemId}`;
                  return (
                    <div
                      className="match-item-event"
                      key={`${itemId}-${time ?? index}-${index}`}
                      title={itemName}
                    >
                      {image ? (
                        <img src={image} alt="" />
                      ) : <span className="match-item-placeholder">◇</span>}
                      <span className="match-item-event-time">
                        {time === null ? '—' : formatMatchTime(time)}
                      </span>
                      <span className="match-item-event-name">{itemName}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : <p className="match-info-muted">Данные о покупках отсутствуют.</p>}
    </section>
  );
}

export default ItemTimeline;
