import type { HeroAsset } from '../../PlayerStats';

export type MatchRecord = Record<string, unknown>;

export type ItemAsset = MatchRecord & {
  id?: number;
  name?: string;
};

export type MatchInfoProps = {
  accountId: string;
  matchId: number;
  heroesById: ReadonlyMap<number, HeroAsset>;
};

export type MatchSectionsProps = {
  accountId: string;
  metadata: MatchRecord;
  players: MatchRecord[];
  heroesById: ReadonlyMap<number, HeroAsset>;
  itemsById: ReadonlyMap<number, ItemAsset>;
};
