import _ from 'lodash';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  cancelLookupSeries,
  lookupUnsearchedSeries,
} from 'Store/Actions/importSeriesActions';
import { AnyObject } from 'typings/dynamic';
import ImportSeriesFooter from './ImportSeriesFooter';

function isMixed(
  items: AnyObject[],
  selectedIds: string[],
  defaultValue: unknown,
  key: string
) {
  return _.some(items, (series) => {
    return selectedIds.indexOf(series.id) > -1 && series[key] !== defaultValue;
  });
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.addSeries,
    (state: AppState) => state.importSeries,
    (_state: AppState, { selectedIds }: { selectedIds: string[] }) =>
      selectedIds,
    (addSeries, importSeries, selectedIds) => {
      const {
        monitor: defaultMonitor,
        qualityProfileId: defaultQualityProfileId,
      } = addSeries.defaults;

      const { isLookingUpSeries, isImporting, items, importError } =
        importSeries;

      const isMonitorMixed = isMixed(
        items,
        selectedIds,
        defaultMonitor,
        'monitor'
      );
      const isQualityProfileIdMixed = isMixed(
        items,
        selectedIds,
        defaultQualityProfileId,
        'qualityProfileId'
      );
      const hasUnsearchedItems =
        !isLookingUpSeries && items.some((item) => !item.isPopulated);

      return {
        selectedCount: selectedIds.length,
        isLookingUpSeries,
        isImporting,
        defaultMonitor,
        defaultQualityProfileId,
        isMonitorMixed,
        isQualityProfileIdMixed,
        importError,
        hasUnsearchedItems,
      };
    }
  );
}

const mapDispatchToProps = {
  onLookupPress: lookupUnsearchedSeries,
  onCancelLookupPress: cancelLookupSeries,
};

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ImportSeriesFooter);
