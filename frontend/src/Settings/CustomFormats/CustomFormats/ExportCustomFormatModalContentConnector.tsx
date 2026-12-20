import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { fetchCustomFormatSpecifications } from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject, AnyValue } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import ExportCustomFormatModalContent from './ExportCustomFormatModalContent';

const omittedProperties = ['id', 'implementationName', 'infoLink'];

function replacer(key: string, value: AnyValue) {
  if (omittedProperties.includes(key)) {
    return undefined;
  }

  // provider fields
  if (key === 'fields') {
    return value.reduce((acc: AnyObject, cur: AnyObject) => {
      acc[cur.name] = cur.value;
      return acc;
    }, {});
  }

  // regular setting values
  if (value.hasOwnProperty('value')) {
    return value.value;
  }

  return value;
}

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.advancedSettings,
    createProviderSettingsSelector('customFormats'),
    (state: AppState) => state.settings.customFormatSpecifications,
    (advancedSettings, customFormat, specifications) => {
      const json = customFormat.item
        ? JSON.stringify(customFormat.item, replacer, 2)
        : '';
      return {
        advancedSettings,
        ...customFormat,
        json,
        specificationsPopulated: specifications.isPopulated,
        specifications: specifications.items,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchCustomFormatSpecifications,
};

interface ExportCustomFormatModalContentConnectorProps
  extends PropsOf<typeof ExportCustomFormatModalContent> {
  id?: number;
  fetchCustomFormatSpecifications(payload: { id?: number }): void;
}

class ExportCustomFormatModalContentConnector extends Component<ExportCustomFormatModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const { id } = this.props;
    this.props.fetchCustomFormatSpecifications({ id });
  }

  //
  // Render

  render() {
    return <ExportCustomFormatModalContent {...this.props} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ExportCustomFormatModalContentConnector);
