import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import { updateSeriesMonitor } from 'Store/Actions/seriesActions';
import { InputChanged } from 'typings/inputs';
import MonitoringOptionsModalContent from './MonitoringOptionsModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.series,
    (seriesState) => {
      const { isSaving, saveError } = seriesState;

      return {
        isSaving,
        saveError,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchUpdateMonitoringOptions: updateSeriesMonitor,
};

interface MonitoringOptionsModalContentConnectorProps {
  seriesId: number;
  isSaving: boolean;
  saveError?: Error | null;
  dispatchUpdateMonitoringOptions(payload: {
    seriesIds: number[];
    monitor: string;
    shouldFetchEpisodesAfterUpdate: boolean;
  }): void;
  onModalClose(didSave?: boolean): void;
}

class MonitoringOptionsModalContentConnector extends Component<MonitoringOptionsModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate(prevProps: MonitoringOptionsModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose(true);
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.setState({ name, value });
  };

  onSavePress = ({ monitor }: { monitor: string }) => {
    this.props.dispatchUpdateMonitoringOptions({
      seriesIds: [this.props.seriesId],
      monitor,
      shouldFetchEpisodesAfterUpdate: true,
    });
  };

  //
  // Render

  render() {
    return (
      <MonitoringOptionsModalContent
        {...this.props}
        onInputChange={this.onInputChange}
        onSavePress={this.onSavePress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(MonitoringOptionsModalContentConnector);
