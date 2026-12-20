import _ from 'lodash';
import React, { Component, ComponentType } from 'react';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import EpisodesAppState from 'App/State/EpisodesAppState';
import Command from 'Commands/Command';
import * as commandNames from 'Commands/commandNames';
import Series from 'Series/Series';
import { set } from 'Store/Actions/baseActions';
import { executeCommand } from 'Store/Actions/commandActions';
import {
  clearEpisodes,
  fetchEpisodes,
  refreshSeriesEpisodes,
} from 'Store/Actions/episodeActions';
import {
  clearEpisodeFiles,
  fetchEpisodeFiles,
  refreshSeriesEpisodeFiles,
} from 'Store/Actions/episodeFileActions';
import {
  clearQueueDetails,
  fetchQueueDetails,
} from 'Store/Actions/queueActions';
import { toggleSeriesMonitored } from 'Store/Actions/seriesActions';
import {
  clearSeriesDetailsUnifiedGrid,
  defaultRuntimeFilter,
  fetchSeriesDetailsEpisodeOrder,
  fetchSeriesDetailsFilterBounds,
  section as seriesDetailsSection,
  setSeriesDetailsActiveSeries,
  setSeriesDetailsCardSize,
  setSeriesDetailsMonitorStatusFilter,
  setSeriesDetailsQualityFilter,
  setSeriesDetailsRuntimeFilter,
  setSeriesDetailsSort,
  setSeriesDetailsView,
  syncSeriesDetailsUnifiedGridSort,
  toSeriesDetailsSortKey,
} from 'Store/Actions/seriesDetailsActions';
import { fetchDownloadClients } from 'Store/Actions/settingsActions';
import createAllSeriesSelector from 'Store/Selectors/createAllSeriesSelector';
import createClientSideCollectionSelector from 'Store/Selectors/createClientSideCollectionSelector';
import createCommandsSelector from 'Store/Selectors/createCommandsSelector';
import { AnyObject, AnyValue, ThunkDispatch } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import { findCommand, isCommandExecuting } from 'Utilities/Command';
import { resolveRuntimeFilter } from 'Utilities/Number/runtimeFilterUtils';
import {
  registerPagePopulator,
  unregisterPagePopulator,
} from 'Utilities/pagePopulator';
import filterAlternateTitles from 'Utilities/Series/filterAlternateTitles';
import getSeriesDetailsSelectableEpisodes from './getSeriesDetailsSelectableEpisodes';
import { getSeriesDetailsToolbarState } from './getSeriesDetailsToolbarState';
import SeriesDetails from './SeriesDetails';

const selectEpisodes = createSelector(
  (state: AppState) => state.episodes,
  (episodes) => {
    const { items, isFetching, isPopulated, error } = episodes;

    const hasEpisodes = !!items.length;
    const hasMonitoredEpisodes = items.some((e) => e.monitored);

    return {
      items,
      isEpisodesFetching: isFetching,
      isEpisodesPopulated: isPopulated,
      episodesError: error,
      hasEpisodes,
      hasMonitoredEpisodes,
    };
  }
);

const selectEpisodeFiles = createSelector(
  (state: AppState) => state.episodeFiles,
  (episodeFiles) => {
    const { items, isFetching, isPopulated, error } = episodeFiles;

    const hasEpisodeFiles = !!items.length;

    return {
      items,
      isEpisodeFilesFetching: isFetching,
      isEpisodeFilesPopulated: isPopulated,
      episodeFilesError: error,
      hasEpisodeFiles,
    };
  }
);

type CommandStatus = NonNullable<ReturnType<typeof getCommandStatus>>;

function isSameCommandStatus(
  previous: CommandStatus | null,
  next: CommandStatus
) {
  return (
    !!previous &&
    previous.isSeriesRefreshing === next.isSeriesRefreshing &&
    previous.allSeriesRefreshing === next.allSeriesRefreshing &&
    previous.isRefreshing === next.isRefreshing &&
    previous.isSearching === next.isSearching &&
    previous.isRenamingFiles === next.isRenamingFiles &&
    previous.isRenamingSeries === next.isRenamingSeries
  );
}

function getCommandStatus(series: Series | undefined, commands: Command[]) {
  if (!series) {
    return null;
  }

  const isSeriesRefreshing = isCommandExecuting(
    findCommand(commands, {
      name: commandNames.REFRESH_SERIES,
      seriesId: series.id,
    })
  );
  const seriesRefreshingCommand = findCommand(commands, {
    name: commandNames.REFRESH_SERIES,
  });
  const allSeriesRefreshing =
    isCommandExecuting(seriesRefreshingCommand) &&
    !(seriesRefreshingCommand as Command).body.seriesId;
  const isRefreshing = isSeriesRefreshing || allSeriesRefreshing;
  const isSearching = isCommandExecuting(
    findCommand(commands, {
      name: commandNames.SERIES_SEARCH,
      seriesId: series.id,
    })
  );
  const isRenamingFiles = isCommandExecuting(
    findCommand(commands, {
      name: commandNames.RENAME_FILES,
      seriesId: series.id,
    })
  );
  const isRenamingSeriesCommand = findCommand(commands, {
    name: commandNames.RENAME_SERIES,
  });
  const isRenamingSeries =
    isCommandExecuting(isRenamingSeriesCommand) &&
    ((isRenamingSeriesCommand as Command).body.seriesIds as number[]).indexOf(
      series.id
    ) > -1;

  return {
    isSeriesRefreshing,
    allSeriesRefreshing,
    isRefreshing,
    isSearching,
    isRenamingFiles,
    isRenamingSeries,
  };
}

function createCommandStatusSelector() {
  let lastStatus: CommandStatus | null = null;

  return createSelector(
    (_state: AppState, { titleSlug }: { titleSlug: string }) => titleSlug,
    createAllSeriesSelector(),
    createCommandsSelector(),
    (titleSlug, allSeries, commands) => {
      const series = _.find(allSeries, { titleSlug });
      const nextStatus = getCommandStatus(series, commands);

      if (!nextStatus) {
        lastStatus = null;
        return null;
      }

      if (isSameCommandStatus(lastStatus, nextStatus)) {
        return lastStatus;
      }

      lastStatus = nextStatus;
      return nextStatus;
    }
  );
}

function createSeriesDetailsSelector() {
  return createSelector(
    (_state: AppState, { titleSlug }: { titleSlug: string }) => titleSlug,
    selectEpisodes,
    selectEpisodeFiles,
    createAllSeriesSelector(),
    (state: AppState) => state.settings.safeForWorkMode,
    (state: AppState) => state.seriesDetails.view,
    (state: AppState) => state.seriesDetails.monitorStatusFilter,
    (state: AppState) => state.seriesDetails.qualityFilter,
    (state: AppState) => state.seriesDetails.runtimeFilter,
    (state: AppState) => state.seriesDetails.cardSize,
    (state: AppState) => state.seriesDetails.maxEpisodeRuntime,
    (state: AppState) => state.seriesDetails.unifiedGrid.sortKey,
    (state: AppState) => state.seriesDetails.unifiedGrid.sortDirection,
    (state: AppState) => state.episodes.sortKey,
    (state: AppState) => state.episodes.sortDirection,
    (state: AppState) => state.settings.downloadClients,
    createClientSideCollectionSelector<EpisodesAppState>('episodes'),
    (state: AppState) => state.seriesDetails.unifiedGrid.sceneOrder,
    (
      titleSlug,
      episodes,
      episodeFiles,
      allSeries,
      safeForWorkMode,
      view,
      monitorStatusFilter,
      qualityFilter,
      runtimeFilter,
      cardSize,
      maxEpisodeRuntime,
      unifiedGridSortKey,
      unifiedGridSortDirection,
      episodeSortKey,
      episodeSortDirection,
      downloadClients,
      sortedEpisodes,
      sceneOrder
    ) => {
      const resolvedQualityFilter = qualityFilter ?? {
        minIndex: 0,
        maxIndex: 6,
      };
      const resolvedRuntimeFilter = resolveRuntimeFilter(
        runtimeFilter ?? { minMinutes: 0, maxMinutes: null },
        maxEpisodeRuntime
      );
      const sortedSeries = _.orderBy(allSeries, 'sortTitle');
      const seriesIndex = _.findIndex(sortedSeries, { titleSlug });
      const series = sortedSeries[seriesIndex];

      if (!series) {
        return {
          selectableItems: [],
        };
      }

      const {
        items: episodeItems,
        isEpisodesFetching,
        isEpisodesPopulated,
        episodesError,
      } = episodes;

      const {
        items: episodeFileItems,
        isEpisodeFilesFetching,
        isEpisodeFilesPopulated,
        episodeFilesError,
      } = episodeFiles;

      const toolbarState = getSeriesDetailsToolbarState({
        episodeItems,
        episodeFileItems,
        statistics: series.statistics,
      });

      const previousSeries =
        sortedSeries[seriesIndex - 1] || _.last(sortedSeries);
      const nextSeries = sortedSeries[seriesIndex + 1] || _.first(sortedSeries);
      const isFetching = isEpisodesFetching || isEpisodeFilesFetching;
      const isPopulated = isEpisodesPopulated && isEpisodeFilesPopulated;
      const alternateTitles = filterAlternateTitles(
        series.alternateTitles,
        series.title,
        series.useSceneNumbering
      );
      const downloadClientItems = downloadClients?.items ?? [];
      const hasQBittorrent = downloadClientItems.some(
        (c) => c.enable && c.implementation === 'QBittorrent'
      );

      return {
        ...series,
        alternateTitles,
        isFetching,
        isPopulated,
        episodesError,
        episodeFilesError,
        hasEpisodes: toolbarState.hasEpisodes,
        hasMonitoredEpisodes: toolbarState.hasMonitoredEpisodes,
        hasEpisodeFiles: toolbarState.hasEpisodeFiles,
        hasQBittorrent,
        isDownloadClientsPopulated: downloadClients?.isPopulated ?? false,
        isDownloadClientsFetching: downloadClients?.isFetching ?? false,
        previousSeries,
        nextSeries,
        safeForWorkMode,
        view,
        monitorStatusFilter,
        qualityFilter: resolvedQualityFilter,
        runtimeFilter: resolvedRuntimeFilter,
        cardSize: cardSize || 200,
        maxEpisodeRuntime,
        sortKey:
          view === 'unifiedGrid'
            ? toSeriesDetailsSortKey(unifiedGridSortKey)
            : episodeSortKey,
        sortDirection:
          view === 'unifiedGrid'
            ? unifiedGridSortDirection
            : episodeSortDirection,
        selectableItems: getSeriesDetailsSelectableEpisodes({
          view,
          sceneOrder,
          episodes: sortedEpisodes.items,
          episodeFiles: episodeFileItems,
          seasons: series.seasons,
          monitorStatusFilter,
          qualityFilter: resolvedQualityFilter,
          runtimeFilter: resolvedRuntimeFilter,
          maxEpisodeRuntime,
        }),
      };
    }
  );
}

function createMapStateToProps() {
  return createSelector(
    createSeriesDetailsSelector(),
    createCommandStatusSelector(),
    (details, commandStatus) => {
      if (!commandStatus) {
        return details;
      }

      return {
        ...details,
        ...commandStatus,
      };
    }
  );
}

const mapDispatchToProps = (dispatch: ThunkDispatch) => {
  return {
    ...bindActionCreators(
      {
        fetchEpisodes,
        refreshSeriesEpisodes,
        clearEpisodes,
        fetchEpisodeFiles,
        refreshSeriesEpisodeFiles,
        clearEpisodeFiles,
        toggleSeriesMonitored,
        fetchQueueDetails,
        clearQueueDetails,
        executeCommand,
        setSeriesDetailsView,
        setSeriesDetailsMonitorStatusFilter,
        setSeriesDetailsQualityFilter,
        setSeriesDetailsRuntimeFilter,
        setSeriesDetailsCardSize,
        setSeriesDetailsSort,
        setSeriesDetailsActiveSeries,
        fetchSeriesDetailsFilterBounds,
        fetchSeriesDetailsEpisodeOrder,
        clearSeriesDetailsUnifiedGrid,
        syncSeriesDetailsUnifiedGridSort,
        fetchDownloadClients,
      },
      dispatch
    ),

    resetRuntimeFilterForSeriesLoad() {
      dispatch(
        setSeriesDetailsRuntimeFilter({ runtimeFilter: defaultRuntimeFilter })
      );
      dispatch(
        set({
          section: seriesDetailsSection,
          maxEpisodeRuntime: 0,
          isFilterBoundsPopulated: false,
          isFilterBoundsFetching: false,
          filterBoundsError: null,
        })
      );
    },
  };
};

interface SeriesDetailsConnectorProps
  extends Omit<
    PropsOf<typeof SeriesDetails>,
    | 'onMonitorTogglePress'
    | 'onRefreshPress'
    | 'onSearchPress'
    | 'onViewSelect'
    | 'onStatusSelect'
    | 'onQualityFilterChange'
    | 'onRuntimeFilterChange'
    | 'onCardSizeChange'
    | 'onSortSelect'
  > {
  id: number;
  titleSlug: string;
  view: string;
  monitorStatusFilter: string;

  setSeriesDetailsSort(payload: { sortKey: string }): void;
  syncSeriesDetailsUnifiedGridSort(): void;
  isSeriesRefreshing: boolean;
  allSeriesRefreshing: boolean;
  isRefreshing: boolean;
  isRenamingFiles: boolean;
  isRenamingSeries: boolean;
  fetchEpisodes(payload: { seriesId: number; includeImages: boolean }): void;
  refreshSeriesEpisodes(payload: { seriesId: number }): void;
  clearEpisodes(): void;
  fetchEpisodeFiles(payload: { seriesId: number }): void;
  refreshSeriesEpisodeFiles(payload: { seriesId: number }): void;
  clearEpisodeFiles(): void;
  toggleSeriesMonitored(payload: {
    seriesId: number;
    monitored: boolean;
  }): void;
  fetchQueueDetails(payload: { seriesId: number }): void;
  clearQueueDetails(): void;
  executeCommand(payload: { name: string; seriesId: number }): void;
  setSeriesDetailsView(payload: { view: string }): void;
  setSeriesDetailsMonitorStatusFilter(payload: {
    monitorStatusFilter: unknown;
  }): void;
  setSeriesDetailsQualityFilter(payload: { qualityFilter: unknown }): void;
  setSeriesDetailsRuntimeFilter(payload: { runtimeFilter: unknown }): void;
  setSeriesDetailsCardSize(payload: { cardSize: number }): void;
  setSeriesDetailsActiveSeries(payload: { seriesId: number }): void;
  fetchSeriesDetailsFilterBounds(payload: { seriesId: number }): void;
  fetchSeriesDetailsEpisodeOrder(payload: { seriesId: number }): void;
  clearSeriesDetailsUnifiedGrid(): void;
  resetRuntimeFilterForSeriesLoad(): void;
  fetchDownloadClients(): void;
  isDownloadClientsPopulated?: boolean;
  isDownloadClientsFetching?: boolean;
}

class SeriesDetailsConnector extends Component<SeriesDetailsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    registerPagePopulator(this.onSeriesUpdated, ['seriesUpdated']);
    this.props.resetRuntimeFilterForSeriesLoad();
    this.populate();

    const { isDownloadClientsPopulated, isDownloadClientsFetching } =
      this.props;

    if (!isDownloadClientsPopulated && !isDownloadClientsFetching) {
      this.props.fetchDownloadClients();
    }
  }

  componentDidUpdate(prevProps: SeriesDetailsConnectorProps) {
    const {
      id,
      view,
      isSeriesRefreshing,
      allSeriesRefreshing,
      isRenamingFiles,
      isRenamingSeries,
    } = this.props;

    if (
      (prevProps.isSeriesRefreshing && !isSeriesRefreshing) ||
      (prevProps.allSeriesRefreshing && !allSeriesRefreshing) ||
      (prevProps.isRenamingFiles && !isRenamingFiles) ||
      (prevProps.isRenamingSeries && !isRenamingSeries)
    ) {
      this.refreshInPlace();
    }

    if (prevProps.id !== id) {
      this.unpopulate();
      this.props.resetRuntimeFilterForSeriesLoad();
      this.populate();
      return;
    }

    if (prevProps.view !== view) {
      this.populateForView(view);
    }
  }

  componentWillUnmount() {
    unregisterPagePopulator(this.onSeriesUpdated);
    this.unpopulate();
  }

  //
  // Control

  onSeriesUpdated = (body?: { resource?: { id?: number } }) => {
    if (body) {
      const updatedSeriesId = body.resource && body.resource.id;

      if (updatedSeriesId !== this.props.id) {
        return;
      }

      if (this.props.isSeriesRefreshing || this.props.allSeriesRefreshing) {
        return;
      }
    }

    this.refreshInPlace();
  };

  refreshInPlace = () => {
    const seriesId = this.props.id;

    this.props.fetchSeriesDetailsFilterBounds({ seriesId });
    this.props.fetchQueueDetails({ seriesId });
    this.refreshForView(this.props.view);
  };

  refreshForView = (view: string) => {
    const seriesId = this.props.id;

    this.props.setSeriesDetailsActiveSeries({ seriesId });

    if (view === 'unifiedGrid') {
      this.props.fetchSeriesDetailsEpisodeOrder({ seriesId });
      return;
    }

    this.props.refreshSeriesEpisodes({ seriesId });
    this.props.refreshSeriesEpisodeFiles({ seriesId });
  };

  populate = () => {
    const seriesId = this.props.id;

    this.props.fetchSeriesDetailsFilterBounds({ seriesId });
    this.populateForView(this.props.view);
    this.props.fetchQueueDetails({ seriesId });
  };

  populateForView = (view: string) => {
    const seriesId = this.props.id;

    this.props.setSeriesDetailsActiveSeries({ seriesId });

    if (view === 'unifiedGrid') {
      this.props.syncSeriesDetailsUnifiedGridSort();
      this.props.clearEpisodes();
      this.props.clearEpisodeFiles();
      this.props.clearSeriesDetailsUnifiedGrid();
      return;
    }

    this.props.clearSeriesDetailsUnifiedGrid();
    this.props.fetchEpisodes({ seriesId, includeImages: true });
    this.props.fetchEpisodeFiles({ seriesId });
  };

  unpopulate = () => {
    this.props.clearEpisodes();
    this.props.clearEpisodeFiles();
    this.props.clearSeriesDetailsUnifiedGrid();
    this.props.clearQueueDetails();
  };

  //
  // Listeners

  onMonitorTogglePress = (monitored: boolean) => {
    this.props.toggleSeriesMonitored({
      seriesId: this.props.id,
      monitored,
    });
  };

  onRefreshPress = () => {
    this.props.executeCommand({
      name: commandNames.REFRESH_SERIES,
      seriesId: this.props.id,
    });
  };

  onSearchPress = () => {
    this.props.executeCommand({
      name: commandNames.SERIES_SEARCH,
      seriesId: this.props.id,
    });
  };

  onViewSelect = (view: string) => {
    this.props.setSeriesDetailsView({ view });
  };

  onStatusSelect = (monitorStatusFilter: string) => {
    this.props.setSeriesDetailsMonitorStatusFilter({ monitorStatusFilter });
  };

  onQualityFilterChange = (qualityFilter: AnyObject) => {
    this.props.setSeriesDetailsQualityFilter({ qualityFilter });
  };

  onRuntimeFilterChange = (runtimeFilter: AnyObject) => {
    this.props.setSeriesDetailsRuntimeFilter({ runtimeFilter });
  };

  onCardSizeChange = (cardSize: number) => {
    this.props.setSeriesDetailsCardSize({ cardSize });
  };

  onSortSelect = (sortKey: string) => {
    this.props.setSeriesDetailsSort({ sortKey });
  };

  //
  // Render

  render() {
    return (
      <SeriesDetails
        {...this.props}
        onMonitorTogglePress={this.onMonitorTogglePress}
        onRefreshPress={this.onRefreshPress}
        onSearchPress={this.onSearchPress}
        onViewSelect={this.onViewSelect}
        onStatusSelect={this.onStatusSelect}
        onQualityFilterChange={this.onQualityFilterChange}
        onRuntimeFilterChange={this.onRuntimeFilterChange}
        onCardSizeChange={this.onCardSizeChange}
        onSortSelect={this.onSortSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(SeriesDetailsConnector as AnyValue) as unknown as ComponentType<{
  titleSlug: string;
}>;
