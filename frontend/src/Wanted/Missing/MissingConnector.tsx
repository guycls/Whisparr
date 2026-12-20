import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import withCurrentPage from 'Components/withCurrentPage';
import { executeCommand } from 'Store/Actions/commandActions';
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
import Missing from './Missing';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.wanted.missing,
    createCommandExecutingSelector(commandNames.MISSING_EPISODE_SEARCH),
    (missing, isSearchingForMissingEpisodes) => {
      return {
        isSearchingForMissingEpisodes,
        isSaving: missing.items.filter((m) => m.isSaving).length > 1,
        ...missing,
      };
    }
  );
}

const mapDispatchToProps = {
  ...wantedActions,
  executeCommand,
  fetchQueueDetails,
  clearQueueDetails,
};

type WantedStateProps = ReturnType<ReturnType<typeof createMapStateToProps>> &
  Pick<PropsOf<typeof Missing>, 'batchToggleMissingEpisodes'>;

interface MissingConnectorProps {
  useCurrentPage: boolean;
  items: AnyObject[];
  fetchMissing(): void;
  gotoMissingFirstPage(): void;
  gotoMissingPreviousPage(): void;
  gotoMissingNextPage(): void;
  gotoMissingLastPage(): void;
  gotoMissingPage(payload: { page: number }): void;
  setMissingSort(payload: { sortKey: string }): void;
  setMissingFilter(payload: { selectedFilterKey: string | number }): void;
  setMissingTableOption(payload: AnyObject): void;
  clearMissing(): void;
  executeCommand(payload: AnyObject): void;
  fetchQueueDetails(payload: { episodeIds: number[] }): void;
  clearQueueDetails(): void;
}

class MissingConnector extends Component<MissingConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { useCurrentPage, fetchMissing, gotoMissingFirstPage } = this.props;

    registerPagePopulator(this.repopulate, [
      'episodeFileUpdated',
      'episodeFileDeleted',
    ]);

    if (useCurrentPage) {
      fetchMissing();
    } else {
      gotoMissingFirstPage();
    }
  }

  componentDidUpdate(prevProps: MissingConnectorProps) {
    if (hasDifferentItems(prevProps.items, this.props.items)) {
      const episodeIds = selectUniqueIds<AnyObject, number>(
        this.props.items,
        'id'
      );
      this.props.fetchQueueDetails({ episodeIds });
    }
  }

  componentWillUnmount() {
    unregisterPagePopulator(this.repopulate);
    this.props.clearMissing();
    this.props.clearQueueDetails();
  }

  //
  // Control

  repopulate = () => {
    this.props.fetchMissing();
  };

  //
  // Listeners

  onFirstPagePress = () => {
    this.props.gotoMissingFirstPage();
  };

  onPreviousPagePress = () => {
    this.props.gotoMissingPreviousPage();
  };

  onNextPagePress = () => {
    this.props.gotoMissingNextPage();
  };

  onLastPagePress = () => {
    this.props.gotoMissingLastPage();
  };

  onPageSelect = (page: number) => {
    this.props.gotoMissingPage({ page });
  };

  onSortPress = (sortKey: string) => {
    this.props.setMissingSort({ sortKey });
  };

  onFilterSelect = (selectedFilterKey: string | number) => {
    this.props.setMissingFilter({ selectedFilterKey });
  };

  onTableOptionChange = (payload: AnyObject) => {
    this.props.setMissingTableOption(payload);

    if (payload.pageSize) {
      this.props.gotoMissingFirstPage();
    }
  };

  onSearchSelectedPress = (selected: number[]) => {
    this.props.executeCommand({
      name: commandNames.EPISODE_SEARCH,
      episodeIds: selected,
      commandFinished: this.repopulate,
    });
  };

  onSearchAllMissingPress = (monitored: boolean) => {
    this.props.executeCommand({
      name: commandNames.MISSING_EPISODE_SEARCH,
      monitored,
      commandFinished: this.repopulate,
    });
  };

  //
  // Render

  render() {
    return (
      <Missing
        onFirstPagePress={this.onFirstPagePress}
        onPreviousPagePress={this.onPreviousPagePress}
        onNextPagePress={this.onNextPagePress}
        onLastPagePress={this.onLastPagePress}
        onPageSelect={this.onPageSelect}
        onSortPress={this.onSortPress}
        onFilterSelect={this.onFilterSelect}
        onTableOptionChange={this.onTableOptionChange}
        onSearchSelectedPress={this.onSearchSelectedPress}
        onSearchAllMissingPress={this.onSearchAllMissingPress}
        {...(this.props as unknown as WantedStateProps)}
      />
    );
  }
}

export default withCurrentPage(
  connect(createMapStateToProps, mapDispatchToProps)(MissingConnector)
);
