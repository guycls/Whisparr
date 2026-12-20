import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  deleteDelayProfile,
  fetchDelayProfiles,
  reorderDelayProfile,
} from 'Store/Actions/settingsActions';
import createTagsSelector from 'Store/Selectors/createTagsSelector';
import { PropsOf } from 'typings/props';
import DelayProfiles from './DelayProfiles';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.delayProfiles,
    createTagsSelector(),
    (delayProfiles, tagList) => {
      const defaultProfile = _.find(delayProfiles.items, { id: 1 });
      const items = _.sortBy(_.reject(delayProfiles.items, { id: 1 }), [
        'order',
      ]);

      return {
        defaultProfile,
        ...delayProfiles,
        items,
        tagList,
      };
    }
  );
}

const mapDispatchToProps = {
  fetchDelayProfiles,
  deleteDelayProfile,
  reorderDelayProfile,
};

interface DelayProfilesConnectorProps
  extends Omit<
    PropsOf<typeof DelayProfiles>,
    | 'dragIndex'
    | 'dropIndex'
    | 'onConfirmDeleteDelayProfile'
    | 'onDelayProfileDragMove'
    | 'onDelayProfileDragEnd'
  > {
  fetchDelayProfiles(): void;
  deleteDelayProfile(payload: { id: number }): void;
  reorderDelayProfile(payload: { id: number; moveIndex: number }): void;
}

interface DelayProfilesConnectorState {
  dragIndex: number | null;
  dropIndex: number | null;
}

class DelayProfilesConnector extends Component<
  DelayProfilesConnectorProps,
  DelayProfilesConnectorState
> {
  //
  // Lifecycle

  constructor(props: DelayProfilesConnectorProps, context: unknown) {
    super(props, context);

    this.state = {
      dragIndex: null,
      dropIndex: null,
    };
  }

  componentDidMount() {
    this.props.fetchDelayProfiles();
  }

  //
  // Listeners

  onConfirmDeleteDelayProfile = (id: number) => {
    this.props.deleteDelayProfile({ id });
  };

  onDelayProfileDragMove = (dragIndex: number, dropIndex: number) => {
    if (
      this.state.dragIndex !== dragIndex ||
      this.state.dropIndex !== dropIndex
    ) {
      this.setState({
        dragIndex,
        dropIndex,
      });
    }
  };

  onDelayProfileDragEnd = ({ id }: { id: number }, didDrop: boolean) => {
    const { dropIndex } = this.state;

    if (didDrop && dropIndex !== null) {
      this.props.reorderDelayProfile({ id, moveIndex: dropIndex - 1 });
    }

    this.setState({
      dragIndex: null,
      dropIndex: null,
    });
  };

  //
  // Render

  render() {
    return (
      <DelayProfiles
        {...this.state}
        {...this.props}
        onConfirmDeleteDelayProfile={this.onConfirmDeleteDelayProfile}
        onDelayProfileDragMove={this.onDelayProfileDragMove}
        onDelayProfileDragEnd={this.onDelayProfileDragEnd}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(DelayProfilesConnector);
