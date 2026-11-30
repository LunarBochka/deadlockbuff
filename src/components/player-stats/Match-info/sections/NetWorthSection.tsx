// Строит график изменения и итоговых значений нетворса
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatMatchNumber,
  formatMatchTime,
  getLatestSnapshot,
  getNumber,
  getPlayerName,
  getPlayerSlot,
  getPlayerSnapshots,
} from '../matchFormatters';
import type { MatchRecord } from '../types';

type NetWorthSectionProps = {
  players: MatchRecord[];
};

type CurveEntry = {
  time: number;
  label: string;
  [playerKey: string]: number | string | null;
};

function NetWorthSection({ players }: NetWorthSectionProps) {
  const playerSeries = players.map((player, index) => ({
    key: `player-${getPlayerSlot(player, index)}`,
    name: getPlayerName(player, index),
    color: index % 2 === 0 ? '#b798f5' : '#55c6b0',
    snapshots: getPlayerSnapshots(player),
    player,
  }));
  const curveByTime = new Map<number, CurveEntry>();

  playerSeries.forEach((series) => {
    series.snapshots.forEach((snapshot) => {
      const time = getNumber(snapshot, 'time_stamp_s', 'timestamp_s', 'time_s');
      const netWorth = getNumber(snapshot, 'net_worth', 'networth');
      if (time === null || netWorth === null) return;
      const point = curveByTime.get(time) || { time, label: formatMatchTime(time) };
      point[series.key] = netWorth;
      curveByTime.set(time, point);
    });
  });

  const curve = Array.from(curveByTime.values()).sort((left, right) => left.time - right.time);
  const finalNetWorth = playerSeries.map((series) => {
    const latest = getLatestSnapshot(series.player);
    return {
      name: series.name,
      netWorth: getNumber(latest, 'net_worth', 'networth')
        ?? getNumber(series.player, 'net_worth', 'networth')
        ?? 0,
    };
  });

  return (
    <section className="match-info-section">
      <div className="match-info-section-heading">
        <div>
          <span className="player-section-label">Экономика</span>
          <h4>Кривая нетворса</h4>
        </div>
        <span className="match-info-muted">
          {curve.length > 0 ? 'По снимкам матча' : 'Финальные значения'}
        </span>
      </div>
      <div className="match-chart">
        <ResponsiveContainer width="100%" height={260}>
          {curve.length > 0 ? (
            <LineChart data={curve} margin={{ top: 8, right: 12, bottom: 4, left: 8 }}>
              <CartesianGrid stroke="#373044" strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fill: '#a69bb4', fontSize: 10 }} minTickGap={24} />
              <YAxis
                tick={{ fill: '#a69bb4', fontSize: 10 }}
                tickFormatter={(value: number) => `${Math.round(value / 1000)}k`}
              />
              <Tooltip
                labelStyle={{ color: '#f2edf7' }}
                contentStyle={{ background: '#1b1726', border: '1px solid #47385e' }}
                formatter={(value) => formatMatchNumber(Number(value ?? 0))}
              />
              {playerSeries.map((series) => (
                <Line
                  key={series.key}
                  dataKey={series.key}
                  name={series.name}
                  type="monotone"
                  stroke={series.color}
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              ))}
            </LineChart>
          ) : (
            <BarChart
              data={finalNetWorth}
              layout="vertical"
              margin={{ top: 8, right: 18, bottom: 4, left: 12 }}
            >
              <CartesianGrid stroke="#373044" strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fill: '#a69bb4', fontSize: 10 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={100}
                tick={{ fill: '#d7cce0', fontSize: 10 }}
              />
              <Tooltip
                contentStyle={{ background: '#1b1726', border: '1px solid #47385e' }}
                formatter={(value) => formatMatchNumber(Number(value ?? 0))}
              />
              <Bar dataKey="netWorth" name="Нетворс" fill="#b798f5" />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default NetWorthSection;
