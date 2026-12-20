import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  queueLookupSeries,
  setImportSeriesValue,
} from 'Store/Actions/importSeriesActions';
import createAllSeriesSelector from 'Store/Selectors/createAllSeriesSelector';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import ImportSeriesTable from './ImportSeriesTable';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.addSeries,
    (state: AppState) => state.importSeries,
    (state: AppState) => state.app.dimensions,
    createAllSeriesSelector(),
    (addSeries, importSeries, dimensions, allSeries) => {
      return {
        defaultMonitor: addSeries.defaults.monitor,
        defaultQualityProfileId: addSeries.defaults.qualityProfileId,
        items: importSeries.items,
        isSmallScreen: dimensions.isSmallScreen,
        allSeries,
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  return {
    onSeriesLookup(name: string, path: string, relativePath: string) {
      dispatch(
        queueLookupSeries({
          name,
          path,
          relativePath,
          term: name,
        })
      );
    },

    onSetImportSeriesValue(values: AnyObject) {
      dispatch(setImportSeriesValue(values));
    },
  };
}

export default connect(
  createMapStateToProps,
  createMapDispatchToProps
)(ImportSeriesTable);
