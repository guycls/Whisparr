import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import * as commandNames from 'Commands/commandNames';
import { executeCommand } from 'Store/Actions/commandActions';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import ResetQualityDefinitionsModalContent from './ResetQualityDefinitionsModalContent';

function createMapStateToProps() {
  return createSelector(
    createCommandExecutingSelector(commandNames.RESET_QUALITY_DEFINITIONS),
    (isResettingQualityDefinitions) => {
      return {
        isResettingQualityDefinitions,
      };
    }
  );
}

const mapDispatchToProps = {
  executeCommand,
};

interface ResetQualityDefinitionsModalContentConnectorProps {
  onModalClose(didReset?: boolean): void;
  isResettingQualityDefinitions: boolean;
  executeCommand(payload: { name: string; resetTitles: unknown }): void;
}

class ResetQualityDefinitionsModalContentConnector extends Component<ResetQualityDefinitionsModalContentConnectorProps> {
  //
  // Listeners

  onResetQualityDefinitions = (resetTitles: boolean) => {
    this.props.executeCommand({
      name: commandNames.RESET_QUALITY_DEFINITIONS,
      resetTitles,
    });
    this.props.onModalClose(true);
  };

  //
  // Render

  render() {
    return (
      <ResetQualityDefinitionsModalContent
        {...this.props}
        onResetQualityDefinitions={this.onResetQualityDefinitions}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(ResetQualityDefinitionsModalContentConnector);
