// Показывает уничтоженные цели и события мид-босса
import {
  asRecord,
  asRecords,
  formatMatchTime,
  getNumber,
  getText,
} from '../matchFormatters';
import type { MatchRecord } from '../types';

type ObjectivesSectionProps = {
  metadata: MatchRecord;
  players: MatchRecord[];
  accountId: string;
};

function getObjectiveLabel(objective: MatchRecord) {
  const objectiveId = getNumber(objective, 'team_objective_id', 'objective_id');
  if (objectiveId !== null) {
    if (objectiveId === 0) return 'Ядро базы';
    if (objectiveId >= 1 && objectiveId <= 4) return `Страж — линия ${objectiveId}`;
    if (objectiveId >= 5 && objectiveId <= 8) return `Шагоход — линия ${objectiveId - 4}`;
    if (objectiveId === 9) return 'Патрон';
    if (objectiveId === 10 || objectiveId === 11) return `Святилище ${objectiveId - 9}`;
    if (objectiveId >= 12 && objectiveId <= 15) {
      return `Страж базы — линия ${objectiveId - 11}`;
    }
    return 'Объект на карте';
  }

  const objectiveName = getText(objective, 'objective_name', 'name', 'team_objective_id');
  if (!objectiveName) return 'Объект на карте';
  const laneObjective = objectiveName.match(/(?:Tier1|Tier2|BarrackBoss)_?Lane_?(\d+)/i);
  if (laneObjective) {
    const lane = Number(laneObjective[1]);
    if (/Tier1/i.test(objectiveName)) return `Страж — линия ${lane}`;
    if (/Tier2/i.test(objectiveName)) return `Шагоход — линия ${lane}`;
    return `Страж базы — линия ${lane}`;
  }
  if (/TitanShieldGenerator_?1/i.test(objectiveName)) return 'Святилище 1';
  if (/TitanShieldGenerator_?2/i.test(objectiveName)) return 'Святилище 2';
  if (/^Core$/i.test(objectiveName)) return 'Ядро базы';
  if (/^Titan$/i.test(objectiveName)) return 'Патрон';
  return Number.isNaN(Number(objectiveName)) ? objectiveName : 'Объект на карте';
}

function getTeamLabel(team: number | null, playerTeam: number | null) {
  if (team === null) return 'Сторона неизвестна';
  if (playerTeam !== null) {
    return team === playerTeam ? 'Ваша команда' : 'Соперники';
  }
  if (team === 0) return 'Сторона A';
  if (team === 1) return 'Сторона B';
  return 'Сторона неизвестна';
}

function ObjectivesSection({ metadata, players, accountId }: ObjectivesSectionProps) {
  const matchInfo = asRecord(metadata.match_info);
  const selectedAccountId = Number(accountId);
  const playerTeam = getNumber(
    players.find((player) => getNumber(player, 'account_id') === selectedAccountId),
    'team',
    'player_team',
  );
  const objectives = asRecords(metadata.objectives ?? matchInfo?.objectives)
    .map((objective) => ({
      objective,
      time: getNumber(objective, 'destroyed_time_s', 'time_s', 'game_time_s'),
    }))
    .filter((entry) => entry.time !== null && entry.time > 0)
    .sort((left, right) => (left.time ?? 0) - (right.time ?? 0));
  const midBoss = asRecords(metadata.mid_boss ?? matchInfo?.mid_boss)
    .map((boss) => ({
      boss,
      time: getNumber(boss, 'destroyed_time_s', 'game_time_s', 'time_s', 'killed_time_s'),
    }))
    .filter((entry) => entry.time !== null && entry.time > 0);
  const events = [
    ...objectives.map(({ objective, time }) => ({
      key: `objective-${getText(objective, 'team_objective_id', 'objective_id')}-${time}`,
      time: time ?? 0,
      label: getObjectiveLabel(objective),
      detail: `Уничтожили: ${getTeamLabel(getNumber(objective, 'team', 'team_id'), playerTeam)}`,
      type: 'objective',
    })),
    ...midBoss.map(({ boss, time }, index) => ({
      key: `boss-${index}`,
      time: time ?? 0,
      label: 'Мид-босс убит',
      detail: `Усиление забрали: ${getTeamLabel(getNumber(boss, 'team_claimed', 'team'), playerTeam)}`,
      type: 'boss',
    })),
  ].sort((left, right) => left.time - right.time);

  return (
    <section className="match-info-section">
      <div className="match-info-section-heading">
        <div>
          <span className="player-section-label">Карта</span>
          <h4>Цели и мид-босс</h4>
          <p className="match-info-section-description">
            Какие объекты уничтожили и кто забрал усиление мид-босса.
          </p>
        </div>
      </div>
      {events.length > 0 ? (
        <div className="match-objective-timeline">
          {events.map((event) => (
            <div
              className={`match-objective-event ${event.type === 'boss' ? 'is-boss' : ''}`}
              key={event.key}
            >
              <time>{formatMatchTime(event.time)}</time>
              <strong>{event.label}</strong>
              <span>{event.detail}</span>
            </div>
          ))}
        </div>
      ) : <p className="match-info-muted">Цели или мид-босс не записаны.</p>}
    </section>
  );
}

export default ObjectivesSection;
