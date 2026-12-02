import PropTypes from 'prop-types';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { logout } from '../services/api';
import ThemeToggle from './ThemeToggle';

const EMOJIS = ['👋', '😊', '🌟', '✨'];

// Tiré une seule fois au chargement du module : le composant reste pur
// (Math.random() dans le rendu changerait l'emoji à chaque re-render).
const RANDOM_EMOJI = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

const NAV_LINK =
  'inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-blue-50 hover:text-blue-600 hover:no-underline dark:hover:bg-slate-800 dark:hover:text-blue-400';
const NAV_LINK_ACTIVE = 'bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400';
const NAV_LINK_IDLE = 'text-slate-600 dark:text-slate-300';

const BTN_DANGER =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-transparent bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 enabled:hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-red-600 dark:enabled:hover:bg-red-500';

const getTimeOfDay = (hour) => {
  if (hour < 12) return 'morning';
  return hour < 18 ? 'afternoon' : 'evening';
};

const Navigation = ({ onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    logout();
    onLogout();
    navigate('/login');
  };

  const greeting = `Good ${getTimeOfDay(new Date().getHours())}, ${user.firstname || 'User'} ${RANDOM_EMOJI}`;

  const linkClass = (path) => `${NAV_LINK} ${location.pathname === path ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}`;

  return (
    <nav
      className="
      sticky top-0 z-10 min-h-16 border-b border-slate-200 bg-white py-2
      shadow-sm transition-colors
      dark:border-slate-800 dark:bg-slate-900
      md:py-0
    "
    >
      <div
        className="
        mx-auto flex min-h-16 max-w-[1120px] flex-wrap items-center
        justify-between gap-2 px-[clamp(1rem,3vw,2rem)]
      "
      >
        <div
          className="
          m-0 flex w-full list-none items-center gap-2 overflow-x-auto p-0
          pb-0.5 [scrollbar-width:none]
          md:w-auto md:overflow-x-visible md:pb-0
          [&::-webkit-scrollbar]:hidden
        "
        >
          <Link className={linkClass('/users')} to="/users">
            Users
          </Link>
          <Link className={linkClass('/products')} to="/products">
            Products
          </Link>
        </div>

        <div
          className="
          flex w-full items-center justify-between gap-3 border-t
          border-slate-200 pt-2
          dark:border-slate-800
          md:w-auto md:border-t-0 md:pt-0
        "
        >
          <span
            className="
            text-sm font-medium text-slate-600
            dark:text-slate-300
          "
          >
            {greeting}
          </span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button className={BTN_DANGER} onClick={handleLogout} type="button">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

Navigation.propTypes = {
  onLogout: PropTypes.func.isRequired
};

export default Navigation;
