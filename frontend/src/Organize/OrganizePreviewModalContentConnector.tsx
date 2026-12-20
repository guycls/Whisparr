import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import * as commandNames from 'Commands/commandNames';
import { executeCommand } from 'Store/Actions/commandActions';
import { fetchOrganizePreview } from 'Store/Actions/organizePreviewActions';
import { fetchNamingSettings } from 'Store/Actions/settingsActions';
import createSeriesSelector from 'Store/Selectors/createSeriesSelector';
import { PropsOf } from 'typings/props';
import OrganizePreviewModalContent from './OrganizePreviewModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.organizePreview,
    (state: AppState) => state.settings.naming,
    createSeriesSelector(),
    (organizePreview, naming, series) => {
      const props = { ...organizePreview } as typeof organizePreview & {
        renameEpisodes: boolean;
        episodeFormat: string;
        path: string;
      };
      props.isFetching = organizePreview.isFetching || naming.isFetching;
      props.isPopulated = organizePreview.isPopulated && naming.isPopulated;
      props.error = organizePreview.error || naming.error;
      props.renameEpisodes = naming.item.renameEpisodes;
      props.episodeFormat = naming.item.standardEpisodeFormat;
      props.path = series.path;

      return props;
    }
  );
}

const mapDispatchToProps = {
  fetchOrganizePreview,
  fetchNamingSettings,
  executeCommand,
};

interface OrganizePreviewModalContentConnectorProps
  extends Omit<PropsOf<typeof OrganizePreviewModalContent>, 'onOrganizePress'> {
  seriesId: number;
  seasonNumber?: number;
  fetchOrganizePreview(payload: {
    seriesId: number;
    seasonNumber?: number;
  }): void;
  fetchNamingSettings(): void;
  executeCommand(payload: {
    name: string;
    seriesId: number;
    files: unknown;
  }): void;
  onModalClose(): void;
}

class OrganizePreviewModalContentConnector extends Component<OrganizePreviewModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { seriesId, seasonNumber } = this.props;

    this.props.fetchOrganizePreview({
      seriesId,
      seasonNumber,
    });

    this.props.fetchNamingSettings();
  }

  //
  // Listeners

  onOrganizePress = (files: number[]) => {
    this.props.executeCommand({
      name: commandNames.RENAME_FILES,
      seriesId: this.props.seriesId,
      files,
    });

    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <OrganizePreviewModalContent
        {...this.props}
        onOrganizePress={this.onOrganizePress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(OrganizePreviewModalContentConnector);
