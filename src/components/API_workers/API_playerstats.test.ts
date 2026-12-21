import { getRelationProfileIds } from './API_playerstats';
import type { EnemyStatEntry, MateStatEntry } from '../PlayerStats';

it('requests profiles only for displayed relation entries and removes duplicate IDs', () => {
  const mates: MateStatEntry[] = Array.from({ length: 7 }, (_, index) => ({
    mate_id: index + 1,
    matches_played: 10 - index,
    wins: 5,
  }));
  const enemies: EnemyStatEntry[] = [5, 8, 9, 10, 11, 12].map((enemy_id) => ({
    enemy_id,
    matches_played: 10,
    wins: 5,
  }));

  expect(getRelationProfileIds(mates, enemies)).toEqual([1, 2, 3, 4, 5, 8, 9, 10, 11]);
});
