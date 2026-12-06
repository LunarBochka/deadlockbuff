import './Topbar.css';
import useTopbarmicroprofiles from './Topbar_magic';
import TopbarPlayerLink from './Topbar_card';
import Search from './Search';

//жопа
type TopbarProps = {
  onSearch: (query: string) => void;
  onHome: () => void;
};

function Topbar({ onSearch, onHome }: TopbarProps) {
  const { bratva, loading, error, ids: IDs } = useTopbarmicroprofiles();

  return (
    <header className="topbar" aria-label="Верхняя панель">
      <button
        className="topbar-home-logo"
        type="button"
        aria-label="На главную"
        title="На главную"
        onClick={onHome}
      >
        <span aria-hidden="true">D</span>
      </button>
      {loading && (
        <div className="topbar-players">
          {IDs.map((id) => (
            <div key={id} className="topbar-player-link topbar-player-link--skeleton" />
          ))}
        </div>
      )}

      {error && <span className="topbar-error">⚠ {error}</span>}

      {!loading && !error && (
        <div className="topbar-players">
          {bratva.map((player, i) => (
            <TopbarPlayerLink
              key={IDs[i]}
              player={player}
              accountId={IDs[i]}
              onSearch={onSearch}
            />
          ))}
        </div>
      )}
      <Search
        onSearch={onSearch}
        placeholder="ID или ник игрока"
      />
    </header>
  );
}

export default Topbar;