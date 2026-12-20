import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import createSeriesSelector from 'Store/Selectors/createSeriesSelector';
import createUISettingsSelector from 'Store/Selectors/createUISettingsSelector';
import CalendarEventGroup from './CalendarEventGroup';

function createIsDownloadingSelector() {
  return createSelector(
    (_state: AppState, { episodeIds }: { episodeIds: number[] }) => episodeIds,
    (state: AppState) => state.queue.details,
    (episodeIds, details) => {
      return details.items.some((item) => {
        return !!(item.episodeId && episodeIds.includes(item.episodeId));
      });
    }
  );
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar.options,
    createSeriesSelector(),
    createIsDownloadingSelector(),
    createUISettingsSelector(),
    (calendarOptions, series, isDownloading, uiSettings) => {
      return {
        series,
        isDownloading,
        ...calendarOptions,
        timeFormat: uiSettings.timeFormat,
        colorImpairedMode: uiSettings.enableColorImpairedMode,
      };
    }
  );
}

export default connect(createMapStateToProps)(CalendarEventGroup);
