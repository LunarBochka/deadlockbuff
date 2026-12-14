import toTopbars from './API_workers/API_topbar';
import useAPIprofile from './API_request';

const IDs: string[] = ["1170349783", "1794460896", "78273817"];

function useTopbarmicroprofiles(extraId?: string | null) {
    const normalizedExtraId = extraId?.trim() || null;
    const visibleIds = normalizedExtraId
      ? Array.from(new Set([...IDs, normalizedExtraId]))
      : IDs;
    const accountId = visibleIds.join(',');
    const { players, loading, error } = useAPIprofile(accountId);
    const extraProfileRequest = useAPIprofile(normalizedExtraId ?? undefined);
    const player = toTopbars(players);
    const extraPlayer = toTopbars(extraProfileRequest.players);

  const byId = new Map(
    player.map((p) => [String(p.account_id), p])
    );
  extraPlayer.forEach((profile) => {
    byId.set(String(profile.account_id), profile);
  });
    
  const bratva = visibleIds.map((id) => byId.get(String(id)) ?? null)
    return {
      bratva,
      loading: loading || extraProfileRequest.loading,
      error,
      ids: visibleIds,
    }
}

export default useTopbarmicroprofiles;
// максим нихуя себе магия.
