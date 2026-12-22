interface NavigationProperties {
  onLogout: () => void;
}
interface StoredUser {
  firstname?: string;
}
import { Link, useNavigate } from 'react-router-dom';

import { logout } from '../services/api';
import ThemeToggle from './ThemeToggle';

const Navigation = ({ onLogout }: NavigationProperties) => {
  const navigate = useNavigate();

  const storedUser: unknown = JSON.parse(localStorage.getItem('user') || '{}');
  const user: StoredUser = typeof storedUser === 'object' && storedUser !== null ? storedUser : {};

  const handleLogout = () => {
    logout();
    onLogout();
    navigate('/login');
  };

  const greeting = (() => {
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    const randomEmoji = ['👋', '😊', '🌟', '✨'][Math.floor(Math.random() * 4)];
    return `Good ${timeOfDay}, ${user.firstname || 'User'} ${randomEmoji}`;
  })();

  return (
    <nav
      className="
        mb-5 flex items-center justify-between rounded-lg bg-slate-800 px-4 py-3
        shadow
        dark:bg-slate-900
      "
    >
      <div className="flex gap-5">
        <Link
          className="
            text-white no-underline
            hover:text-blue-200
          "
          to="/users"
        >
          Users
        </Link>
        <Link
          className="
            text-white no-underline
            hover:text-blue-200
          "
          to="/products"
        >
          Products
        </Link>
      </div>
      <div
        className="
          flex items-center gap-3
          sm:gap-5
        "
      >
        <span
          className="
            hidden text-white
            sm:inline
          "
        >
          {greeting}
        </span>
        <ThemeToggle />
        <button
          className="
            rounded bg-red-500 px-4 py-2 text-white transition
            hover:bg-red-600
          "
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
