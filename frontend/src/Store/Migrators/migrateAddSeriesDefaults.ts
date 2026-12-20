import { get } from 'lodash';
import { AnyObject } from 'typings/dynamic';
import monitorOptions from 'Utilities/Series/monitorOptions';

export default function migrateAddSeriesDefaults(persistedState: AnyObject) {
  const monitor = get(persistedState, 'addSeries.defaults.monitor');

  if (!monitor) {
    return;
  }

  if (!monitorOptions.find((option) => option.key === monitor)) {
    persistedState.addSeries.defaults.monitor = monitorOptions[0].key;
  }
}
