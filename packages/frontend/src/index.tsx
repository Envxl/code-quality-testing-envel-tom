import _ from 'lodash';
import moment from 'moment';
import ReactDOM from 'react-dom/client';

import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import logger from './utils/logger';
import 'moment/locale/fr';
import 'moment/locale/es';
import 'moment/locale/de';

import './styles/index.css';

globalThis._ = _;
globalThis.moment = moment;

logger.info('Frontend dependencies loaded', { lodashVersion: _.VERSION, locales: moment.locales() });

globalThis.onerror = function (message, source, lineno, colno, error) {
  logger.error('Global error', { colno, error, lineno, message, source });
  return false;
};

globalThis.onunhandledrejection = function (event) {
  logger.error('Unhandled promise rejection', event.reason);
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
      logger.debug('App rendered', { durationMs: endTime - startTime });
    }
  } catch (error) {
    logger.error('Failed to render app', error);
    root.innerHTML = '<div style="color: red;">Failed to load application.</div>';
  }
};

renderApp();

window.addEventListener('error', (event) => {
  logger.error('Runtime error', event.error);
});

if (isDevelopment) {
  const reportWebVitals = (metric: unknown) => {
    logger.debug('Web vital reported', metric);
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
