import _ from 'lodash';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { ImportSeriesItem } from 'App/State/ImportSeriesAppState';
import createAllSeriesSelector from './createAllSeriesSelector';

function createImportSeriesItemSelector() {
  return createSelector(
    (_state: AppState, { id }: { id: string }) => id,
    (state: AppState) => state.addSeries,
    (state: AppState) => state.importSeries,
    createAllSeriesSelector(),
    (id, addSeries, importSeries, series) => {
      const item =
        _.find(importSeries.items, { id }) || ({} as Partial<ImportSeriesItem>);
      const selectedSeries = item && item.selectedSeries;
      const isExistingSeries =
        !!selectedSeries && _.some(series, { tvdbId: selectedSeries.tvdbId });

      return {
        defaultMonitor: addSeries.defaults.monitor,
        defaultQualityProfileId: addSeries.defaults.qualityProfileId,
        ...item,
        isExistingSeries,
      };
    }
  );
}

export default createImportSeriesItemSelector;
