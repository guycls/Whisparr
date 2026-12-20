import React, { Component } from 'react';
import MenuItem from 'Components/Menu/MenuItem';

interface AddSpecificationPresetMenuItemProps {
  name: string;
  implementation: string;
  onPress(payload: { name: string; implementation: string }): void;
}

class AddSpecificationPresetMenuItem extends Component<AddSpecificationPresetMenuItemProps> {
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

export default AddSpecificationPresetMenuItem;
