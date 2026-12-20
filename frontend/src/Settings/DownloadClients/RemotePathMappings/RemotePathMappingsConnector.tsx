import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  deleteRemotePathMapping,
  fetchRemotePathMappings,
} from 'Store/Actions/settingsActions';
import { PropsOf } from 'typings/props';
import RemotePathMappings from './RemotePathMappings';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.remotePathMappings,
    (remotePathMappings) => {
      return {
        ...remotePathMappings,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchRemotePathMappings: fetchRemotePathMappings,
  dispatchDeleteRemotePathMapping: deleteRemotePathMapping,
};

interface RemotePathMappingsConnectorProps
  extends Omit<
    PropsOf<typeof RemotePathMappings>,
    'onConfirmDeleteRemotePathMapping'
  > {
  dispatchFetchRemotePathMappings(): void;
  dispatchDeleteRemotePathMapping(payload: { id: number }): void;
}

class RemotePathMappingsConnector extends Component<RemotePathMappingsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.dispatchFetchRemotePathMappings();
  }

  //
  // Listeners

  onConfirmDeleteRemotePathMapping = (id: number) => {
    this.props.dispatchDeleteRemotePathMapping({ id });
  };

  //
  // Render

  render() {
    return (
      <RemotePathMappings
        {...this.state}
        {...this.props}
        onConfirmDeleteRemotePathMapping={this.onConfirmDeleteRemotePathMapping}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(RemotePathMappingsConnector);
