import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  cloneCustomFormatSpecification,
  deleteCustomFormatSpecification,
  fetchCustomFormatSpecifications,
  saveCustomFormat,
  setCustomFormatValue,
} from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditCustomFormatModalContent from './EditCustomFormatModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createProviderSettingsSelector('customFormats'),
    (state: AppState) => state.settings.customFormatSpecifications,
    (advancedSettings, customFormat, specifications) => {
      return {
        advancedSettings,
        ...customFormat,
        specificationsPopulated: specifications.isPopulated,
        specifications: specifications.items,
      };
    }
  );
}

const mapDispatchToProps = {
  setCustomFormatValue,
  saveCustomFormat,
  fetchCustomFormatSpecifications,
  cloneCustomFormatSpecification,
  deleteCustomFormatSpecification,
};

interface EditCustomFormatModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditCustomFormatModalContent>,
    | 'onSavePress'
    | 'onInputChange'
    | 'onCloneSpecificationPress'
    | 'onConfirmDeleteSpecification'
  > {
  id?: number;
  tagsFromId?: number;
  isFetching: boolean;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  setCustomFormatValue(payload: { name: string; value: unknown }): void;
  saveCustomFormat(payload: { id?: number }): void;
  fetchCustomFormatSpecifications(payload: { id?: number }): void;
  cloneCustomFormatSpecification(payload: { id?: number }): void;
  deleteCustomFormatSpecification(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditCustomFormatModalContentConnector extends Component<EditCustomFormatModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { id, tagsFromId } = this.props;
    this.props.fetchCustomFormatSpecifications({ id: tagsFromId || id });
  }

  componentDidUpdate(prevProps: EditCustomFormatModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setCustomFormatValue({ name, value });
  };

  onSavePress = () => {
    this.props.saveCustomFormat({ id: this.props.id });
  };

  onCloneSpecificationPress = (id: number) => {
    this.props.cloneCustomFormatSpecification({ id });
  };

  onConfirmDeleteSpecification = (id: number) => {
    this.props.deleteCustomFormatSpecification({ id });
  };

  //
  // Render

  render() {
    return (
      <EditCustomFormatModalContent
        {...this.props}
        onSavePress={this.onSavePress}
        onInputChange={this.onInputChange}
        onCloneSpecificationPress={this.onCloneSpecificationPress}
        onConfirmDeleteSpecification={this.onConfirmDeleteSpecification}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditCustomFormatModalContentConnector);
