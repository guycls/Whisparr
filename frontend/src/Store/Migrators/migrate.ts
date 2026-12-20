import { AnyObject } from 'typings/dynamic';
import migrateAddSeriesDefaults from './migrateAddSeriesDefaults';

export default function migrate(persistedState: AnyObject) {
  migrateAddSeriesDefaults(persistedState);
}
