// Сравнивает нанесённый игроками урон на диаграмме
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  asRecord,
  asRecords,
  formatMatchNumber,
  getLatestSnapshot,
  getNumber,
  getPlayerName,
  getPlayerSlot,
} from '../matchFormatters';
import type { MatchRecord } from '../types';

type DamageSectionProps = {
  players: MatchRecord[];
  metadata: MatchRecord;
};

function DamageSection({ players, metadata }: DamageSectionProps) {
  const matrix = asRecord(metadata.damage_matrix);
  const dealers = asRecords(matrix?.damage_dealers);
  const sourceDetails = asRecords(matrix?.source_details);
  const damageBySlot = new Map<number, number>();

  dealers.forEach((dealer) => {
    const slot = getNumber(dealer, 'dealer_player_slot', 'player_slot', 'dealer_slot');
    if (slot === null) return;
    let total = 0;
    const sources = asRecords(dealer.damage_sources);
    const entries = sources.length > 0 ? sources : [dealer];
    entries.forEach((source) => {
      const sourceIndex = getNumber(source, 'source_details_index');
      const sourceInfo = sourceIndex === null ? null : sourceDetails[sourceIndex];
      const statType = getNumber(sourceInfo, 'stat_type');
      if (statType !== null && statType !== 0) return;
      const damage = source.damage;
      if (Array.isArray(damage)) {
        const values = damage.filter((value): value is number =>
          typeof value === 'number' && Number.isFinite(value));
        total += values.length > 0 ? values[values.length - 1] : 0;
      } else if (typeof damage === 'number' && Number.isFinite(damage)) {
        total += damage;
      }
    });
    damageBySlot.set(slot, total);
  });

  const data = players.map((player, index) => {
    const slot = getPlayerSlot(player, index);
    return {
      name: getPlayerName(player, index),
      damage: damageBySlot.get(slot)
        ?? getNumber(getLatestSnapshot(player), 'player_damage', 'damage')
        ?? getNumber(player, 'player_damage', 'damage')
        ?? 0,
    };
  });
  const hasMatrixData = data.some((entry) => entry.damage > 0);

  return (
    <section className="match-info-section">
      <div className="match-info-section-heading">
        <div>
          <span className="player-section-label">Урон</span>
          <h4>Урон по игрокам</h4>
        </div>
        <span className="match-info-muted">{hasMatrixData ? 'Матрица урона' : 'Данные игрока'}</span>
      </div>
      {hasMatrixData ? (
        <div className="match-chart">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} margin={{ top: 8, right: 6, bottom: 4, left: 0 }}>
              <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--text-strong)', fontSize: 8 }}
                interval="preserveStartEnd"
                angle={-20}
                textAnchor="end"
                height={58}
              />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 10 }} />
              <Tooltip
                contentStyle={{ background: 'var(--panel)', border: '1px solid var(--line)' }}
                formatter={(value) => formatMatchNumber(Number(value ?? 0))}
              />
              <Bar dataKey="damage" name="Урон" fill="var(--chart-damage)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : <p className="match-info-muted">Нет данных о нанесённом уроне.</p>}
    </section>
  );
}

export default DamageSection;
