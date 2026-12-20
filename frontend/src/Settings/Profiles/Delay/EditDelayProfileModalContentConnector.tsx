import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error as AppError } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import {
  saveDelayProfile,
  setDelayProfileValue,
} from 'Store/Actions/settingsActions';
import selectSettings from 'Store/Selectors/selectSettings';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import EditDelayProfileModalContent from './EditDelayProfileModalContent';

const newDelayProfile: AnyObject = {
  enableUsenet: true,
  enableTorrent: true,
  preferredProtocol: 'usenet',
  usenetDelay: 0,
  torrentDelay: 0,
  bypassIfHighestQuality: false,
  bypassIfAboveCustomFormatScore: false,
  minimumCustomFormatScore: 0,
  tags: [],
};

function createDelayProfileSelector() {
  return createSelector(
    (_state: AppState, { id }: { id?: number }) => id,
    (state: AppState) => state.settings.delayProfiles,
    (id, delayProfiles) => {
      const { isFetching, error, isSaving, saveError, pendingChanges, items } =
        delayProfiles;

      const profile = id ? _.find(items, { id }) : newDelayProfile;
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

function createMapStateToProps() {
  return createSelector(createDelayProfileSelector(), (delayProfile) => {
    const enableUsenet = delayProfile.item.enableUsenet.value;
    const enableTorrent = delayProfile.item.enableTorrent.value;
    const preferredProtocol = delayProfile.item.preferredProtocol.value;
    let protocol = 'preferUsenet';

    if (preferredProtocol === 'usenet') {
      protocol = 'preferUsenet';
    } else {
      protocol = 'preferTorrent';
    }

    if (!enableUsenet) {
      protocol = 'onlyTorrent';
    }

    if (!enableTorrent) {
      protocol = 'onlyUsenet';
    }

    return {
      protocol,
      ...delayProfile,
      item: delayProfile.item as PropsOf<
        typeof EditDelayProfileModalContent
      >['item'],
    };
  });
}

const mapDispatchToProps = {
  setDelayProfileValue,
  saveDelayProfile,
};

interface EditDelayProfileModalContentConnectorProps
  extends Omit<
    PropsOf<typeof EditDelayProfileModalContent>,
    'onSavePress' | 'onInputChange' | 'onProtocolChange' | 'item'
  > {
  id?: number;
  isSaving: boolean;
  saveError?: AppError | null;
  item: PropsOf<typeof EditDelayProfileModalContent>['item'];
  setDelayProfileValue(payload: AnyObject): void;
  saveDelayProfile(payload: { id?: number }): void;
  onModalClose(): void;
}

class EditDelayProfileModalContentConnector extends Component<EditDelayProfileModalContentConnectorProps> {
  //
  // Lifecycle

  componentDidMount() {
    if (!this.props.id) {
      Object.keys(newDelayProfile).forEach((name) => {
        this.props.setDelayProfileValue({
          name,
          value: newDelayProfile[name],
        });
      });
    }
  }

  componentDidUpdate(prevProps: EditDelayProfileModalContentConnectorProps) {
    if (prevProps.isSaving && !this.props.isSaving && !this.props.saveError) {
      this.props.onModalClose();
    }
  }

  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setDelayProfileValue({ name, value });
  };

  onProtocolChange = ({ value }: InputChanged) => {
    switch (value) {
      case 'preferUsenet':
        this.props.setDelayProfileValue({ name: 'enableUsenet', value: true });
        this.props.setDelayProfileValue({ name: 'enableTorrent', value: true });
        this.props.setDelayProfileValue({
          name: 'preferredProtocol',
          value: 'usenet',
        });
        break;
      case 'preferTorrent':
        this.props.setDelayProfileValue({ name: 'enableUsenet', value: true });
        this.props.setDelayProfileValue({ name: 'enableTorrent', value: true });
        this.props.setDelayProfileValue({
          name: 'preferredProtocol',
          value: 'torrent',
        });
        break;
      case 'onlyUsenet':
        this.props.setDelayProfileValue({ name: 'enableUsenet', value: true });
        this.props.setDelayProfileValue({
          name: 'enableTorrent',
          value: false,
        });
        this.props.setDelayProfileValue({
          name: 'preferredProtocol',
          value: 'usenet',
        });
        break;
      case 'onlyTorrent':
        this.props.setDelayProfileValue({ name: 'enableUsenet', value: false });
        this.props.setDelayProfileValue({ name: 'enableTorrent', value: true });
        this.props.setDelayProfileValue({
          name: 'preferredProtocol',
          value: 'torrent',
        });
        break;
      default:
        throw Error(`Unknown protocol option: ${value}`);
    }
  };

  onSavePress = () => {
    this.props.saveDelayProfile({ id: this.props.id });
  };

  //
  // Render

  render() {
    return (
      <EditDelayProfileModalContent
        {...this.props}
        onSavePress={this.onSavePress}
        onInputChange={this.onInputChange}
        onProtocolChange={this.onProtocolChange}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(EditDelayProfileModalContentConnector);
