import moment from 'moment';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import withCurrentPage from 'Components/withCurrentPage';
import {
  searchMissing,
  setCalendarDaysCount,
  setCalendarFilter,
} from 'Store/Actions/calendarActions';
import { executeCommand } from 'Store/Actions/commandActions';
import { createCustomFiltersSelector } from 'Store/Selectors/createClientSideCollectionSelector';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import createCommandsSelector from 'Store/Selectors/createCommandsSelector';
import createSeriesCountSelector from 'Store/Selectors/createSeriesCountSelector';
import createUISettingsSelector from 'Store/Selectors/createUISettingsSelector';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { isCommandExecuting } from 'Utilities/Command';
import isBefore from 'Utilities/Date/isBefore';
import CalendarPage from './CalendarPage';

function createMissingEpisodeIdsSelector() {
  return createSelector(
    (state: AppState) => state.calendar.start,
    (state: AppState) => state.calendar.end,
    (state: AppState) => state.calendar.items,
    (state: AppState) => state.queue.details.items,
    (start, end, episodes, queueDetails) => {
      return episodes.reduce((acc: number[], episode) => {
        const releaseDate = episode.releaseDate;

        if (
          !episode.episodeFileId &&
          moment(releaseDate).isAfter(start) &&
          moment(releaseDate).isBefore(end) &&
          isBefore(episode.releaseDate) &&
          !queueDetails.some(
            (details: AnyObject) =>
              !!details.episode && details.episode.id === episode.id
          )
        ) {
          acc.push(episode.id);
        }

        return acc;
      }, []);
    }
  );
}

function createIsSearchingSelector() {
  return createSelector(
    (state: AppState) => state.calendar.searchMissingCommandId,
    createCommandsSelector(),
    (searchMissingCommandId, commands) => {
      if (searchMissingCommandId == null) {
        return false;
      }

      return isCommandExecuting(
        commands.find((command) => {
          return command.id === searchMissingCommandId;
        })
      );
    }
  );
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar.selectedFilterKey,
    (state: AppState) => state.calendar.filters,
    createCustomFiltersSelector('calendar'),
    createSeriesCountSelector(),
    createUISettingsSelector(),
    createMissingEpisodeIdsSelector(),
    createCommandExecutingSelector(commandNames.RSS_SYNC),
    createIsSearchingSelector(),
    (
      selectedFilterKey,
      filters,
      customFilters,
      seriesCount,
      uiSettings,
      missingEpisodeIds,
      isRssSyncExecuting,
      isSearchingForMissing
    ) => {
      return {
        selectedFilterKey,
        filters,
        customFilters,
        colorImpairedMode: uiSettings.enableColorImpairedMode,
        hasSeries: !!seriesCount,
        missingEpisodeIds,
        isRssSyncExecuting,
        isSearchingForMissing,
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, _props: AnyObject) {
  return {
    onRssSyncPress() {
      dispatch(
        executeCommand({
          name: commandNames.RSS_SYNC,
        })
      );
    },

    onSearchMissingPress(episodeIds: number[]) {
      dispatch(searchMissing({ episodeIds }));
    },

    onDaysCountChange(dayCount: number) {
      dispatch(setCalendarDaysCount({ dayCount }));
    },

    onFilterSelect(selectedFilterKey: string | number) {
      dispatch(setCalendarFilter({ selectedFilterKey }));
    },
  };
}

export default withCurrentPage(
  connect(createMapStateToProps, createMapDispatchToProps)(CalendarPage)
);
