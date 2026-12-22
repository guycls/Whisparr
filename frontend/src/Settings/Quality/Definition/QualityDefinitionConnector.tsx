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
  extends Omit<PropsOf<typeof QualityDefinition>, 'onTitleChange'> {
  setQualityDefinitionValue(payload: AnyObject): void;
  clearPendingChanges(payload: { section: string }): void;
}

class QualityDefinitionConnector extends Component<QualityDefinitionConnectorProps> {
  componentWillUnmount() {
    this.props.clearPendingChanges({ section: 'settings.qualityDefinitions' });
  }

  //
  // Listeners

  onTitleChange = ({ value }: InputChanged<string>) => {
    this.props.setQualityDefinitionValue({
      id: this.props.id,
      name: 'title',
      value,
    });
  };

  //
  // Render

  render() {
    const { id, quality, title } = this.props;

    return (
      <QualityDefinition
        id={id}
        quality={quality}
        title={title}
        onTitleChange={this.onTitleChange}
      />
    );
  }
}

export default connect(null, mapDispatchToProps)(QualityDefinitionConnector);
