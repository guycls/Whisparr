import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchDelayProfiles,
  fetchDownloadClients,
  fetchImportLists,
  fetchIndexers,
  fetchNotifications,
  fetchReleaseProfiles,
} from 'Store/Actions/settingsActions';
import { fetchTagDetails, fetchTags } from 'Store/Actions/tagActions';
import { PropsOf } from 'typings/props';
import Tags from './Tags';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.tags,
    (tags) => {
      const isFetching = tags.isFetching || tags.details.isFetching;
      const error = tags.error || tags.details.error;
      const isPopulated = tags.isPopulated && tags.details.isPopulated;

      return {
        ...tags,
        isFetching,
        error,
        isPopulated,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchTags: fetchTags,
  dispatchFetchTagDetails: fetchTagDetails,
  dispatchFetchDelayProfiles: fetchDelayProfiles,
  dispatchFetchImportLists: fetchImportLists,
  dispatchFetchNotifications: fetchNotifications,
  dispatchFetchReleaseProfiles: fetchReleaseProfiles,
  dispatchFetchIndexers: fetchIndexers,
  dispatchFetchDownloadClients: fetchDownloadClients,
};

interface MetadatasConnectorProps extends PropsOf<typeof Tags> {
  dispatchFetchTags(): void;
  dispatchFetchTagDetails(): void;
  dispatchFetchDelayProfiles(): void;
  dispatchFetchImportLists(): void;
  dispatchFetchNotifications(): void;
  dispatchFetchReleaseProfiles(): void;
  dispatchFetchIndexers(): void;
  dispatchFetchDownloadClients(): void;
}

class MetadatasConnector extends Component<MetadatasConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const {
      dispatchFetchTags,
      dispatchFetchTagDetails,
      dispatchFetchDelayProfiles,
      dispatchFetchImportLists,
      dispatchFetchNotifications,
      dispatchFetchReleaseProfiles,
      dispatchFetchIndexers,
      dispatchFetchDownloadClients,
    } = this.props;

    dispatchFetchTags();
    dispatchFetchTagDetails();
    dispatchFetchDelayProfiles();
    dispatchFetchImportLists();
    dispatchFetchNotifications();
    dispatchFetchReleaseProfiles();
    dispatchFetchIndexers();
    dispatchFetchDownloadClients();
  }

  //
  // Render

  render() {
    return <Tags {...this.props} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(MetadatasConnector);
