import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { findUnifiedGridEpisode } from 'Episode/useEpisode';
import * as releaseActions from 'Store/Actions/releaseActions';
import { fetchGeneralSettings, fetchMediaManagementSettings } from 'Store/Actions/settingsActions';
import createClientSideCollectionSelector from 'Store/Selectors/createClientSideCollectionSelector';
import createUISettingsSelector from 'Store/Selectors/createUISettingsSelector';
import getEpisodeIndexerSearchQuery from './getEpisodeIndexerSearchQuery';
import InteractiveSearch from './InteractiveSearch';

function areEpisodeSearchSettingsReady({
  isMediaManagementPopulated,
  isGeneralSettingsPopulated,
  isMediaManagementFetching,
  isGeneralSettingsFetching
}) {
  return isMediaManagementPopulated &&
    isGeneralSettingsPopulated &&
    !isMediaManagementFetching &&
    !isGeneralSettingsFetching;
}

function createMapStateToProps(appState, { type, searchPayload }) {
  return createSelector(
    (state) => state.releases.items.length,
    createClientSideCollectionSelector('releases', `releases.${type}`),
    createUISettingsSelector(),
    (state) => state.releases.searchTerm,
    (state) => state.episodes.items,
    (state) => state.seriesDetails.unifiedGrid.windowPages,
    (state) => state.series.itemMap,
    (state) => state.series.items,
    (state) => state.settings.mediaManagement.isPopulated,
    (state) => state.settings.mediaManagement.isFetching,
    (state) => state.settings.mediaManagement.item,
    (state) => state.settings.general.isPopulated,
    (state) => state.settings.general.isFetching,
    (state) => state.settings.general.item,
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
      const episode = searchPayload?.episodeId != null ?
        episodes.find((item) => item.id === searchPayload.episodeId) ??
        findUnifiedGridEpisode(unifiedGridPages, searchPayload.episodeId) :
        undefined;

      const series = searchPayload?.seriesId != null ?
        allSeries[itemMap[searchPayload.seriesId]] :
        undefined;

      const ignoreSceneDate = mediaManagementSettings?.ignoreSceneDate ?? false;
      const cleanFileFormatWhileSearchingScene = generalSettings?.cleanFileFormatWhileSearchingScene ?? false;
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
        isGeneralSettingsFetching
      });

      return {
        totalReleasesCount,
        longDateFormat: uiSettings.longDateFormat,
        timeFormat: uiSettings.timeFormat,
        searchTerm: settingsReady ? (searchTerm || defaultSearchTerm) : defaultSearchTerm,
        defaultSearchTerm,
        isMediaManagementPopulated,
        isGeneralSettingsPopulated,
        isMediaManagementFetching,
        isGeneralSettingsFetching,
        areEpisodeSearchSettingsReady: settingsReady,
        ...releases
      };
    }
  );
}

function createMapDispatchToProps(dispatch, props) {
  return {
    dispatchFetchReleases(payload) {
      dispatch(releaseActions.fetchReleases(payload));
    },

    dispatchFetchMediaManagementSettings() {
      dispatch(fetchMediaManagementSettings());
    },

    dispatchFetchGeneralSettings() {
      dispatch(fetchGeneralSettings());
    },

    onSortPress(sortKey, sortDirection) {
      dispatch(releaseActions.setReleasesSort({ sortKey, sortDirection }));
    },

    onFilterSelect(selectedFilterKey) {
      const action = props.type === 'episode' ?
        releaseActions.setEpisodeReleasesFilter :
        releaseActions.setSeasonReleasesFilter;

      dispatch(action({ selectedFilterKey }));
    },

    onGrabPress(payload) {
      dispatch(releaseActions.grabRelease(payload));
    },

    onForceDownloadPress(payload) {
      dispatch(releaseActions.grabRelease(payload));
    }
  };
}

class InteractiveSearchConnector extends Component {

  //
  // Lifecycle

  componentDidMount() {
    const {
      type,
      isMediaManagementPopulated,
      dispatchFetchMediaManagementSettings,
      dispatchFetchGeneralSettings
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

  componentDidUpdate(prevProps) {
    const { type, areEpisodeSearchSettingsReady, defaultSearchTerm } = this.props;

    if (type !== 'episode') {
      return;
    }

    const settingsBecameReady = areEpisodeSearchSettingsReady && !prevProps.areEpisodeSearchSettingsReady;
    const defaultSearchTermChanged = areEpisodeSearchSettingsReady &&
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
      dispatchFetchReleases
    } = this.props;

    if (!defaultSearchTerm) {
      return;
    }

    if (!isPopulated || force) {
      dispatchFetchReleases({
        ...searchPayload,
        searchTerm: defaultSearchTerm
      });
    }
  }

  //
  // Listeners

  onIndexerSearchSubmit = (indexerSearchTerm) => {
    const { searchPayload, dispatchFetchReleases } = this.props;

    dispatchFetchReleases({
      ...searchPayload,
      searchTerm: indexerSearchTerm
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

InteractiveSearchConnector.propTypes = {
  type: PropTypes.string.isRequired,
  searchPayload: PropTypes.object.isRequired,
  isPopulated: PropTypes.bool,
  isMediaManagementPopulated: PropTypes.bool,
  isGeneralSettingsPopulated: PropTypes.bool,
  isMediaManagementFetching: PropTypes.bool,
  isGeneralSettingsFetching: PropTypes.bool,
  areEpisodeSearchSettingsReady: PropTypes.bool,
  searchTerm: PropTypes.string,
  defaultSearchTerm: PropTypes.string,
  dispatchFetchReleases: PropTypes.func,
  dispatchFetchMediaManagementSettings: PropTypes.func,
  dispatchFetchGeneralSettings: PropTypes.func
};

export default connect(createMapStateToProps, createMapDispatchToProps)(InteractiveSearchConnector);
