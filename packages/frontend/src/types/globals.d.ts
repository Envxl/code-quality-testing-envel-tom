import type lodashApi from 'lodash';
import type momentApi from 'moment';

declare global {
  var _: typeof lodashApi;
  var moment: typeof momentApi;
}

export {};
