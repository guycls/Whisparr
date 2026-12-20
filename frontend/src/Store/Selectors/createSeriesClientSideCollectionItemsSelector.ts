import {
  createSelector,
  createSelectorCreator,
  defaultMemoize,
} from 'reselect';
import ModelBase from 'App/ModelBase';
import AppState from 'App/State/AppState';
import ClientSideCollectionAppState from 'App/State/ClientSideCollectionAppState';
import SeriesAppState, { SeriesIndexAppState } from 'App/State/SeriesAppState';
import { AnyObject } from 'typings/dynamic';
import hasDifferentItemsOrOrder from 'Utilities/Object/hasDifferentItemsOrOrder';
import createClientSideCollectionSelector from './createClientSideCollectionSelector';

function createUnoptimizedSelector(uiSection: string, seriesType?: string) {
  const preFilter = seriesType
    ? (item: AnyObject) => item.seriesType === seriesType
    : undefined;

  return createSelector(
    createClientSideCollectionSelector('series', uiSection, preFilter),
    (series) => {
      const items = series.items.map((s) => {
        const { id, sortTitle } = s;

        return {
          id,
          sortTitle,
        };
      });

      return {
        ...series,
        items,
      };
    }
  );
}

function seriesListEqual(a: ModelBase[], b: ModelBase[]) {
  return hasDifferentItemsOrOrder(a, b);
}

const createSeriesEqualSelector = createSelectorCreator(
  defaultMemoize,
  seriesListEqual
);

function createSeriesClientSideCollectionItemsSelector(
  uiSection: string,
  seriesType?: string
) {
  return createSeriesEqualSelector(
    createUnoptimizedSelector(uiSection, seriesType),
    (series) => series
  ) as unknown as (
    state: AppState
  ) => SeriesAppState & SeriesIndexAppState & ClientSideCollectionAppState;
}

export default createSeriesClientSideCollectionItemsSelector;
