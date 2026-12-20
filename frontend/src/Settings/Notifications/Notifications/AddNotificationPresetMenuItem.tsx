import React, { Component } from 'react';
import MenuItem from 'Components/Menu/MenuItem';

interface AddNotificationPresetMenuItemProps {
  name: string;
  implementation: string;
  onPress(payload: { name: string; implementation: string }): void;
}

class AddNotificationPresetMenuItem extends Component<AddNotificationPresetMenuItemProps> {
  //
  // Listeners

  onPress = () => {
    const { name, implementation } = this.props;

    this.props.onPress({
      name,
      implementation,
    });
  };

  //
  // Render

  render() {
    const { name, implementation, ...otherProps } = this.props;

    return (
      <MenuItem {...otherProps} onPress={this.onPress}>
        {name}
      </MenuItem>
    );
  }
}

export default AddNotificationPresetMenuItem;
