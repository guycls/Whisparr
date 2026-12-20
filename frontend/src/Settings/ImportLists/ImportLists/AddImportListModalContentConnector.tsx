import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchImportListSchema,
  selectImportListSchema,
} from 'Store/Actions/settingsActions';
import { AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import AddImportListModalContent from './AddImportListModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.importLists,
    (importLists) => {
      const { isSchemaFetching, isSchemaPopulated, schemaError, schema } =
        importLists;

      const listGroups = _.chain(schema)
        .sortBy((o) => o.listOrder)
        .groupBy('listType')
        .value();

      return {
        isSchemaFetching,
        isSchemaPopulated,
        schemaError,
        listGroups,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchImportListSchema,
  selectImportListSchema,
};

interface AddImportListModalContentConnectorProps
  extends Omit<
    PropsOf<typeof AddImportListModalContent>,
    'onImportListSelect'
  > {
  fetchImportListSchema(): void;
  selectImportListSchema(payload: {
    implementation: string;
    implementationName: string;
    presetName: string;
    minRefreshInterval: unknown;
  }): void;
  onModalClose(options?: { listSelected: boolean }): void;
}

class AddImportListModalContentConnector extends Component<AddImportListModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    this.props.fetchImportListSchema();
  }

  //
  // Listeners

  onImportListSelect = ({
    implementation,
    implementationName,
    name,
    minRefreshInterval,
  }: {
    implementation: string;
    implementationName: string;
    name: string;
    minRefreshInterval: AnyObject;
  }) => {
    this.props.selectImportListSchema({
      implementation,
      implementationName,
      presetName: name,
      minRefreshInterval,
    });
    this.props.onModalClose({ listSelected: true });
  };

  //
  // Render

  render() {
    return (
      <AddImportListModalContent
        {...this.props}
        onImportListSelect={this.onImportListSelect}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(AddImportListModalContentConnector);
