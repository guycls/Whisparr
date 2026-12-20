import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import EpisodesAppState from 'App/State/EpisodesAppState';
import * as commandNames from 'Commands/commandNames';
import Episode from 'Episode/Episode';
import { SortDirection } from 'Helpers/Props/sortDirections';
import { executeCommand } from 'Store/Actions/commandActions';
import {
  setEpisodesSort,
  setEpisodesTableOption,
  toggleEpisodesMonitored,
} from 'Store/Actions/episodeActions';
import { toggleSeasonMonitored } from 'Store/Actions/seriesActions';
import createClientSideCollectionSelector from 'Store/Selectors/createClientSideCollectionSelector';
import createCommandsSelector from 'Store/Selectors/createCommandsSelector';
import createDimensionsSelector from 'Store/Selectors/createDimensionsSelector';
import createSeriesSelector from 'Store/Selectors/createSeriesSelector';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import { findCommand, isCommandExecuting } from 'Utilities/Command';
import {
  filterEpisodesByRuntimeRange,
  isFullRuntimeRange,
} from 'Utilities/Number/runtimeFilterUtils';
import {
  filterEpisodesByQualityRange,
  isFullQualityRange,
} from 'Utilities/Quality/qualityFilterTiers';
import { filterEpisodesByMonitorStatus } from './getSeriesDetailsSelectableEpisodes';
import SeriesDetailsSeason from './SeriesDetailsSeason';

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { seasonNumber }: { seasonNumber: number }) =>
      seasonNumber,
    (
      _state: AppState,
      { monitorStatusFilter }: { monitorStatusFilter: string }
    ) => monitorStatusFilter,
    (_state: AppState, { qualityFilter }: { qualityFilter: AnyObject }) =>
      qualityFilter,
    (_state: AppState, { runtimeFilter }: { runtimeFilter: AnyObject }) =>
      runtimeFilter,
    (_state: AppState, { maxEpisodeRuntime }: { maxEpisodeRuntime: number }) =>
      maxEpisodeRuntime,
    createClientSideCollectionSelector<EpisodesAppState>('episodes'),
    createSeriesSelector(),
    createCommandsSelector(),
    createDimensionsSelector(),
    (state: AppState) => state.episodeFiles.items,
    (
      seasonNumber,
      monitorStatusFilter,
      qualityFilter,
      runtimeFilter,
      maxEpisodeRuntime,
      episodes,
      series,
      commands,
      dimensions,
      episodeFiles
    ) => {
      const isSearching = isCommandExecuting(
        findCommand(commands, {
          name: commandNames.SEASON_SEARCH,
          seriesId: series.id,
          seasonNumber,
        })
      );

      const allItems = episodes.items.filter(
        (episode: Episode) => episode.seasonNumber === seasonNumber
      );
      const monitorFilteredItems = filterEpisodesByMonitorStatus(
        allItems,
        monitorStatusFilter
      );
      const qualityFilteredItems = filterEpisodesByQualityRange(
        monitorFilteredItems,
        episodeFiles,
        qualityFilter.minIndex,
        qualityFilter.maxIndex
      );
      const items = filterEpisodesByRuntimeRange(
        qualityFilteredItems,
        runtimeFilter.minMinutes,
        runtimeFilter.maxMinutes,
        maxEpisodeRuntime
      );

      return {
        allItems,
        items,
        columns: episodes.columns,
        sortKey: episodes.sortKey,
        sortDirection: episodes.sortDirection,
        isSearching,
        seriesMonitored: series.monitored,
        path: series.path,
        isSmallScreen: dimensions.isSmallScreen,
      };
    }
  );
}

const mapDispatchToProps = {
  toggleSeasonMonitored,
  toggleEpisodesMonitored,
  setEpisodesTableOption,
  setEpisodesSort,
  executeCommand,
};

interface SeriesDetailsSeasonConnectorProps
  extends Omit<
    PropsOf<typeof SeriesDetailsSeason>,
    | 'onTableOptionChange'
    | 'onSortPress'
    | 'onMonitorSeasonPress'
    | 'onMonitorEpisodePress'
    | 'onSearchPress'
  > {
  seriesId: number;
  seasonNumber: number;
  monitorStatusFilter: string;
  qualityFilter: AnyObject;
  runtimeFilter: AnyObject;
  maxEpisodeRuntime: number;

  toggleSeasonMonitored(payload: {
    seriesId: number;
    seasonNumber: number;
    monitored: boolean;
  }): void;
  toggleEpisodesMonitored(payload: {
    episodeIds: number[];
    monitored: boolean;
  }): void;
  setEpisodesTableOption(payload: AnyObject): void;
  setEpisodesSort(payload: {
    sortKey: string;
    sortDirection: SortDirection;
  }): void;
  executeCommand(payload: {
    name: string;
    seriesId: number;
    seasonNumber: number;
  }): void;
}

class SeriesDetailsSeasonConnector extends Component<SeriesDetailsSeasonConnectorProps> {
  //
  // Listeners

  onTableOptionChange = (payload: AnyObject) => {
    this.props.setEpisodesTableOption(payload);
  };

  onMonitorSeasonPress = (monitored: boolean) => {
    const { seriesId, seasonNumber } = this.props;

    this.props.toggleSeasonMonitored({
      seriesId,
      seasonNumber,
      monitored,
    });
  };

  onSearchPress = () => {
    const { seriesId, seasonNumber } = this.props;

    this.props.executeCommand({
      name: commandNames.SEASON_SEARCH,
      seriesId,
      seasonNumber,
    });
  };

  onMonitorEpisodePress = (episodeIds: number[], monitored: boolean) => {
    this.props.toggleEpisodesMonitored({
      episodeIds,
      monitored,
    });
  };

  onSortPress = (sortKey: string, sortDirection: SortDirection) => {
    this.props.setEpisodesSort({
      sortKey,
      sortDirection,
    });
  };

  //
  // Render

  render() {
    const {
      monitorStatusFilter,
      qualityFilter,
      runtimeFilter,
      maxEpisodeRuntime,
      items,
    } = this.props;

    const isQualityFilterActive = !isFullQualityRange(
      qualityFilter.minIndex,
      qualityFilter.maxIndex
    );
    const isRuntimeFilterActive = !isFullRuntimeRange(
      runtimeFilter.minMinutes,
      runtimeFilter.maxMinutes,
      maxEpisodeRuntime
    );

    if (
      (monitorStatusFilter !== 'all' ||
        isQualityFilterActive ||
        isRuntimeFilterActive) &&
      !items.length
    ) {
      return null;
    }

    return (
      <SeriesDetailsSeason
        {...this.props}
        onTableOptionChange={this.onTableOptionChange}
        onSortPress={this.onSortPress}
        onMonitorSeasonPress={this.onMonitorSeasonPress}
        onSearchPress={this.onSearchPress}
        onMonitorEpisodePress={this.onMonitorEpisodePress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(SeriesDetailsSeasonConnector);
