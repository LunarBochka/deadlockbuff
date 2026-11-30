// Показывает дополнительную статистику каждого игрока
import {
  formatMatchNumber,
  getLatestSnapshot,
  getNumber,
  getPlayerName,
  getPlayerSlot,
} from '../matchFormatters';
import type { MatchRecord } from '../types';

type AwardStatsProps = {
  players: MatchRecord[];
};

const AWARD_STATS: Array<{ key: string; label: string }> = [
  { key: 'player_damage', label: 'Урон игрокам' },
  { key: 'player_damage_taken', label: 'Получено урона' },
  { key: 'creep_damage', label: 'Урон крипам' },
  { key: 'neutral_damage', label: 'Урон нейтралам' },
  { key: 'boss_damage', label: 'Урон боссам' },
  { key: 'healing', label: 'Лечение' },
  { key: 'crates_broken', label: 'Ящики' },
  { key: 'last_hits', label: 'Добивания' },
  { key: 'denies', label: 'Денаи' },
];

function AwardStats({ players }: AwardStatsProps) {
  const rows = players.map((player, index) => {
    const snapshot = getLatestSnapshot(player);
    const values = AWARD_STATS.map(({ key, label }) => ({
      key,
      label,
      value: getNumber(snapshot, key) ?? getNumber(player, key),
    })).filter((stat) => stat.value !== null);
    return { player, index, values };
  }).filter((row) => row.values.length > 0);

  return (
    <section className="match-info-section">
      <div className="match-info-section-heading">
        <div>
          <span className="player-section-label">Награды</span>
          <h4>Дополнительная статистика</h4>
        </div>
      </div>
      {rows.length > 0 ? (
        <div className="match-award-grid">
          {rows.map((row) => (
            <div className="match-award-card" key={getPlayerSlot(row.player, row.index)}>
              <strong>{getPlayerName(row.player, row.index)}</strong>
              <div>
                {row.values.map((stat) => (
                  <span key={stat.key}>
                    <small>{stat.label}</small>
                    <b>{formatMatchNumber(stat.value ?? 0)}</b>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : <p className="match-info-muted">Дополнительная статистика отсутствует.</p>}
    </section>
  );
}

export default AwardStats;
