import React, { Component } from 'react';
import MenuItem from 'Components/Menu/MenuItem';

interface AddDownloadClientPresetMenuItemProps {
  name: string;
  implementation: string;
  onPress(payload: { name: string; implementation: string }): void;
}

class AddDownloadClientPresetMenuItem extends Component<AddDownloadClientPresetMenuItemProps> {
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

export default AddDownloadClientPresetMenuItem;
