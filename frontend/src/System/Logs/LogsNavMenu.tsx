import React, { Component } from 'react';
import Menu from 'Components/Menu/Menu';
import MenuButton from 'Components/Menu/MenuButton';
import MenuContent from 'Components/Menu/MenuContent';
import MenuItem from 'Components/Menu/MenuItem';
import translate from 'Utilities/String/translate';

interface LogsNavMenuProps {
  current: string;
}

interface LogsNavMenuState {
  isMenuOpen: boolean;
}

class LogsNavMenu extends Component<LogsNavMenuProps, LogsNavMenuState> {
  //
  // Lifecycle

  constructor(props: LogsNavMenuProps, context: unknown) {
    super(props, context);

    this.state = {
      isMenuOpen: false,
    };
  }

  //
  // Listeners

  onMenuButtonPress = () => {
    this.setState({ isMenuOpen: !this.state.isMenuOpen });
  };

  onMenuItemPress = () => {
    this.setState({ isMenuOpen: false });
  };

  //
  // Render

  render() {
    const { current } = this.props;

    return (
      <Menu>
        <MenuButton onPress={this.onMenuButtonPress}>{current}</MenuButton>
        <MenuContent isOpen={this.state.isMenuOpen}>
          <MenuItem to={'/system/logs/files'}>{translate('LogFiles')}</MenuItem>

          <MenuItem to={'/system/logs/files/update'}>
            {translate('UpdaterLogFiles')}
          </MenuItem>
        </MenuContent>
      </Menu>
    );
  }
}

export default LogsNavMenu;
