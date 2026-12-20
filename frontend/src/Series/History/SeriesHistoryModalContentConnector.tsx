import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  clearSeriesHistory,
  fetchSeriesHistory,
  seriesHistoryMarkAsFailed,
} from 'Store/Actions/seriesHistoryActions';
import { PropsOf } from 'typings/props';
import SeriesHistoryModalContent from './SeriesHistoryModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.seriesHistory,
    (seriesHistory) => {
      return seriesHistory;
    }
  );
}

const mapDispatchToProps = {
  fetchSeriesHistory,
  clearSeriesHistory,
  seriesHistoryMarkAsFailed,
};

interface SeriesHistoryModalContentConnectorProps
  extends Omit<
    PropsOf<typeof SeriesHistoryModalContent>,
    'onMarkAsFailedPress'
  > {
  seriesId: number;
  seasonNumber?: number;
  fetchSeriesHistory(payload: {
    seriesId: number;
    seasonNumber?: number;
  }): void;
  clearSeriesHistory(): void;
  seriesHistoryMarkAsFailed(payload: {
    historyId: number;
    seriesId: number;
    seasonNumber?: number;
  }): void;
}

class SeriesHistoryModalContentConnector extends Component<SeriesHistoryModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { seriesId, seasonNumber } = this.props;

    this.props.fetchSeriesHistory({
      seriesId,
      seasonNumber,
    });
  }

  componentWillUnmount() {
    this.props.clearSeriesHistory();
  }

  //
  // Listeners

  onMarkAsFailedPress = (historyId: number) => {
    const { seriesId, seasonNumber } = this.props;

    this.props.seriesHistoryMarkAsFailed({
      historyId,
      seriesId,
      seasonNumber,
    });
  };

  //
  // Render

  render() {
    return (
      <SeriesHistoryModalContent
        {...this.props}
        onMarkAsFailedPress={this.onMarkAsFailedPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(SeriesHistoryModalContentConnector);
