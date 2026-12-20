import React, { Component } from 'react';
import MenuItem from 'Components/Menu/MenuItem';

interface AddImportListPresetMenuItemProps {
  name: string;
  implementation: string;
  implementationName: string;
  minRefreshInterval: string;
  onPress(payload: {
    name: string;
    implementation: string;
    implementationName: string;
    minRefreshInterval: string;
  }): void;
}

class AddImportListPresetMenuItem extends Component<AddImportListPresetMenuItemProps> {
  //
  // Listeners

  onPress = () => {
    const { name, implementation, implementationName, minRefreshInterval } =
      this.props;

    this.props.onPress({
      name,
      implementation,
      implementationName,
      minRefreshInterval,
    });
  };

  //
  // Render

  render() {
    const {
      name,
      implementation,
      implementationName,
      minRefreshInterval,
      ...otherProps
    } = this.props;

    return (
      <MenuItem {...otherProps} onPress={this.onPress}>
        {name}
      </MenuItem>
    );
  }
}

export default AddImportListPresetMenuItem;
