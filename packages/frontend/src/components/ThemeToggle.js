import { useTheme } from '../hooks/useTheme';

const OPTIONS = [
  { value: 'light', label: 'Light', icon: '☀️' },
  { value: 'dark', label: 'Dark', icon: '🌙' },
  { value: 'system', label: 'System', icon: '💻' }
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Sélecteur de thème"
      className="
        inline-flex rounded-lg border border-gray-200 bg-gray-100 p-1
        dark:border-gray-700 dark:bg-gray-800
      "
    >
      {OPTIONS.map(({ value, label, icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={active}
            title={`Mode ${label}`}
            className={`
              rounded-md px-2.5 py-1 text-sm font-medium transition-colors
              ${
                active
                  ? `
                    bg-white text-gray-900 shadow-sm
                    dark:bg-gray-700 dark:text-white
                  `
                  : `
                    text-gray-600
                    hover:text-gray-900
                    dark:text-gray-400
                    dark:hover:text-white
                  `
              }
            `}
          >
            <span aria-hidden="true">{icon}</span>
            <span
              className="
                ml-1 hidden
                sm:inline
              "
            >
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
