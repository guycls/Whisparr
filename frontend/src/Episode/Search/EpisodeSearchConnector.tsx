import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import InteractiveSearchConnector from 'InteractiveSearch/InteractiveSearchConnector';
import { executeCommand } from 'Store/Actions/commandActions';
import EpisodeSearch from './EpisodeSearch';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.releases,
    (releases) => {
      return {
        isPopulated: releases.isPopulated,
      };
    }
  );
}

const mapDispatchToProps = {
  executeCommand,
};

interface EpisodeSearchConnectorProps {
  episodeId: number;
  seriesId: number;
  isPopulated: boolean;
  startInteractiveSearch: boolean;
  onModalClose(): void;
  executeCommand(payload: { name: string; episodeIds: number[] }): void;
}

interface EpisodeSearchConnectorState {
  isInteractiveSearchOpen: boolean;
}

class EpisodeSearchConnector extends Component<
  EpisodeSearchConnectorProps,
  EpisodeSearchConnectorState
> {
  //
  // Lifecycle

  constructor(props: EpisodeSearchConnectorProps, context: unknown) {
    super(props, context);

    this.state = {
      isInteractiveSearchOpen: props.startInteractiveSearch,
    };
  }

  componentDidMount() {
    if (this.props.isPopulated) {
      this.setState({ isInteractiveSearchOpen: true });
    }
  }

  //
  // Listeners

  onQuickSearchPress = () => {
    this.props.executeCommand({
      name: commandNames.EPISODE_SEARCH,
      episodeIds: [this.props.episodeId],
    });

    this.props.onModalClose();
  };

  onInteractiveSearchPress = () => {
    this.setState({ isInteractiveSearchOpen: true });
  };

  //
  // Render

  render() {
    const { episodeId, seriesId } = this.props;

    if (this.state.isInteractiveSearchOpen) {
      return (
        <InteractiveSearchConnector
          type="episode"
          searchPayload={{ episodeId, seriesId }}
        />
      );
    }

    return (
      <EpisodeSearch
        {...this.props}
        onQuickSearchPress={this.onQuickSearchPress}
        onInteractiveSearchPress={this.onInteractiveSearchPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EpisodeSearchConnector);
