import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import withCurrentPage from 'Components/withCurrentPage';
import { executeCommand } from 'Store/Actions/commandActions';
import {
  clearEpisodeFiles,
  fetchEpisodeFiles,
} from 'Store/Actions/episodeFileActions';
import {
  clearQueueDetails,
  fetchQueueDetails,
} from 'Store/Actions/queueActions';
import * as wantedActions from 'Store/Actions/wantedActions';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import hasDifferentItems from 'Utilities/Object/hasDifferentItems';
import selectUniqueIds from 'Utilities/Object/selectUniqueIds';
import {
  registerPagePopulator,
  unregisterPagePopulator,
} from 'Utilities/pagePopulator';
import CutoffUnmet from './CutoffUnmet';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.wanted.cutoffUnmet,
    createCommandExecutingSelector(commandNames.CUTOFF_UNMET_EPISODE_SEARCH),
    (cutoffUnmet, isSearchingForCutoffUnmetEpisodes) => {
      return {
        isSearchingForCutoffUnmetEpisodes,
        isSaving: cutoffUnmet.items.filter((m) => m.isSaving).length > 1,
        ...cutoffUnmet,
      };
    }
  );
}

const mapDispatchToProps = {
  ...wantedActions,
  executeCommand,
  fetchQueueDetails,
  clearQueueDetails,
  fetchEpisodeFiles,
  clearEpisodeFiles,
};

type WantedStateProps = ReturnType<ReturnType<typeof createMapStateToProps>> &
  Pick<PropsOf<typeof CutoffUnmet>, 'batchToggleCutoffUnmetEpisodes'>;

interface CutoffUnmetConnectorProps {
  useCurrentPage: boolean;
  items: AnyObject[];
  fetchCutoffUnmet(): void;
  gotoCutoffUnmetFirstPage(): void;
  gotoCutoffUnmetPreviousPage(): void;
  gotoCutoffUnmetNextPage(): void;
  gotoCutoffUnmetLastPage(): void;
  gotoCutoffUnmetPage(payload: { page: number }): void;
  setCutoffUnmetSort(payload: { sortKey: string }): void;
  setCutoffUnmetFilter(payload: { selectedFilterKey: string | number }): void;
  setCutoffUnmetTableOption(payload: AnyObject): void;
  clearCutoffUnmet(): void;
  executeCommand(payload: AnyObject): void;
  fetchQueueDetails(payload: { episodeIds: number[] }): void;
  clearQueueDetails(): void;
  fetchEpisodeFiles(payload: { episodeFileIds: number[] }): void;
  clearEpisodeFiles(): void;
}

class CutoffUnmetConnector extends Component<CutoffUnmetConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { useCurrentPage, fetchCutoffUnmet, gotoCutoffUnmetFirstPage } =
      this.props;

    registerPagePopulator(this.repopulate, [
      'seriesUpdated',
      'episodeFileUpdated',
      'episodeFileDeleted',
    ]);

    if (useCurrentPage) {
      fetchCutoffUnmet();
    } else {
      gotoCutoffUnmetFirstPage();
    }
  }

  componentDidUpdate(prevProps: CutoffUnmetConnectorProps) {
    if (hasDifferentItems(prevProps.items, this.props.items)) {
      const episodeIds = selectUniqueIds<AnyObject, number>(
        this.props.items,
        'id'
      );
      const episodeFileIds = selectUniqueIds<AnyObject, number>(
        this.props.items,
        'episodeFileId'
      );

      this.props.fetchQueueDetails({ episodeIds });

      if (episodeFileIds.length) {
        this.props.fetchEpisodeFiles({ episodeFileIds });
      }
    }
  }

  componentWillUnmount() {
    unregisterPagePopulator(this.repopulate);
    this.props.clearCutoffUnmet();
    this.props.clearQueueDetails();
    this.props.clearEpisodeFiles();
  }

  //
  // Control

  repopulate = () => {
    this.props.fetchCutoffUnmet();
  };
  //
  // Listeners

  onFirstPagePress = () => {
    this.props.gotoCutoffUnmetFirstPage();
  };

  onPreviousPagePress = () => {
    this.props.gotoCutoffUnmetPreviousPage();
  };

  onNextPagePress = () => {
    this.props.gotoCutoffUnmetNextPage();
  };

  onLastPagePress = () => {
    this.props.gotoCutoffUnmetLastPage();
  };

  onPageSelect = (page: number) => {
    this.props.gotoCutoffUnmetPage({ page });
  };

  onSortPress = (sortKey: string) => {
    this.props.setCutoffUnmetSort({ sortKey });
  };

  onFilterSelect = (selectedFilterKey: string | number) => {
    this.props.setCutoffUnmetFilter({ selectedFilterKey });
  };

  onTableOptionChange = (payload: AnyObject) => {
    this.props.setCutoffUnmetTableOption(payload);

    if (payload.pageSize) {
      this.props.gotoCutoffUnmetFirstPage();
    }
  };

  onSearchSelectedPress = (selected: number[]) => {
    this.props.executeCommand({
      name: commandNames.EPISODE_SEARCH,
      episodeIds: selected,
      commandFinished: this.repopulate,
    });
  };

  onSearchAllCutoffUnmetPress = (monitored: boolean) => {
    this.props.executeCommand({
      name: commandNames.CUTOFF_UNMET_EPISODE_SEARCH,
      monitored,
      commandFinished: this.repopulate,
    });
  };

  //
  // Render

  render() {
    return (
      <CutoffUnmet
        onFirstPagePress={this.onFirstPagePress}
        onPreviousPagePress={this.onPreviousPagePress}
        onNextPagePress={this.onNextPagePress}
        onLastPagePress={this.onLastPagePress}
        onPageSelect={this.onPageSelect}
        onSortPress={this.onSortPress}
        onFilterSelect={this.onFilterSelect}
        onTableOptionChange={this.onTableOptionChange}
        onSearchSelectedPress={this.onSearchSelectedPress}
        onSearchAllCutoffUnmetPress={this.onSearchAllCutoffUnmetPress}
        {...(this.props as unknown as WantedStateProps)}
      />
    );
  }
}

export default withCurrentPage(
  connect(createMapStateToProps, mapDispatchToProps)(CutoffUnmetConnector)
);
