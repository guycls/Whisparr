import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  clearEpisodeHistory,
  episodeHistoryMarkAsFailed,
  fetchEpisodeHistory,
} from 'Store/Actions/episodeHistoryActions';
import { PropsOf } from 'typings/props';
import EpisodeHistory from './EpisodeHistory';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.episodeHistory,
    (episodeHistory) => {
      return episodeHistory;
    }
  );
}

const mapDispatchToProps = {
  fetchEpisodeHistory,
  clearEpisodeHistory,
  episodeHistoryMarkAsFailed,
};

interface EpisodeHistoryConnectorProps
  extends Omit<PropsOf<typeof EpisodeHistory>, 'onMarkAsFailedPress'> {
  episodeId: number;
  fetchEpisodeHistory(payload: { episodeId: number }): void;
  clearEpisodeHistory(): void;
  episodeHistoryMarkAsFailed(payload: {
    historyId: number;
    episodeId: number;
  }): void;
}

class EpisodeHistoryConnector extends Component<EpisodeHistoryConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchEpisodeHistory({ episodeId: this.props.episodeId });
  }

  componentWillUnmount() {
    this.props.clearEpisodeHistory();
  }

  //
  // Listeners

  onMarkAsFailedPress = (historyId: number) => {
    this.props.episodeHistoryMarkAsFailed({
      historyId,
      episodeId: this.props.episodeId,
    });
  };

  //
  // Render

  render() {
    return (
      <EpisodeHistory
        {...this.props}
        onMarkAsFailedPress={this.onMarkAsFailedPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EpisodeHistoryConnector);
