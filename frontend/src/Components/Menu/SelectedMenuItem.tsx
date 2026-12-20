import Box from '@mui/material/Box';
import React, { Component, ReactNode } from 'react';
import Icon from 'Components/Icon';
import { icons } from 'Helpers/Props';
import { IconName } from 'Helpers/Props/icons';
import MenuItem from './MenuItem';

interface SelectedMenuItemProps {
  name?: string | null;
  children: ReactNode;
  selectedIconName: IconName;
  isSelected: boolean;
  selected?: boolean;
  onPress(name: string): void;
}

class SelectedMenuItem extends Component<SelectedMenuItemProps> {
  static defaultProps = {
    selectedIconName: icons.CHECK,
  };

  //
  // Listeners

  onPress = () => {
    const { name, onPress } = this.props;

    onPress(name as string);
  };

  //
  // Render

  render() {
    const { children, selectedIconName, isSelected, ...otherProps } =
      this.props;

    return (
      <MenuItem {...otherProps} onPress={this.onPress}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            whiteSpace: 'nowrap',
          }}
        >
          {children}

          <Box
            component="span"
            sx={{
              visibility: isSelected ? 'visible' : 'hidden',
              ml: '20px',
            }}
          >
            <Icon name={selectedIconName} />
          </Box>
        </Box>
      </MenuItem>
    );
  }
}

export default SelectedMenuItem;
