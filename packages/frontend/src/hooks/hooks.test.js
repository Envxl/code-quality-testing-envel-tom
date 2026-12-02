import axios from 'axios';
import { MemoryRouter } from 'react-router-dom';

import { click, flushPromises, render } from '../testUtils';
import { useApi } from './useApi';
import { useAuth } from './useAuth';
import { useTheme } from './useTheme';

jest.mock('axios');

const ApiHarness = () => {
  const api = useApi();
  const handleGet = async () => {
    try {
      await api.get('/users');
    } catch {
      // Erreur exposée via api.error
    }
  };
  const handlePost = async () => {
    try {
      await api.post('/users', { name: 'Ada' });
    } catch {
      // Erreur exposée via api.error
    }
  };
  return (
    <>
      <span>{api.loading ? 'loading' : 'idle'}</span>
      <span>{api.error}</span>
      <button onClick={handleGet}>get</button>
      <button onClick={handlePost}>post</button>
    </>
  );
};

const AuthHarness = () => {
  const auth = useAuth();
  return (
    <>
      <span>{auth.loading ? 'loading' : auth.user?.username || 'anonymous'}</span>
      <button onClick={() => auth.login('token', { username: 'ada' })}>login</button>
      <button onClick={auth.logout}>logout</button>
    </>
  );
};

afterEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
});

test('useApi attaches the token and exposes request errors', async () => {
  localStorage.setItem('token', 'session');
  axios.mockResolvedValueOnce({ data: [{ id: 1 }] });
  const view = render(<ApiHarness />);
  click([...view.container.querySelectorAll('button')].find((button) => button.textContent === 'get'));
  await flushPromises();
  expect(axios).toHaveBeenCalledWith(
    expect.objectContaining({ method: 'GET', url: '/users', headers: { Authorization: 'Bearer session' } })
  );

  axios.mockRejectedValueOnce({ response: { data: { error: 'Unavailable' } } });
  click([...view.container.querySelectorAll('button')].find((button) => button.textContent === 'post'));
  await flushPromises();
  expect(view.container.textContent).toContain('Unavailable');
  view.unmount();
});

test('useAuth restores, saves, and clears a session', async () => {
  localStorage.setItem('token', 'existing');
  localStorage.setItem('user', JSON.stringify({ username: 'existing-user' }));
  const view = render(
    <MemoryRouter>
      <AuthHarness />
    </MemoryRouter>
  );
  await flushPromises();
  expect(view.container.textContent).toContain('existing-user');
  click([...view.container.querySelectorAll('button')].find((button) => button.textContent === 'login'));
  expect(localStorage.getItem('token')).toBe('token');
  expect(view.container.textContent).toContain('ada');
  click([...view.container.querySelectorAll('button')].find((button) => button.textContent === 'logout'));
  expect(localStorage.getItem('token')).toBeNull();
  expect(view.container.textContent).toContain('anonymous');
  view.unmount();
});

const mockMatchMedia = (matches) => {
  Object.defineProperty(globalThis, 'matchMedia', {
    configurable: true,
    writable: true,
    value: jest.fn().mockImplementation((query) => ({
      matches,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn()
    }))
  });
};

const ThemeHarness = () => {
  const { theme, setTheme } = useTheme();
  return (
    <>
      <span data-testid="theme">{theme}</span>
      <button onClick={() => setTheme('dark')}>dark</button>
      <button onClick={() => setTheme('light')}>light</button>
      <button onClick={() => setTheme('system')}>system</button>
    </>
  );
};

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  test('suit la préférence système sombre par défaut', () => {
    mockMatchMedia(true);
    const view = render(<ThemeHarness />);

    expect(view.container.querySelector('[data-testid="theme"]').textContent).toBe('system');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    view.unmount();
  });

  test('bascule manuellement entre clair et sombre et persiste dans localStorage', () => {
    mockMatchMedia(false);
    const view = render(<ThemeHarness />);

    click([...view.container.querySelectorAll('button')].find((button) => button.textContent === 'dark'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');

    click([...view.container.querySelectorAll('button')].find((button) => button.textContent === 'light'));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');

    view.unmount();
  });
});
