import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { setAddSeriesDefault } from 'Store/Actions/addSeriesActions';
import {
  clearImportSeries,
  importSeries,
  setImportSeriesValue,
} from 'Store/Actions/importSeriesActions';
import { fetchRootFolders } from 'Store/Actions/rootFolderActions';
import { AnyObject } from 'typings/dynamic';
import ImportSeries from './ImportSeries';

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { match }: { match: AnyObject }) => match,
    (state: AppState) => state.rootFolders,
    (state: AppState) => state.addSeries,
    (state: AppState) => state.importSeries,
    (state: AppState) => state.settings.qualityProfiles,
    (match, rootFolders, addSeries, importSeriesState, qualityProfiles) => {
      const {
        isFetching: rootFoldersFetching,
        isPopulated: rootFoldersPopulated,
        error: rootFoldersError,
        items,
      } = rootFolders;

      const rootFolderId = parseInt(match.params.rootFolderId);

      const result = {
        rootFolderId,
        rootFoldersFetching,
        rootFoldersPopulated,
        rootFoldersError,
        qualityProfiles: qualityProfiles.items,
        defaultQualityProfileId: addSeries.defaults.qualityProfileId,
      };

      if (items.length) {
        const rootFolder = _.find(items, { id: rootFolderId });

        return {
          ...result,
          ...rootFolder,
          items: importSeriesState.items,
        };
      }

      return result;
    }
  );
}

const mapDispatchToProps = {
  dispatchSetImportSeriesValue: setImportSeriesValue,
  dispatchImportSeries: importSeries,
  dispatchClearImportSeries: clearImportSeries,
  dispatchFetchRootFolders: fetchRootFolders,
  dispatchSetAddSeriesDefault: setAddSeriesDefault,
};

interface ImportSeriesConnectorProps {
  match: AnyObject;
  rootFolderId: number;
  rootFoldersFetching: boolean;
  rootFoldersPopulated: boolean;
  qualityProfiles: AnyObject[];
  defaultQualityProfileId: number;
  dispatchSetImportSeriesValue(payload: AnyObject): void;
  dispatchImportSeries(payload: { ids: string[] }): void;
  dispatchClearImportSeries(): void;
  dispatchFetchRootFolders(payload: { id: number; timeout: boolean }): void;
  dispatchSetAddSeriesDefault(setDefaultPayload: unknown): void;
}

class ImportSeriesConnector extends Component<ImportSeriesConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const {
      rootFolderId,
      qualityProfiles,
      defaultQualityProfileId,
      dispatchFetchRootFolders,
      dispatchSetAddSeriesDefault,
    } = this.props;

    dispatchFetchRootFolders({ id: rootFolderId, timeout: false });

    let setDefaults = false;
    const setDefaultPayload: AnyObject = {};

    if (
      !defaultQualityProfileId ||
      !qualityProfiles.some((p) => p.id === defaultQualityProfileId)
    ) {
      setDefaults = true;
      setDefaultPayload.qualityProfileId = qualityProfiles[0].id;
    }

    if (setDefaults) {
      dispatchSetAddSeriesDefault(setDefaultPayload);
    }
  }

  componentWillUnmount() {
    this.props.dispatchClearImportSeries();
  }

  //
  // Listeners

  onInputChange = (ids: string[], name: string, value: unknown) => {
    this.props.dispatchSetAddSeriesDefault({ [name]: value });

    ids.forEach((id) => {
      this.props.dispatchSetImportSeriesValue({
        id,
        [name]: value,
      });
    });
  };

  onImportPress = (ids: string[]) => {
    this.props.dispatchImportSeries({ ids });
  };

  //
  // Render

  render() {
    return (
      <ImportSeries
        {...this.props}
        onInputChange={this.onInputChange}
        onImportPress={this.onImportPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ImportSeriesConnector);
