import './Topbar.css';
import useTopbarmicroprofiles from './Topbar_magic';
import TopbarPlayerLink from './Topbar_card';
import Search from './Search';
import { AuthButton } from '../auth_client/Auth_button';
import { AuthProvider } from '../auth_client/AuthContext';
//жопа
type TopbarProps = {
  onSearch: (query: string) => void;
  onHome: () => void;
  isLightTheme: boolean;
  onToggleTheme: () => void;
};

function Topbar({ onSearch, onHome, isLightTheme, onToggleTheme }: TopbarProps) {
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
            <AuthProvider>
            <AuthButton/>
            </AuthProvider>
        </div>
      )}
      <Search
        onSearch={onSearch}
        placeholder="ID или ник игрока"
      />
            <button
        className="theme-toggle"
        type="button"
        aria-label={isLightTheme ? 'Включить тёмную тему' : 'Включить светлую тему'}
        aria-pressed={isLightTheme}
        title={isLightTheme ? 'Тёмная тема' : 'Светлая тема'}
        onClick={onToggleTheme}
      >
        <span aria-hidden="true">{isLightTheme ? '☾' : '☀'}</span>
      </button>
    </header>
    
  );
}

export default Topbar;