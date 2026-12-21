import { render } from '@testing-library/react';
import { AuthUser } from './auth_request';
import { useAuth } from './AuthContext';
import useAPIprofile from '../components/API_request';
import { RawApiProfile } from '../components/API_types';
import { AuthButton } from './Auth_button';

jest.mock('./AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../components/API_request', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('react-router-dom', () => ({
  Link: () => null,
}));

const user: AuthUser = {
  email: 'player@example.com',
  steamId: '12345678',
};

const steamProfile = {
  account_id: 12345678,
  personaname: 'Steam Player',
  avatarfull: 'https://example.com/avatar.jpg',
} as RawApiProfile;

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useAuth).mockReturnValue({
    user,
    isLoading: false,
    login: jest.fn(),
    register: jest.fn(),
    updateSteamId: jest.fn(),
    logout: jest.fn(),
  });
  jest.mocked(useAPIprofile).mockReturnValue({
    players: [steamProfile],
    loading: false,
    error: null,
  });
});

it('shows the Steam avatar matching the authenticated user Steam ID', () => {
  const { container } = render(
    <AuthButton />,
  );

  expect(jest.mocked(useAPIprofile)).toHaveBeenCalledWith(user.steamId);
  expect(container.querySelector('.auth-user-menu__summary img')).toHaveAttribute(
    'src',
    steamProfile.avatarfull,
  );
});
