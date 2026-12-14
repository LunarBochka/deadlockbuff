Жизнь - это как рюкзак, нагруженный пивом: чем больше пьёшь, тем легче идти.
&&
Жизнь - как смета-а-а-а-а-а-а-ана, жизнь - как перин-и-и-и-и-ина
теле2 мтс меганфокс

npm install

## Структура сайта

- **React-приложение (`src/`)** — главная страница, поиск игроков и маршрутизация.
- **Компоненты (`src/components/`)** — верхняя панель, карточки и страницы статистики игрока и матча.
- **Авторизация (`src/auth_client/`)** — формы входа и регистрации, состояние пользователя и запросы к серверу.
- **Сервер (`src/auth/`)** — API авторизации на Express; Prisma работает с локальной SQLite-базой.
- **Игровые данные** — профили и статистика загружаются из Deadlock API.

## Описание файлов TypeScript

### `src/`

Точка входа и общие стили приложения.

| Файл | Описание |
|---|---|
| `react-app-env.d.ts` | Типы окружения React-приложения |

### `src/auth_client/`

Клиентская авторизация: формы, состояние и запросы к API.

| Файл | Описание |
|---|---|
| `AuthContext.tsx` | Состояние и методы авторизации |
| `Auth_button.tsx` | Меню аккаунта пользователя |
| `Loginform.tsx` | Форма входа пользователя |
| `Modal.tsx` | Универсальное модальное окно |
| `ProtectedRoute.tsx` | Защищённый маршрут авторизации |
| `Registerform.tsx` | Форма регистрации пользователя |
| `auth_modal.tsx` | Модальное окно авторизации |
| `auth_request.ts` | HTTP-запросы авторизации |
| `schema.ts` | Схемы проверки форм |

### `src/components/`

Компоненты интерфейса и загрузка игровых данных.

| Файл | Описание |
|---|---|
| `API_request.ts` | HTTP-запросы к игровому API |
| `API_types.ts` | Типы данных API |
| `API_workers/API_playerstats.ts` | Загрузка статистики игрока |
| `API_workers/API_steaminfo.ts` | Преобразование профилей Steam |
| `API_workers/API_topbar.ts` | Подготовка профилей панели |
| `Card_draw.tsx` | Создание карточек профилей |
| `HomePage.tsx` | Главная страница поиска |
| `PlayerPage.tsx` | Страница профиля игрока |
| `PlayerStats.ts` | Типы статистики игрока |
| `PlayerStatsPanel.tsx` | Панель статистики игрока |
| `Search.tsx` | Поиск игроков |
| `Topbar.tsx` | Верхняя панель сайта |
| `Topbar_card.tsx` | Карточка профиля панели |
| `Topbar_magic.ts` | Загрузка профилей панели |
| `card_render.tsx` | Карточка профиля игрока |
| `player-stats/HeroIcon.tsx` | Иконка героя |
| `player-stats/MatchHistory.tsx` | История матчей игрока |
| `player-stats/PlayerRank.tsx` | Ранг игрока |
| `player-stats/PlayerRelations.tsx` | Совместные игроки и противники |
| `player-stats/TopHeroes.tsx` | Часто используемые герои |
| `player-stats/formatters.ts` | Форматирование статистики |
| `player-stats/Match-info/MatchInfo.tsx` | Данные страницы матча |
| `player-stats/Match-info/MatchInfoSections.tsx` | Секции подробностей матча |
| `player-stats/Match-info/MatchPage.tsx` | Страница матча игрока |
| `player-stats/Match-info/Scoreboard.tsx` | Таблица игроков матча |
| `player-stats/Match-info/matchFormatters.ts` | Форматирование данных матча |
| `player-stats/Match-info/types.ts` | Типы данных матча |
| `player-stats/Match-info/sections/AwardStats.tsx` | Награды и достижения матча |
| `player-stats/Match-info/sections/DamageSection.tsx` | Статистика урона матча |
| `player-stats/Match-info/sections/DeathsSection.tsx` | Данные смертей игроков |
| `player-stats/Match-info/sections/ItemTimeline.tsx` | История предметов игроков |
| `player-stats/Match-info/sections/NetWorthSection.tsx` | График ценности игроков |
| `player-stats/Match-info/sections/ObjectivesSection.tsx` | Цели и объекты матча |

## ER-диаграмма базы данных

```mermaid
erDiagram
    User ||--o{ Session : owns

    User {
        String id PK
        String email UK
        String passwordHash
        String steamId
        DateTime createdAt
    }

    Session {
        String id PK
        String userId FK
        String refreshTokenHash
        String familyId
        DateTime expiresAt
        DateTime revokedAt
    }
```

`steamId` и `revokedAt` — необязательные поля. В `Session` индексированы `userId` и `familyId`.
