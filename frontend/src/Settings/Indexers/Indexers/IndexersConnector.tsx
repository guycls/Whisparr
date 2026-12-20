import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import {
  cloneIndexer,
  deleteIndexer,
  fetchIndexers,
} from 'Store/Actions/settingsActions';
import createSortedSectionSelector from 'Store/Selectors/createSortedSectionSelector';
import createTagsSelector from 'Store/Selectors/createTagsSelector';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import sortByProp from 'Utilities/Array/sortByProp';
import Indexers from './Indexers';

function createMapStateToProps() {
  return createSelector(
    createSortedSectionSelector('settings.indexers', sortByProp('name')),
    createTagsSelector(),
    (indexers, tagList) => {
      return {
        ...indexers,
        tagList,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchIndexers: fetchIndexers,
  dispatchDeleteIndexer: deleteIndexer,
  dispatchCloneIndexer: cloneIndexer,
};

interface IndexersConnectorProps
  extends Omit<PropsOf<typeof Indexers>, 'onConfirmDeleteIndexer'> {
  dispatchFetchIndexers(): void;
  dispatchDeleteIndexer(payload: { id: number }): void;
  dispatchCloneIndexer(payload?: AnyObject): void;
}

class IndexersConnector extends Component<IndexersConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.dispatchFetchIndexers();
  }

  //
  // Listeners

  onConfirmDeleteIndexer = (id: number) => {
    this.props.dispatchDeleteIndexer({ id });
  };

  //
  // Render

  render() {
    return (
      <Indexers
        {...this.props}
        onConfirmDeleteIndexer={this.onConfirmDeleteIndexer}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(IndexersConnector);
