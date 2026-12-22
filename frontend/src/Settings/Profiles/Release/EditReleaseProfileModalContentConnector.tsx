import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  saveReleaseProfile,
  setReleaseProfileValue,
} from 'Store/Actions/settingsActions';
import selectSettings from 'Store/Selectors/selectSettings';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditReleaseProfileModalContent from './EditReleaseProfileModalContent';

const newReleaseProfile: AnyObject = {
  enabled: true,
  required: [],
  ignored: [],
  includePreferredWhenRenaming: false,
  tags: [],
  excludedTags: [],
  indexerId: 0,
  airDateRestriction: false,
  airDateGracePeriod: 0,
};

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { id }: { id?: number }) => id,
    (state: AppState) => state.settings.releaseProfiles,
    (id, releaseProfiles) => {
      const { isFetching, error, isSaving, saveError, pendingChanges, items } =
        releaseProfiles;

      const profile = id ? _.find(items, { id }) : newReleaseProfile;
      const settings = selectSettings(profile, pendingChanges, saveError);

      return {
        id,
        isFetching,
        error,
        isSaving,
        saveError,
        item: settings.settings,
        ...settings,
      };
    }
  );
}

const mapDispatchToProps = {
  setReleaseProfileValue,
  saveReleaseProfile,
};

interface EditReleaseProfileModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditReleaseProfileModalContent>,
    'onSavePress' | 'onInputChange'
  > {
  id?: number;
  isFetching: boolean;
  isSaving: boolean;
  saveError?: Error | null;
  item: AnyObject;
  setReleaseProfileValue(payload: { name: string; value: unknown }): void;
  saveReleaseProfile(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditReleaseProfileModalContentConnector extends Component<EditReleaseProfileModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    if (!this.props.id) {
      Object.keys(newReleaseProfile).forEach((name) => {
        this.props.setReleaseProfileValue({
          name,
          value: newReleaseProfile[name],
        });
      });
    }
  }

  componentDidUpdate(prevProps: EditReleaseProfileModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setReleaseProfileValue({ name, value });
  };

  onSavePress = () => {
    this.props.saveReleaseProfile({ id: this.props.id });
  };

  //
  // Render

  render() {
    return (
      <EditReleaseProfileModalContent
        {...this.props}
        onSavePress={this.onSavePress}
        onInputChange={this.onInputChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditReleaseProfileModalContentConnector);
