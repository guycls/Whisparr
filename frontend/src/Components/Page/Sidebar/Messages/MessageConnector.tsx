import React, { Component } from 'react';
import { connect } from 'react-redux';
import { hideMessage } from 'Store/Actions/appActions';
import Message from './Message';

const mapDispatchToProps = {
  hideMessage,
};

interface MessageConnectorProps {
  id: number;
  name: string;
  message: string;
  type: string;
  hideAfter: number;
  index: number;
  hideMessage(payload: { id: number }): void;
}

class MessageConnector extends Component<MessageConnectorProps> {
  //
  // Listeners

  onClose = () => {
    this.props.hideMessage({ id: this.props.id });
  };

  //
  // Render

  render() {
    const { name, message, type, hideAfter, index } = this.props;

    return (
      <Message
        name={name}
        message={message}
        type={type}
        hideAfter={hideAfter}
        index={index}
        onClose={this.onClose}
      />
    );
  }
}

export default connect(undefined, mapDispatchToProps)(MessageConnector);
