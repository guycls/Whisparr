import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { fetchMetadata } from 'Store/Actions/settingsActions';
import createSortedSectionSelector from 'Store/Selectors/createSortedSectionSelector';
import { PropsOf } from 'typings/props';
import sortByProp from 'Utilities/Array/sortByProp';
import Metadatas from './Metadatas';

function createMapStateToProps() {
  return createSelector(
    createSortedSectionSelector('settings.metadata', sortByProp('name')),
    (metadata) => metadata
  );
}

const mapDispatchToProps = {
  fetchMetadata,
};

interface MetadatasConnectorProps extends PropsOf<typeof Metadatas> {
  fetchMetadata(): void;
}

class MetadatasConnector extends Component<MetadatasConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchMetadata();
  }

  //
  // Render

  render() {
    return <Metadatas {...this.props} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(MetadatasConnector);
