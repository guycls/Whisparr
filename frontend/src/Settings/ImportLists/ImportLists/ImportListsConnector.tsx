import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { fetchRootFolders } from 'Store/Actions/rootFolderActions';
import {
  deleteImportList,
  fetchImportLists,
} from 'Store/Actions/settingsActions';
import createSortedSectionSelector from 'Store/Selectors/createSortedSectionSelector';
import { PropsOf } from 'typings/props';
import sortByProp from 'Utilities/Array/sortByProp';
import ImportLists from './ImportLists';

function createMapStateToProps() {
  return createSelector(
    createSortedSectionSelector('settings.importLists', sortByProp('name')),
    (importLists) => importLists
  );
}

const mapDispatchToProps = {
  fetchImportLists,
  deleteImportList,
  fetchRootFolders,
};

interface ListsConnectorProps
  extends Omit<PropsOf<typeof ImportLists>, 'onConfirmDeleteImportList'> {
  fetchImportLists(): void;
  deleteImportList(payload: { id: number }): void;
  fetchRootFolders(): void;
}

class ListsConnector extends Component<ListsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchImportLists();
    this.props.fetchRootFolders();
  }

  //
  // Listeners

  onConfirmDeleteImportList = (id: number) => {
    this.props.deleteImportList({ id });
  };

  //
  // Render

  render() {
    return (
      <ImportLists
        {...this.props}
        onConfirmDeleteImportList={this.onConfirmDeleteImportList}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ListsConnector);
