import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchCustomFormatSpecificationSchema,
  selectCustomFormatSpecificationSchema,
} from 'Store/Actions/settingsActions';
import { PropsOf } from 'typings/props';
import AddSpecificationModalContent from './AddSpecificationModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.customFormatSpecifications,
    (specifications) => {
      const { isSchemaFetching, isSchemaPopulated, schemaError, schema } =
        specifications;

      return {
        isSchemaFetching,
        isSchemaPopulated,
        schemaError,
        schema,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchCustomFormatSpecificationSchema,
  selectCustomFormatSpecificationSchema,
};

interface AddSpecificationModalContentConnectorProps
  extends Omit<
    PropsOf<typeof AddSpecificationModalContent>,
    'onSpecificationSelect'
  > {
  fetchCustomFormatSpecificationSchema(): void;
  selectCustomFormatSpecificationSchema(payload: {
    implementation: string;
    presetName: string;
  }): void;
  onModalClose(options?: { specificationSelected: boolean }): void;
}

class AddSpecificationModalContentConnector extends Component<AddSpecificationModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchCustomFormatSpecificationSchema();
  }

  //
  // Listeners

  onSpecificationSelect = ({
    implementation,
    name,
  }: {
    implementation: string;
    name: string;
  }) => {
    this.props.selectCustomFormatSpecificationSchema({
      implementation,
      presetName: name,
    });
    this.props.onModalClose({ specificationSelected: true });
  };

  //
  // Render

  render() {
    return (
      <AddSpecificationModalContent
        {...this.props}
        onSpecificationSelect={this.onSpecificationSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(AddSpecificationModalContentConnector);
