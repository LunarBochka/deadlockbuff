// Показывает хронологию смертей и убийц игроков
import type { HeroAsset } from '../../../PlayerStats';
import HeroIcon from '../../HeroIcon';
import {
  asRecords,
  formatMatchTime,
  getNumber,
  getPlayerName,
  getPlayerSlot,
} from '../matchFormatters';
import type { MatchRecord } from '../types';

type DeathsSectionProps = {
  players: MatchRecord[];
  heroesById: ReadonlyMap<number, HeroAsset>;
};

function DeathsSection({ players, heroesById }: DeathsSectionProps) {
  const slots = new Map(players.map((player, index) => [
    getPlayerSlot(player, index),
    { player, index },
  ]));
  const deaths = players.flatMap((player, playerIndex) => {
    const heroId = getNumber(player, 'hero_id');
    return asRecords(player.death_details).map((death, deathIndex) => {
      const killerSlot = getNumber(death, 'killer_player_slot', 'attacker_player_slot');
      const killer = killerSlot === null ? undefined : slots.get(killerSlot);
      const killedHero = heroId === null ? undefined : heroesById.get(heroId);
      const killerHeroId = getNumber(killer?.player, 'hero_id');
      const killerHero = killerHeroId === null ? undefined : heroesById.get(killerHeroId);
      return {
        death,
        player,
        playerIndex,
        deathIndex,
        killedHero,
        killer,
        killerHero,
        time: getNumber(death, 'game_time_s', 'time_s', 'time_stamp_s') ?? 0,
      };
    });
  }).sort((left, right) => left.time - right.time);

  return (
    <section className="match-info-section">
      <div className="match-info-section-heading">
        <div>
          <span className="player-section-label">События</span>
          <h4>Смерти</h4>
        </div>
        <span className="match-info-muted">{deaths.length}</span>
      </div>
      {deaths.length > 0 ? (
        <div className="match-death-list">
          {deaths.map((entry) => {
            const respawn = getNumber(entry.death, 'respawn_time_s', 'respawn_s', 'respawn_time');
            return (
              <div className="match-death-event" key={`${entry.playerIndex}-${entry.deathIndex}`}>
                <time>{formatMatchTime(entry.time)}</time>
                <HeroIcon hero={entry.killedHero} />
                <span className="match-death-name">
                  {getPlayerName(entry.player, entry.playerIndex)}
                </span>
                <span className="match-death-separator">убит</span>
                {entry.killer ? (
                  <>
                    <HeroIcon hero={entry.killerHero} />
                    <span className="match-death-name">
                      {getPlayerName(entry.killer.player, entry.killer.index)}
                    </span>
                  </>
                ) : <span className="match-info-muted">неизвестный убийца</span>}
                <span className="match-death-extra">
                  {respawn !== null ? `Респавн ${formatMatchTime(respawn)}` : ''}
                </span>
              </div>
            );
          })}
        </div>
      ) : <p className="match-info-muted">Данные о смертях отсутствуют.</p>}
    </section>
  );
}

export default DeathsSection;
