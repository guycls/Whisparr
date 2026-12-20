import React, { Component, ComponentType } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { findUnifiedGridEpisode } from 'Episode/useEpisode';
import { SortDirection } from 'Helpers/Props/sortDirections';
import * as releaseActions from 'Store/Actions/releaseActions';
import {
  fetchGeneralSettings,
  fetchMediaManagementSettings,
} from 'Store/Actions/settingsActions';
import createClientSideCollectionSelector from 'Store/Selectors/createClientSideCollectionSelector';
import createUISettingsSelector from 'Store/Selectors/createUISettingsSelector';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import getEpisodeIndexerSearchQuery from './getEpisodeIndexerSearchQuery';
import InteractiveSearch from './InteractiveSearch';

function areEpisodeSearchSettingsReady({
  isMediaManagementPopulated,
  isGeneralSettingsPopulated,
  isMediaManagementFetching,
  isGeneralSettingsFetching,
}: {
  isMediaManagementPopulated: boolean;
  isGeneralSettingsPopulated: boolean;
  isMediaManagementFetching: boolean;
  isGeneralSettingsFetching: boolean;
}) {
  return (
    isMediaManagementPopulated &&
    isGeneralSettingsPopulated &&
    !isMediaManagementFetching &&
    !isGeneralSettingsFetching
  );
}

function createMapStateToProps(
  _appState: unknown,
  { type, searchPayload }: { type: string; searchPayload: AnyObject }
) {
  return createSelector(
    (state: AppState) => state.releases.items.length,
    createClientSideCollectionSelector('releases', `releases.${type}`),
    createUISettingsSelector(),
    (state: AppState) => state.releases.searchTerm,
    (state: AppState) => state.episodes.items,
    (state: AppState) => state.seriesDetails.unifiedGrid.windowPages,
    (state: AppState) => state.series.itemMap,
    (state: AppState) => state.series.items,
    (state: AppState) => state.settings.mediaManagement.isPopulated,
    (state: AppState) => state.settings.mediaManagement.isFetching,
    (state: AppState) => state.settings.mediaManagement.item,
    (state: AppState) => state.settings.general.isPopulated,
    (state: AppState) => state.settings.general.isFetching,
    (state: AppState) => state.settings.general.item,
    (
      totalReleasesCount,
      releases,
      uiSettings,
      searchTerm,
      episodes,
      unifiedGridPages,
      itemMap,
      allSeries,
      isMediaManagementPopulated,
      isMediaManagementFetching,
      mediaManagementSettings,
      isGeneralSettingsPopulated,
      isGeneralSettingsFetching,
      generalSettings
    ) => {
      const episode =
        searchPayload?.episodeId != null
          ? episodes.find((item) => item.id === searchPayload.episodeId) ??
            findUnifiedGridEpisode(unifiedGridPages, searchPayload.episodeId)
          : undefined;

      const series =
        searchPayload?.seriesId != null
          ? allSeries[itemMap[searchPayload.seriesId]]
          : undefined;

      const ignoreSceneDate = mediaManagementSettings?.ignoreSceneDate ?? false;
      const cleanFileFormatWhileSearchingScene =
        generalSettings?.cleanFileFormatWhileSearchingScene ?? false;
      const defaultSearchTerm = getEpisodeIndexerSearchQuery(
        series,
        episode,
        ignoreSceneDate,
        cleanFileFormatWhileSearchingScene
      );

      const settingsReady = areEpisodeSearchSettingsReady({
        isMediaManagementPopulated,
        isGeneralSettingsPopulated,
        isMediaManagementFetching,
        isGeneralSettingsFetching,
      });

      return {
        totalReleasesCount,
        longDateFormat: uiSettings.longDateFormat,
        timeFormat: uiSettings.timeFormat,
        searchTerm: settingsReady
          ? searchTerm || defaultSearchTerm
          : defaultSearchTerm,
        defaultSearchTerm,
        isMediaManagementPopulated,
        isGeneralSettingsPopulated,
        isMediaManagementFetching,
        isGeneralSettingsFetching,
        areEpisodeSearchSettingsReady: settingsReady,
        ...releases,
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, props: AnyObject) {
  return {
    dispatchFetchReleases(payload: AnyObject) {
      dispatch(releaseActions.fetchReleases(payload));
    },

    dispatchFetchMediaManagementSettings() {
      dispatch(fetchMediaManagementSettings());
    },

    dispatchFetchGeneralSettings() {
      dispatch(fetchGeneralSettings());
    },

    onSortPress(sortKey: string, sortDirection: SortDirection) {
      dispatch(releaseActions.setReleasesSort({ sortKey, sortDirection }));
    },

    onFilterSelect(selectedFilterKey: string | number) {
      const action =
        props.type === 'episode'
          ? releaseActions.setEpisodeReleasesFilter
          : releaseActions.setSeasonReleasesFilter;

      dispatch(action({ selectedFilterKey }));
    },

    onGrabPress(payload: AnyObject) {
      dispatch(releaseActions.grabRelease(payload));
    },

    onForceDownloadPress(payload: AnyObject) {
      dispatch(releaseActions.grabRelease(payload));
    },
  };
}

interface InteractiveSearchConnectorProps
  extends Omit<
    PropsOf<typeof InteractiveSearch>,
    | 'type'
    | 'stackedTitleLayout'
    | 'indexerSearchTerm'
    | 'onIndexerSearchSubmit'
    | 'isPopulated'
  > {
  type: string;
  searchPayload: AnyObject;
  isPopulated: boolean;
  isMediaManagementPopulated: boolean;
  isGeneralSettingsPopulated: boolean;
  isMediaManagementFetching: boolean;
  isGeneralSettingsFetching: boolean;
  areEpisodeSearchSettingsReady: boolean;
  searchTerm?: string;
  defaultSearchTerm?: string;
  dispatchFetchReleases(payload: AnyObject): void;
  dispatchFetchMediaManagementSettings(): void;
  dispatchFetchGeneralSettings(): void;
}

class InteractiveSearchConnector extends Component<InteractiveSearchConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const {
      type,
      isMediaManagementPopulated,
      dispatchFetchMediaManagementSettings,
      dispatchFetchGeneralSettings,
    } = this.props;

    if (type === 'episode') {
      dispatchFetchGeneralSettings();

      if (!isMediaManagementPopulated) {
        dispatchFetchMediaManagementSettings();
      }

      return;
    }

    this.fetchIfNeeded();
  }

  componentDidUpdate(prevProps: InteractiveSearchConnectorProps) {
    const { type, areEpisodeSearchSettingsReady, defaultSearchTerm } =
      this.props;

    if (type !== 'episode') {
      return;
    }

    const settingsBecameReady =
      areEpisodeSearchSettingsReady && !prevProps.areEpisodeSearchSettingsReady;
    const defaultSearchTermChanged =
      areEpisodeSearchSettingsReady &&
      prevProps.defaultSearchTerm !== defaultSearchTerm;

    if (settingsBecameReady || defaultSearchTermChanged) {
      this.fetchIfNeeded(defaultSearchTermChanged);
    }
  }

  fetchIfNeeded(force = false) {
    const {
      searchPayload,
      isPopulated,
      defaultSearchTerm,
      dispatchFetchReleases,
    } = this.props;

    if (!defaultSearchTerm) {
      return;
    }

    if (!isPopulated || force) {
      dispatchFetchReleases({
        ...searchPayload,
        searchTerm: defaultSearchTerm,
      });
    }
  }

  //
  // Listeners

  onIndexerSearchSubmit = (indexerSearchTerm: unknown) => {
    const { searchPayload, dispatchFetchReleases } = this.props;

    dispatchFetchReleases({
      ...searchPayload,
      searchTerm: indexerSearchTerm,
    });
  };

  //
  // Render

  render() {
    const {
      dispatchFetchReleases,
      dispatchFetchMediaManagementSettings,
      dispatchFetchGeneralSettings,
      type,
      searchTerm,
      ...otherProps
    } = this.props;

    return (
      <InteractiveSearch
        {...otherProps}
        type={type}
        stackedTitleLayout={type === 'episode'}
        indexerSearchTerm={searchTerm}
        onIndexerSearchSubmit={this.onIndexerSearchSubmit}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  createMapDispatchToProps
)(InteractiveSearchConnector) as unknown as ComponentType<{
  type: string;
  searchPayload: AnyObject;
}>;
