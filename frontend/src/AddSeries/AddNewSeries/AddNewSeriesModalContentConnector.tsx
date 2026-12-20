import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { addSeries, setAddSeriesDefault } from 'Store/Actions/addSeriesActions';
import createDimensionsSelector from 'Store/Selectors/createDimensionsSelector';
import createSystemStatusSelector from 'Store/Selectors/createSystemStatusSelector';
import selectSettings from 'Store/Selectors/selectSettings';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import AddNewSeriesModalContent from './AddNewSeriesModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.addSeries,
    createDimensionsSelector(),
    createSystemStatusSelector(),
    (state: AppState) => state.settings.safeForWorkMode,
    (addSeriesState, dimensions, systemStatus, safeForWorkMode) => {
      const { isAdding, addError, defaults } = addSeriesState;

      const { settings, validationErrors, validationWarnings } = selectSettings(
        defaults,
        {},
        addError
      );

      return {
        isAdding,
        addError,
        isSmallScreen: dimensions.isSmallScreen,
        validationErrors,
        validationWarnings,
        isWindows: systemStatus.isWindows,
        safeForWorkMode,
        ...(settings as Pick<
          AddNewSeriesModalContentConnectorProps,
          | 'rootFolderPath'
          | 'monitor'
          | 'seriesType'
          | 'qualityProfileId'
          | 'searchForMissingEpisodes'
          | 'searchForCutoffUnmetEpisodes'
          | 'tags'
        >),
      };
    }
  );
}

const mapDispatchToProps = {
  setAddSeriesDefault,
  addSeries,
};

interface AddNewSeriesModalContentConnectorProps
  extends Omit<
    PropsOf<typeof AddNewSeriesModalContent>,
    'onInputChange' | 'onAddSeriesPress'
  > {
  tvdbId: number;
  rootFolderPath: AnyObject;
  monitor: AnyObject;
  seriesType: AnyObject;
  qualityProfileId: AnyObject;
  searchForMissingEpisodes: AnyObject;
  searchForCutoffUnmetEpisodes: AnyObject;
  tags: AnyObject;
  onModalClose(): void;
  setAddSeriesDefault(payload: AnyObject): void;
  addSeries(payload: {
    tvdbId: number;
    rootFolderPath: string;
    monitor: string;
    seriesType: string;
    qualityProfileId: number;
    searchForMissingEpisodes: unknown;
    searchForCutoffUnmetEpisodes: unknown;
    tags: number[];
  }): void;
}

class AddNewSeriesModalContentConnector extends Component<AddNewSeriesModalContentConnectorProps> {
  //
  // Listeners

  onInputChange = ({ name, value }: InputChanged) => {
    this.props.setAddSeriesDefault({ [name]: value });
  };

  onAddSeriesPress = () => {
    const {
      tvdbId,
      rootFolderPath,
      monitor,
      seriesType,
      qualityProfileId,
      searchForMissingEpisodes,
      searchForCutoffUnmetEpisodes,
      tags,
    } = this.props;

    this.props.addSeries({
      tvdbId,
      rootFolderPath: rootFolderPath.value,
      monitor: monitor.value,
      seriesType: seriesType.value,
      qualityProfileId: qualityProfileId.value,
      searchForMissingEpisodes: searchForMissingEpisodes.value,
      searchForCutoffUnmetEpisodes: searchForCutoffUnmetEpisodes.value,
      tags: tags.value,
    });
  };

  //
  // Render

  render() {
    return (
      <AddNewSeriesModalContent
        {...this.props}
        onInputChange={this.onInputChange}
        onAddSeriesPress={this.onAddSeriesPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(AddNewSeriesModalContentConnector);
