import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  fetchQualityDefinitions,
  saveQualityDefinitions,
} from 'Store/Actions/settingsActions';
import { AnyFunction, AnyObject } from 'typings/dynamic';
import { PropsOf } from 'typings/props';
import QualityDefinitions from './QualityDefinitions';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.qualityDefinitions,
    (state: AppState) => state.settings.advancedSettings,
    (qualityDefinitions, advancedSettings) => {
      const items = qualityDefinitions.items.map((item) => {
        const pendingChanges = qualityDefinitions.pendingChanges[item.id] || {};

        return Object.assign({}, item, pendingChanges);
      });

      return {
        ...qualityDefinitions,
        items,
        hasPendingChanges: !_.isEmpty(qualityDefinitions.pendingChanges),
        advancedSettings,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchQualityDefinitions: fetchQualityDefinitions,
  dispatchSaveQualityDefinitions: saveQualityDefinitions,
};

interface QualityDefinitionsConnectorProps
  extends PropsOf<typeof QualityDefinitions> {
  isSaving: boolean;
  hasPendingChanges: boolean;
  dispatchFetchQualityDefinitions(): void;
  dispatchSaveQualityDefinitions(payload?: AnyObject): void;
  onChildMounted(saveCallback: AnyFunction): void;
  onChildStateChange(payload: {
    isSaving: boolean;
    hasPendingChanges: boolean;
  }): void;
}

class QualityDefinitionsConnector extends Component<QualityDefinitionsConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    const {
      dispatchFetchQualityDefinitions,
      dispatchSaveQualityDefinitions,
      onChildMounted,
    } = this.props;

    dispatchFetchQualityDefinitions();
    onChildMounted(dispatchSaveQualityDefinitions);
  }

  componentDidUpdate(prevProps: QualityDefinitionsConnectorProps) {
    const { hasPendingChanges, isSaving, onChildStateChange } = this.props;

    if (
      prevProps.isSaving !== isSaving ||
      prevProps.hasPendingChanges !== hasPendingChanges
    ) {
      onChildStateChange({
        isSaving,
        hasPendingChanges,
      });
    }
  }

  //
  // Render

  render() {
    return <QualityDefinitions {...this.props} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(QualityDefinitionsConnector);
