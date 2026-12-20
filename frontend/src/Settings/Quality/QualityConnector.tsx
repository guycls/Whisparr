import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import * as commandNames from 'Commands/commandNames';
import createCommandExecutingSelector from 'Store/Selectors/createCommandExecutingSelector';
import Quality from './Quality';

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

interface QualityConnectorProps {
  isResettingQualityDefinitions: boolean;
}

class QualityConnector extends Component<QualityConnectorProps> {
  //
  // Render

  render() {
    return <Quality {...this.props} />;
  }
}

export default connect(createMapStateToProps)(QualityConnector);
