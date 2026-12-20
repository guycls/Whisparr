import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import createAllSeriesSelector from 'Store/Selectors/createAllSeriesSelector';
import { AnyObject } from 'typings/dynamic';
import TagDetailsModalContent from './TagDetailsModalContent';

function findMatchingItems(ids: number[], items: AnyObject[]) {
  return items.filter((s) => {
    return ids.includes(s.id);
  });
}

function createUnorderedMatchingSeriesSelector() {
  return createSelector(
    (_state: AppState, { seriesIds }: { seriesIds: number[] }) => seriesIds,
    createAllSeriesSelector(),
    findMatchingItems
  );
}

function createMatchingSeriesSelector() {
  return createSelector(createUnorderedMatchingSeriesSelector(), (series) => {
    return series.sort((seriesA, seriesB) => {
      const sortTitleA = seriesA.sortTitle;
      const sortTitleB = seriesB.sortTitle;

      if (sortTitleA > sortTitleB) {
        return 1;
      } else if (sortTitleA < sortTitleB) {
        return -1;
      }

      return 0;
    });
  });
}

function createMatchingDelayProfilesSelector() {
  return createSelector(
    (_state: AppState, { delayProfileIds }: { delayProfileIds: number[] }) =>
      delayProfileIds,
    (state: AppState) => state.settings.delayProfiles.items,
    findMatchingItems
  );
}

function createMatchingImportListsSelector() {
  return createSelector(
    (_state: AppState, { importListIds }: { importListIds: number[] }) =>
      importListIds,
    (state: AppState) => state.settings.importLists.items,
    findMatchingItems
  );
}

function createMatchingNotificationsSelector() {
  return createSelector(
    (_state: AppState, { notificationIds }: { notificationIds: number[] }) =>
      notificationIds,
    (state: AppState) => state.settings.notifications.items,
    findMatchingItems
  );
}

function createMatchingReleaseProfilesSelector() {
  return createSelector(
    (_state: AppState, { restrictionIds }: { restrictionIds: number[] }) =>
      restrictionIds,
    (state: AppState) => state.settings.releaseProfiles.items,
    findMatchingItems
  );
}

function createMatchingIndexersSelector() {
  return createSelector(
    (_state: AppState, { indexerIds }: { indexerIds: number[] }) => indexerIds,
    (state: AppState) => state.settings.indexers.items,
    findMatchingItems
  );
}

function createMatchingDownloadClientsSelector() {
  return createSelector(
    (
      _state: AppState,
      { downloadClientIds }: { downloadClientIds: number[] }
    ) => downloadClientIds,
    (state: AppState) => state.settings.downloadClients.items,
    findMatchingItems
  );
}

function createMatchingAutoTagsSelector() {
  return createSelector(
    (_state: AppState, { autoTagIds }: { autoTagIds: number[] }) => autoTagIds,
    (state: AppState) => state.settings.autoTaggings.items,
    findMatchingItems
  );
}

function createMapStateToProps() {
  return createSelector(
    createMatchingSeriesSelector(),
    createMatchingDelayProfilesSelector(),
    createMatchingImportListsSelector(),
    createMatchingNotificationsSelector(),
    createMatchingReleaseProfilesSelector(),
    createMatchingIndexersSelector(),
    createMatchingDownloadClientsSelector(),
    createMatchingAutoTagsSelector(),
    (
      series,
      delayProfiles,
      importLists,
      notifications,
      releaseProfiles,
      indexers,
      downloadClients,
      autoTags
    ) => {
      return {
        series,
        delayProfiles,
        importLists,
        notifications,
        releaseProfiles,
        indexers,
        downloadClients,
        autoTags,
      };
    }
  );
}

export default connect(createMapStateToProps)(TagDetailsModalContent);
