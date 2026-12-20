import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  deleteReleaseProfile,
  fetchIndexers,
  fetchReleaseProfiles,
} from 'Store/Actions/settingsActions';
import createTagsSelector from 'Store/Selectors/createTagsSelector';
import { PropsOf } from 'typings/props';
import ReleaseProfiles from './ReleaseProfiles';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.releaseProfiles,
    (state: AppState) => state.settings.indexers,
    createTagsSelector(),
    (releaseProfiles, indexers, tagList) => {
      return {
        ...releaseProfiles,
        tagList,
        isIndexersPopulated: indexers.isPopulated,
        indexerList: indexers.items,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchIndexers,
  fetchReleaseProfiles,
  deleteReleaseProfile,
};

interface ReleaseProfilesConnectorProps
  extends Omit<
    PropsOf<typeof ReleaseProfiles>,
    'onConfirmDeleteReleaseProfile'
  > {
  isIndexersPopulated: boolean;
  fetchReleaseProfiles(): void;
  deleteReleaseProfile(payload: { id: number }): void;
  fetchIndexers(): void;
}

class ReleaseProfilesConnector extends Component<ReleaseProfilesConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchReleaseProfiles();
    if (!this.props.isIndexersPopulated) {
      this.props.fetchIndexers();
    }
  }

  //
  // Listeners

  onConfirmDeleteReleaseProfile = (id: number) => {
    this.props.deleteReleaseProfile({ id });
  };

  //
  // Render

  render() {
    return (
      <ReleaseProfiles
        {...this.props}
        onConfirmDeleteReleaseProfile={this.onConfirmDeleteReleaseProfile}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ReleaseProfilesConnector);
