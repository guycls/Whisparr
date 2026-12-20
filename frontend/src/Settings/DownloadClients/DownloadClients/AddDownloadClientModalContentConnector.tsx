import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchDownloadClientSchema,
  selectDownloadClientSchema,
} from 'Store/Actions/settingsActions';
import { PropsOf } from 'typings/props';
import AddDownloadClientModalContent from './AddDownloadClientModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.downloadClients,
    (downloadClients) => {
      const { isSchemaFetching, isSchemaPopulated, schemaError, schema } =
        downloadClients;

      const usenetDownloadClients = _.filter(schema, { protocol: 'usenet' });
      const torrentDownloadClients = _.filter(schema, { protocol: 'torrent' });

      return {
        isSchemaFetching,
        isSchemaPopulated,
        schemaError,
        usenetDownloadClients,
        torrentDownloadClients,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchDownloadClientSchema,
  selectDownloadClientSchema,
};

interface AddDownloadClientModalContentConnectorProps
  extends Omit<
    PropsOf<typeof AddDownloadClientModalContent>,
    'onDownloadClientSelect'
  > {
  fetchDownloadClientSchema(): void;
  selectDownloadClientSchema(payload: { implementation: string }): void;
  onModalClose(options?: { downloadClientSelected: boolean }): void;
}

class AddDownloadClientModalContentConnector extends Component<AddDownloadClientModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchDownloadClientSchema();
  }

  //
  // Listeners

  onDownloadClientSelect = ({ implementation }: { implementation: string }) => {
    this.props.selectDownloadClientSchema({ implementation });
    this.props.onModalClose({ downloadClientSelected: true });
  };

  //
  // Render

  render() {
    return (
      <AddDownloadClientModalContent
        {...this.props}
        onDownloadClientSelect={this.onDownloadClientSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(AddDownloadClientModalContentConnector);
