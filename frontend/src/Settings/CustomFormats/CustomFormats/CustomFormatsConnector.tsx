import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import {
  cloneCustomFormat,
  deleteCustomFormat,
  fetchCustomFormats,
} from 'Store/Actions/settingsActions';
import createSortedSectionSelector from 'Store/Selectors/createSortedSectionSelector';
import { PropsOf } from 'typings/props';
import sortByProp from 'Utilities/Array/sortByProp';
import CustomFormats from './CustomFormats';

function createMapStateToProps() {
  return createSelector(
    createSortedSectionSelector('settings.customFormats', sortByProp('name')),
    (customFormats) => customFormats
  );
}

const mapDispatchToProps = {
  dispatchFetchCustomFormats: fetchCustomFormats,
  dispatchDeleteCustomFormat: deleteCustomFormat,
  dispatchCloneCustomFormat: cloneCustomFormat,
};

interface CustomFormatsConnectorProps
  extends Omit<
    PropsOf<typeof CustomFormats>,
    'onConfirmDeleteCustomFormat' | 'onCloneCustomFormatPress'
  > {
  dispatchFetchCustomFormats(): void;
  dispatchDeleteCustomFormat(payload: { id: number }): void;
  dispatchCloneCustomFormat(payload: { id: number }): void;
}

class CustomFormatsConnector extends Component<CustomFormatsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.dispatchFetchCustomFormats();
  }

  //
  // Listeners

  onConfirmDeleteCustomFormat = (id: number) => {
    this.props.dispatchDeleteCustomFormat({ id });
  };

  onCloneCustomFormatPress = (id: number) => {
    this.props.dispatchCloneCustomFormat({ id });
  };

  //
  // Render

  render() {
    return (
      <CustomFormats
        onConfirmDeleteCustomFormat={this.onConfirmDeleteCustomFormat}
        onCloneCustomFormatPress={this.onCloneCustomFormatPress}
        {...this.props}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(CustomFormatsConnector);
