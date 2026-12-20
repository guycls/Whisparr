import React, { Component } from 'react';
import MenuItem from 'Components/Menu/MenuItem';

interface AddIndexerPresetMenuItemProps {
  name: string;
  implementation: string;
  implementationName: string;
  onPress(payload: {
    name: string;
    implementation: string;
    implementationName: string;
  }): void;
}

class AddIndexerPresetMenuItem extends Component<AddIndexerPresetMenuItemProps> {
  //
  // Listeners

  onPress = () => {
    const { name, implementation, implementationName } = this.props;

    this.props.onPress({
      name,
      implementation,
      implementationName,
    });
  };

  //
  // Render

  render() {
    const { name, implementation, implementationName, ...otherProps } =
      this.props;

    return (
      <MenuItem {...otherProps} onPress={this.onPress}>
        {name}
      </MenuItem>
    );
  }
}

export default AddIndexerPresetMenuItem;
