import './App.css';
import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useOutletContext,
  useParams,
} from 'react-router-dom';
import Topbar from './components/Topbar';
import HomePage from './components/HomePage';
import PlayerPage from './components/PlayerPage';
import MatchPage from './components/player-stats/Match-info/MatchPage';
import { AuthProvider } from './auth_client/AuthContext';

function HomeRoute() {
  const openPlayer = useOutletContext();

  return <HomePage onSearch={openPlayer} />;
}

function PlayerRoute() {
  const { accountId } = useParams();

  return accountId ? <PlayerPage accountId={accountId} /> : null;
}

function MatchRoute() {
  const { accountId, matchId } = useParams();
  const parsedMatchId = Number(matchId);

  if (!accountId || !matchId || !Number.isSafeInteger(parsedMatchId) || parsedMatchId < 0) {
    return null;
  }

  return <MatchPage accountId={accountId} matchId={parsedMatchId} />;
}

function AppLayout() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('deadlockbuff-theme') === 'light' ? 'light' : 'dark'
  ));

  useEffect(() => {
    localStorage.setItem('deadlockbuff-theme', theme);
  }, [theme]);

  const openPlayer = (query) => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    navigate(`/player/${encodeURIComponent(trimmedQuery)}`);
  };

  const goHome = () => navigate('/');
  const goAuth = () => navigate('/login')
  
  return (
    <div className="dashboard-shell" data-theme={theme}>
      <main className="main-content">
        <AuthProvider>
          <Topbar
            onSearch={openPlayer}
            onHome={goHome}
            isLightTheme={theme === 'light'}
            onToggleTheme={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
            onAuth={goAuth}
          />
        </AuthProvider>
        <Outlet context={openPlayer} />
      </main>
      <div id="auth-modal-root" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter >
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRoute />} />
          <Route path="player/:accountId/match/:matchId" element={<MatchRoute />} />
          <Route path="player/:accountId" element={<PlayerRoute />} />
          <Route path="*" element={<HomeRoute />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
