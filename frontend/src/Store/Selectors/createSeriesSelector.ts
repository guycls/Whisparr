import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';

export function createSeriesSelectorForHook(seriesId?: number) {
  return createSelector(
    (state: AppState) => state.series.itemMap,
    (state: AppState) => state.series.items,
    (itemMap, allSeries) => {
      return seriesId ? allSeries[itemMap[seriesId]] : undefined;
    }
  );
}

function createSeriesSelector() {
  return createSelector(
    (_state: AppState, { seriesId }: { seriesId: number }) => seriesId,
    (state: AppState) => state.series.itemMap,
    (state: AppState) => state.series.items,
    (seriesId, itemMap, allSeries) => {
      return allSeries[itemMap[seriesId]];
    }
  );
}

export default createSeriesSelector;
