import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchIndexerSchema,
  selectIndexerSchema,
} from 'Store/Actions/settingsActions';
import { PropsOf } from 'typings/props';
import AddIndexerModalContent from './AddIndexerModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.indexers,
    (indexers) => {
      const { isSchemaFetching, isSchemaPopulated, schemaError, schema } =
        indexers;

      const usenetIndexers = _.filter(schema, { protocol: 'usenet' });
      const torrentIndexers = _.filter(schema, { protocol: 'torrent' });

      return {
        isSchemaFetching,
        isSchemaPopulated,
        schemaError,
        usenetIndexers,
        torrentIndexers,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchIndexerSchema,
  selectIndexerSchema,
};

interface AddIndexerModalContentConnectorProps
  extends Omit<PropsOf<typeof AddIndexerModalContent>, 'onIndexerSelect'> {
  fetchIndexerSchema(): void;
  selectIndexerSchema(payload: {
    implementation: string;
    implementationName: string;
    presetName: string;
  }): void;
  onModalClose(options?: { indexerSelected: boolean }): void;
}

class AddIndexerModalContentConnector extends Component<AddIndexerModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchIndexerSchema();
  }

  //
  // Listeners

  onIndexerSelect = ({
    implementation,
    implementationName,
    name,
  }: {
    implementation: string;
    implementationName: string;
    name: string;
  }) => {
    this.props.selectIndexerSchema({
      implementation,
      implementationName,
      presetName: name,
    });
    this.props.onModalClose({ indexerSelected: true });
  };

  //
  // Render

  render() {
    return (
      <AddIndexerModalContent
        {...this.props}
        onIndexerSelect={this.onIndexerSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(AddIndexerModalContentConnector);
