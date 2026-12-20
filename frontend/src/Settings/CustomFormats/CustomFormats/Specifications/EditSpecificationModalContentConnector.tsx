import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  clearCustomFormatSpecificationPending,
  saveCustomFormatSpecification,
  setCustomFormatSpecificationFieldValue,
  setCustomFormatSpecificationValue,
} from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditSpecificationModalContent from './EditSpecificationModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createProviderSettingsSelector('customFormatSpecifications'),
    (advancedSettings, specification) => {
      return {
        advancedSettings,
        ...specification,
      };
    }
  );
}

const mapDispatchToProps = {
  setCustomFormatSpecificationValue,
  setCustomFormatSpecificationFieldValue,
  saveCustomFormatSpecification,
  clearCustomFormatSpecificationPending,
};

interface EditSpecificationModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditSpecificationModalContent>,
    'onCancelPress' | 'onSavePress' | 'onInputChange' | 'onFieldChange'
  > {
  id?: number;
  item: AnyObject;
  setCustomFormatSpecificationValue(payload: {
    name: string;
    value: unknown;
  }): void;
  setCustomFormatSpecificationFieldValue(payload: {
    name: string;
    value: unknown;
  }): void;
  clearCustomFormatSpecificationPending(): void;
  saveCustomFormatSpecification(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditSpecificationModalContentConnector extends Component<EditSpecificationModalContentConnectorProps> {
  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setCustomFormatSpecificationValue({ name, value });
  };

  onFieldChange = ({ name, value }: InputChanged) => {
    this.props.setCustomFormatSpecificationFieldValue({ name, value });
  };

  onCancelPress = () => {
    this.props.clearCustomFormatSpecificationPending();
    this.props.onModalClose();
  };

  onSavePress = () => {
    this.props.saveCustomFormatSpecification({ id: this.props.id });
    this.props.onModalClose();
  };

  //
  // Render

  render() {
    return (
      <EditSpecificationModalContent
        {...this.props}
        onCancelPress={this.onCancelPress}
        onSavePress={this.onSavePress}
        onInputChange={this.onInputChange}
        onFieldChange={this.onFieldChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditSpecificationModalContentConnector);
