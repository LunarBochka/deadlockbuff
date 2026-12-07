import { useState, type KeyboardEvent } from 'react';
import { deadlockApi } from './API_request';
import type { SteamSearchProfile } from './API_types';

type SearchProps = {
  onSearch: (query: string) => void;
  placeholder?: string;
};

function Search({ onSearch, placeholder = 'Поиск...' }: SearchProps) {
  const [value, setValue] = useState(''); //хранит введенный текст
  const [results, setResults] = useState<SteamSearchProfile[]>([]); //список найденных игроков
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleKeyDown = async (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setResults([]);
      setError(null);
      return;
    }

    if (event.key !== 'Enter') return;

    event.preventDefault();   //предотвращает стандартное поведение клавиши ЭНТЕР (Enter)
    const query = value.trim();
    if (!query || loading) return;

    if (/^\d+$/.test(query)) { // проверка на запрос только цифр. Выражение ^\d+$ означает «одна или больше цифр от начала до конца строки
      onSearch(query);
      return;
    }

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const { data } = await deadlockApi.get<SteamSearchProfile[]>('/v1/players/steam-search', {
        params: {
          search_query: query,
          limit: 25, // лимит в выпадающем списке
          min_matches_played_last_30d: 0,
          matches_played_weight: 0,
        },
      });
      setResults(data); //сохраняет профили игроков в состояние results                                                         фыангпцфнвпфгнцвпрфгшрыв
      if (data.length === 0) setError('Игроки с таким ником не найдены'); //если API вернул пустой массив, выводит:
    } catch (searchError) { // ашибачка
      console.error('Ошибка поиска игрока:', searchError);
      setError('Не удалось выполнить поиск. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="player-search">
      <span className="player-search-icon" aria-hidden="true">⌕</span>
      <input 
        type="search"
        role="combobox"
        aria-label="Поиск игрока по ID или нику"
        aria-autocomplete="list"
        value={value}
        disabled={loading}  // блокирует поле ввода во время загрузки
        onChange={(event) => {
          setValue(event.target.value);
          setResults([]);
          setError(null);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-expanded={results.length > 0 || loading || error !== null}
        aria-controls="player-search-results"
      />
      {(loading || error || results.length > 0) && ( // в зависимости от состояния отображает либо сообщение о загрузке, либо ошибку, либо список результатов
        <div className="player-search-results" id="player-search-results" role="listbox">
          {loading && <div className="player-search-message">Ищем игроков...</div>}
          {error && <div className="player-search-message">{error}</div>}
          {results.map((player) => (
            <button
              key={player.account_id} //для реакта дан ключ чтобы он мог обновлять список 
              className="player-search-result"
              type="button"
              role="option"
              aria-selected="false"
              onClick={() => {
                setResults([]);
                onSearch(String(player.account_id)); // передает id
              }}
            >
              <img src={player.avatarfull} alt="" />
              <span>{player.personaname}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Search;