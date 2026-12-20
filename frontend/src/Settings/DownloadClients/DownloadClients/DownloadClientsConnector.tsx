import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import {
  deleteDownloadClient,
  fetchDownloadClients,
} from 'Store/Actions/settingsActions';
import createSortedSectionSelector from 'Store/Selectors/createSortedSectionSelector';
import createTagsSelector from 'Store/Selectors/createTagsSelector';
import { PropsOf } from 'typings/props';
import sortByProp from 'Utilities/Array/sortByProp';
import DownloadClients from './DownloadClients';

function createMapStateToProps() {
  return createSelector(
    createSortedSectionSelector('settings.downloadClients', sortByProp('name')),
    createTagsSelector(),
    (downloadClients, tagList) => {
      return {
        ...downloadClients,
        tagList,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchDownloadClients,
  deleteDownloadClient,
};

interface DownloadClientsConnectorProps
  extends Omit<
    PropsOf<typeof DownloadClients>,
    'onConfirmDeleteDownloadClient'
  > {
  fetchDownloadClients(): void;
  deleteDownloadClient(payload: { id: number }): void;
}

class DownloadClientsConnector extends Component<DownloadClientsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchDownloadClients();
  }

  //
  // Listeners

  onConfirmDeleteDownloadClient = (id: number) => {
    this.props.deleteDownloadClient({ id });
  };

  //
  // Render

  render() {
    return (
      <DownloadClients
        {...this.props}
        onConfirmDeleteDownloadClient={this.onConfirmDeleteDownloadClient}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(DownloadClientsConnector);
