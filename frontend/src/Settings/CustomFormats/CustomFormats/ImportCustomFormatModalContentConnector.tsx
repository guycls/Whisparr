import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import {
  clearCustomFormatSpecificationPending,
  deleteAllCustomFormatSpecification,
  fetchCustomFormatSpecificationSchema,
  saveCustomFormatSpecification,
  selectCustomFormatSpecificationSchema,
  setCustomFormatSpecificationFieldValue,
  setCustomFormatSpecificationValue,
  setCustomFormatValue,
} from 'Store/Actions/settingsActions';
import createProviderSettingsSelector from 'Store/Selectors/createProviderSettingsSelector';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import translate from 'Utilities/String/translate';
import ImportCustomFormatModalContent from './ImportCustomFormatModalContent';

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
        specificationSchema: specifications.schema,
      };
    }
  );
}

const mapDispatchToProps = {
  deleteAllCustomFormatSpecification,
  clearCustomFormatSpecificationPending,
  clearPendingChanges,
  saveCustomFormatSpecification,
  selectCustomFormatSpecificationSchema,
  setCustomFormatSpecificationFieldValue,
  setCustomFormatSpecificationValue,
  setCustomFormatValue,
  fetchCustomFormatSpecificationSchema,
};

interface ImportCustomFormatModalContentConnectorProps
  extends Omit<
    PropsOf<typeof ImportCustomFormatModalContent>,
    'onImportPress'
  > {
  specificationSchema: AnyObject[];
  clearPendingChanges(payload: { section: string }): void;
  deleteAllCustomFormatSpecification(): void;
  clearCustomFormatSpecificationPending(): void;
  saveCustomFormatSpecification(): void;
  fetchCustomFormatSpecificationSchema(): void;
  selectCustomFormatSpecificationSchema(payload: {
    implementation: string;
  }): void;
  setCustomFormatSpecificationValue(payload: {
    name: string;
    value: unknown;
  }): void;
  setCustomFormatSpecificationFieldValue(payload: {
    name: string;
    value: unknown;
  }): void;
  setCustomFormatValue(payload: { name: string; value: unknown }): void;
  onModalClose(): void;
}

class ImportCustomFormatModalContentConnector extends Component<ImportCustomFormatModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchCustomFormatSpecificationSchema();
  }

  //
  // Listeners

  clearPending = () => {
    this.props.clearPendingChanges({ section: 'settings.customFormats' });
    this.props.clearCustomFormatSpecificationPending();
    this.props.deleteAllCustomFormatSpecification();
  };

  onImportPress = (payload: string) => {
    this.clearPending();

    try {
      const cf = JSON.parse(payload);
      this.parseCf(cf);
    } catch (err) {
      this.clearPending();
      return {
        message: (err as Error).message,
        detailedMessage: (err as Error).stack,
      };
    }

    return null;
  };

  parseCf = (cf: AnyObject) => {
    for (const [key, value] of Object.entries(cf)) {
      if (key === 'specifications') {
        for (const spec of value) {
          this.parseSpecification(spec);
        }
      } else if (key !== 'id') {
        this.props.setCustomFormatValue({ name: key, value });
      }
    }
  };

  parseSpecification = (spec: AnyObject) => {
    const selectedImplementation = _.find(this.props.specificationSchema, {
      implementation: spec.implementation,
    });

    if (!selectedImplementation) {
      throw new Error(
        translate('CustomFormatUnknownCondition', {
          implementation: spec.implementation,
        })
      );
    }

    this.props.selectCustomFormatSpecificationSchema({
      implementation: spec.implementation,
    });

    for (const [key, value] of Object.entries(spec)) {
      if (key === 'fields') {
        this.parseFields(value, selectedImplementation);
      } else if (key !== 'id') {
        this.props.setCustomFormatSpecificationValue({ name: key, value });
      }
    }

    this.props.saveCustomFormatSpecification();
  };

  parseFields = (fields: AnyObject[], schema: AnyObject) => {
    for (const [key, value] of Object.entries(fields)) {
      const field = _.find(schema.fields, { name: key });
      if (!field) {
        throw new Error(
          translate('CustomFormatUnknownConditionOption', {
            key,
            implementation: schema.implementationName,
          })
        );
      }

      this.props.setCustomFormatSpecificationFieldValue({ name: key, value });
    }
  };

  //
  // Render

  render() {
    return (
      <ImportCustomFormatModalContent
        {...this.props}
        onImportPress={this.onImportPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ImportCustomFormatModalContentConnector);
