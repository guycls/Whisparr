import { push } from 'connected-react-router';
import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import {
  addRootFolder,
  fetchRootFolders,
} from 'Store/Actions/rootFolderActions';
import createRootFoldersSelector from 'Store/Selectors/createRootFoldersSelector';
import createSystemStatusSelector from 'Store/Selectors/createSystemStatusSelector';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import ImportSeriesSelectFolder from './ImportSeriesSelectFolder';

function createMapStateToProps() {
  return createSelector(
    createRootFoldersSelector(),
    createSystemStatusSelector(),
    (rootFolders, systemStatus) => {
      return {
        ...rootFolders,
        isWindows: systemStatus.isWindows,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchRootFolders,
  addRootFolder,
  push,
};

interface ImportSeriesSelectFolderConnectorProps
  extends Omit<
    PropsOf<typeof ImportSeriesSelectFolder>,
    'onNewRootFolderSelect'
  > {
  isSaving: boolean;
  saveError?: Error | null;
  items: AnyObject[];
  fetchRootFolders(): void;
  addRootFolder(payload: { path: string }): void;
  push(path: string): void;
}

class ImportSeriesSelectFolderConnector extends Component<ImportSeriesSelectFolderConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchRootFolders();
  }

  componentDidUpdate(prevProps: ImportSeriesSelectFolderConnectorProps) {
    const { items, isSaving, saveError } = this.props;

    if (prevProps.isSaving && !isSaving && !saveError) {
      const newRootFolders = _.differenceBy(
        items,
        prevProps.items,
        (item) => item.id
      );

      if (newRootFolders.length === 1) {
        this.props.push(
          `${window.Whisparr.urlBase}/add/import/${newRootFolders[0].id}`
        );
      }
    }
  }

  //
  // Listeners

  onNewRootFolderSelect = (path: string) => {
    this.props.addRootFolder({ path });
  };

  //
  // Render

  render() {
    return (
      <ImportSeriesSelectFolder
        {...this.props}
        onNewRootFolderSelect={this.onNewRootFolderSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ImportSeriesSelectFolderConnector);
