import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import {
  apiLogin,
  apiLogout,
  apiMe,
  apiRegister,
  apiUpdateSteamId,
  AuthUser,
  clearLegacyRefreshToken,
} from './auth_request';

jest.mock('./auth_request', () => ({
  apiLogin: jest.fn(),
  apiLogout: jest.fn(),
  apiMe: jest.fn(),
  apiRegister: jest.fn(),
  apiUpdateSteamId: jest.fn(),
  clearLegacyRefreshToken: jest.fn(),
}));

const initialUser: AuthUser = {
  id: 'user-1',
  email: 'player@example.com',
  steamId: null,
};

function AuthProbe() {
  const { user, isLoading, login, register, updateSteamId, logout } = useAuth();

  return (
    <div>
      <span data-testid="user">{user?.email ?? 'signed-out'}</span>
      <span data-testid="steam-id">{user?.steamId ?? 'no-steam-id'}</span>
      <span data-testid="loading">{String(isLoading)}</span>
      <button onClick={() => void login('player@example.com', 'password')}>Login</button>
      <button onClick={() => void register('player@example.com', 'password', '12345678')}>
        Register
      </button>
      <button onClick={() => void updateSteamId('12345678')}>Update Steam ID</button>
      <button onClick={() => void logout()}>Logout</button>
    </div>
  );
}

function renderAuthProvider() {
  return render(
    <AuthProvider>
      <AuthProbe />
    </AuthProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(apiMe).mockRejectedValue(new Error('No active session'));
});

it('restores a user session on startup and clears the legacy token', async () => {
  jest.mocked(apiMe).mockResolvedValue({ user: initialUser });

  renderAuthProvider();

  expect(await screen.findByText(initialUser.email)).toBeInTheDocument();
  expect(screen.getByTestId('loading')).toHaveTextContent('false');
  expect(clearLegacyRefreshToken).toHaveBeenCalledTimes(1);
});

it('finishes loading without a user when session restoration fails', async () => {
  renderAuthProvider();

  await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
  expect(screen.getByTestId('user')).toHaveTextContent('signed-out');
});

it('sets the authenticated user after login', async () => {
  jest.mocked(apiLogin).mockResolvedValue({ user: initialUser });
  renderAuthProvider();

  fireEvent.click(await screen.findByRole('button', { name: 'Login' }));

  expect(await screen.findByText(initialUser.email)).toBeInTheDocument();
  expect(apiLogin).toHaveBeenCalledWith('player@example.com', 'password');
});

it('sends the Steam ID and sets the user after registration', async () => {
  jest.mocked(apiRegister).mockResolvedValue({ user: initialUser });
  renderAuthProvider();

  fireEvent.click(await screen.findByRole('button', { name: 'Register' }));

  expect(await screen.findByText(initialUser.email)).toBeInTheDocument();
  expect(apiRegister).toHaveBeenCalledWith('player@example.com', 'password', '12345678');
});

it('updates the user after saving a Steam ID', async () => {
  const updatedUser = { ...initialUser, steamId: '12345678' };
  jest.mocked(apiMe).mockResolvedValue({ user: initialUser });
  jest.mocked(apiUpdateSteamId).mockResolvedValue({ user: updatedUser });
  renderAuthProvider();

  fireEvent.click(await screen.findByRole('button', { name: 'Update Steam ID' }));

  await waitFor(() => expect(apiUpdateSteamId).toHaveBeenCalledWith('12345678'));
  expect(screen.getByTestId('steam-id')).toHaveTextContent(updatedUser.steamId ?? '');
});

it('clears local authentication even when logout API fails', async () => {
  jest.mocked(apiMe).mockResolvedValue({ user: initialUser });
  jest.mocked(apiLogout).mockRejectedValue(new Error('Server unavailable'));
  renderAuthProvider();

  fireEvent.click(await screen.findByRole('button', { name: 'Logout' }));

  expect(await screen.findByText('signed-out')).toBeInTheDocument();
  expect(apiLogout).toHaveBeenCalledTimes(1);
});

it('clears the user when a forced logout event is dispatched', async () => {
  jest.mocked(apiMe).mockResolvedValue({ user: initialUser });
  renderAuthProvider();
  await screen.findByText(initialUser.email);

  fireEvent(window, new CustomEvent('auth:logout'));

  expect(await screen.findByText('signed-out')).toBeInTheDocument();
});
