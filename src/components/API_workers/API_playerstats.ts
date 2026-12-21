import { useEffect, useState } from 'react';
import { deadlockApi } from '../API_request';
import { RELATION_DISPLAY_LIMIT } from '../PlayerStats';
import type {
  EnemyStatEntry,
  HeroAsset,
  HeroStatEntry,
  MatchHistoryEntry,
  MateStatEntry,
  RankAsset,
  RankData,
  SteamProfileEntry,
} from '../PlayerStats';

export type PlayerStatsData = {
  rank: RankData | null;
  matches: MatchHistoryEntry[];
  heroes: HeroStatEntry[];
  mates: MateStatEntry[];
  enemies: EnemyStatEntry[];
  heroAssets: HeroAsset[];
  rankAssets: RankAsset[];
  playerProfiles: Record<number, SteamProfileEntry>;
};

const emptyData: PlayerStatsData = {
  rank: null,
  matches: [],
  heroes: [],
  mates: [],
  enemies: [],
  heroAssets: [],
  rankAssets: [],
  playerProfiles: {},
};

function getSettledData<T>(
  result: PromiseSettledResult<{ data: T }>,
  fallback: T,
): T {
  return result.status === 'fulfilled' ? result.value.data : fallback;
}

export function getRelationProfileIds(
  mates: MateStatEntry[],
  enemies: EnemyStatEntry[],
): number[] {
  return Array.from(new Set([
    ...mates.slice(0, RELATION_DISPLAY_LIMIT).map((entry) => entry.mate_id),
    ...enemies.slice(0, RELATION_DISPLAY_LIMIT).map((entry) => entry.enemy_id),
  ]));
}

function usePlayerStats(accountId: string) {
  const [data, setData] = useState<PlayerStatsData>(emptyData); //хранит загруженную статистику и по стоку используется emtyData
  const [loading, setLoading] = useState(false); 
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accountId) {
      setData(emptyData);
      setError(null);
      return;
    }

    let cancelled = false;  // флаг нужен чтобы не обновлять состояние если эффект устарел
    setLoading(true);
    setError(null);

    Promise.allSettled([   //запускает неск запросов и в отличие от promise.all ошибка одного запроса не отменяет остальные
      deadlockApi.get(`/v1/players/${encodeURIComponent(accountId)}/rank`),
      deadlockApi.get(`/v1/players/${encodeURIComponent(accountId)}/match-history`),
      deadlockApi.get('/v1/players/hero-stats', { params: { account_ids: accountId } }),
      deadlockApi.get(`/v1/players/${encodeURIComponent(accountId)}/mate-stats`, {
        params: { same_party: false },
      }),
      deadlockApi.get(`/v1/players/${encodeURIComponent(accountId)}/enemy-stats`),
      deadlockApi.get('/v1/assets/heroes'),
      deadlockApi.get('/v1/assets/ranks'),
    ])
      .then(async ([
        rankResult,
        matchesResult,
        heroesResult,
        matesResult,
        enemiesResult,
        heroAssetsResult,
        rankAssetsResult,
      ]) => {
        if (cancelled) return;

        const rank = getSettledData<RankData | null>(rankResult, null); //извлекает данные из результатов.
        const matches = getSettledData<MatchHistoryEntry[]>(matchesResult, []); //Если конкретный запрос завершился ошибкой, getSettledData подставляет безопасное значение:null
        const heroes = getSettledData<HeroStatEntry[]>(heroesResult, []);
        const mates = getSettledData<MateStatEntry[]>(matesResult, []);
        const enemies = getSettledData<EnemyStatEntry[]>(enemiesResult, []);
        const heroAssets = getSettledData<HeroAsset[]>(heroAssetsResult, []);
        const rankAssets = getSettledData<RankAsset[]>(rankAssetsResult, []);

        const relationIds = getRelationProfileIds(mates, enemies);

        let playerProfiles: Record<number, SteamProfileEntry> = {}; //массив ключ - id значение - стим профиль
        if (relationIds.length > 0) { //запрашивает профили только если список id не пуст
          try {
            const profileResponse = await deadlockApi.get('/v1/players/steam', { // запрашивает Steam-профили по списку id соединённому запятыми
              params: { account_ids: Array.from(new Set(relationIds)).join(',') },
            });
            const profiles = profileResponse.data as SteamProfileEntry[];
            playerProfiles = Object.fromEntries(profiles.map((profile) => [profile.account_id, profile])); //преобразует массив профилей в объект вида id => профиль
          } catch (profileError) {
            console.error('Не удалось загрузить профили союзников и врагов:', profileError);
          }
        }

        if (cancelled) return;

        const allFailed = [
          rankResult,
          matchesResult,
          heroesResult,
          matesResult,
          enemiesResult,
          heroAssetsResult,
          rankAssetsResult, //проверка на ошибку каждого запроса
        ].every((result) => result.status === 'rejected'); //метод every возвращает true только если условие выполнено для каждого результата
        if (allFailed) {
          setError('Не удалось загрузить статистику игрока');
        } else {
          setError(null);
        }

        setData({ //сохраняет данные
          rank,
          matches: matches.slice(0, 20),
          heroes,
          mates,
          enemies,
          heroAssets,
          rankAssets,
          playerProfiles,
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false); //отключение загрузки
      });

    return () => {
      cancelled = true;
    };
  }, [accountId]);

  return { data, loading, error }; // возврат данных
}

export default usePlayerStats;

