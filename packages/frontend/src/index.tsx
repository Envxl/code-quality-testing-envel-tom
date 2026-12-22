import _ from 'lodash';
import moment from 'moment';
import ReactDOM from 'react-dom/client';

import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import 'moment/locale/fr';
import 'moment/locale/es';
import 'moment/locale/de';

import './styles/index.css';

globalThis._ = _;
globalThis.moment = moment;

console.log('Lodash version:', _.VERSION);
console.log('Moment loaded with locales:', moment.locales());

globalThis.onerror = function (message, source, lineno, colno, error) {
  console.error('Global error:', { colno, error, lineno, message, source });
  return false;
};

globalThis.onunhandledrejection = function (event) {
  console.error('Unhandled promise rejection:', event.reason);
};

const startTime = performance.now();

const isDevelopment = process.env.NODE_ENV === 'development';

const root = document.querySelector('#root');

if (!root) {
  throw new Error('Failed to find root element');
}

const renderApp = () => {
  try {
    const appRoot = ReactDOM.createRoot(root);

    appRoot.render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    );

    if (isDevelopment) {
      const endTime = performance.now();
      console.log(`App rendered in ${endTime - startTime}ms`);
    }
  } catch (error) {
    console.error('Failed to render app:', error);
    root.innerHTML = '<div style="color: red;">Failed to load application.</div>';
  }
};

renderApp();

window.addEventListener('error', (event) => {
  console.error('Runtime error:', event.error);
});

if (isDevelopment) {
  const reportWebVitals = (metric: unknown) => {
    console.log(metric);
  };

  const loadWebVitals = async () => {
    const { onCLS, onFCP, onLCP, onTTFB } = await import('web-vitals');
    onCLS(reportWebVitals);
    onFCP(reportWebVitals);
    onLCP(reportWebVitals);
    onTTFB(reportWebVitals);
  };

  void loadWebVitals();
}
