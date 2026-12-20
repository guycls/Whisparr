import React, { Component } from 'react';
import { connect } from 'react-redux';
import { clearPendingChanges } from 'Store/Actions/baseActions';
import { setQualityDefinitionValue } from 'Store/Actions/settingsActions';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import { PropsOf } from 'typings/props';
import QualityDefinition from './QualityDefinition';

const mapDispatchToProps = {
  setQualityDefinitionValue,
  clearPendingChanges,
};

interface QualityDefinitionConnectorProps
  extends Omit<
    PropsOf<typeof QualityDefinition>,
    'onTitleChange' | 'onSizeChange'
  > {
  id: number;
  minSize: number;
  maxSize?: number;
  preferredSize?: number;
  setQualityDefinitionValue(payload: AnyObject): void;
  clearPendingChanges(payload: { section: string }): void;
}

class QualityDefinitionConnector extends Component<QualityDefinitionConnectorProps> {
  componentWillUnmount() {
    this.props.clearPendingChanges({ section: 'settings.qualityDefinitions' });
  }

  //
  // Listeners

  onTitleChange = ({ value }: InputChanged) => {
    this.props.setQualityDefinitionValue({
      id: this.props.id,
      name: 'title',
      value,
    });
  };

  onSizeChange = ({
    minSize,
    maxSize,
    preferredSize,
  }: {
    minSize: number;
    maxSize: number;
    preferredSize: number;
  }) => {
    const {
      id,
      minSize: currentMinSize,
      maxSize: currentMaxSize,
      preferredSize: currentPreferredSize,
    } = this.props;

    if (minSize !== currentMinSize) {
      this.props.setQualityDefinitionValue({
        id,
        name: 'minSize',
        value: minSize,
      });
    }

    if (maxSize !== currentMaxSize) {
      this.props.setQualityDefinitionValue({
        id,
        name: 'maxSize',
        value: maxSize,
      });
    }

    if (preferredSize !== currentPreferredSize) {
      this.props.setQualityDefinitionValue({
        id,
        name: 'preferredSize',
        value: preferredSize,
      });
    }
  };

  //
  // Render

  render() {
    return (
      <QualityDefinition
        {...this.props}
        onTitleChange={this.onTitleChange}
        onSizeChange={this.onSizeChange}
      />
    );
  }
}

export default connect(null, mapDispatchToProps)(QualityDefinitionConnector);
