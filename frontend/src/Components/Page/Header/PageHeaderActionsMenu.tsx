import React from 'react';
import Icon from 'Components/Icon';
import Menu from 'Components/Menu/Menu';
import MenuButton from 'Components/Menu/MenuButton';
import MenuContent from 'Components/Menu/MenuContent';
import MenuItem from 'Components/Menu/MenuItem';
import MenuItemSeparator from 'Components/Menu/MenuItemSeparator';
import { align, icons, kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';

interface PageHeaderActionsMenuProps {
  showSignOut: boolean;
  isDocker: boolean;
  onKeyboardShortcutsPress(): void;
  onRestartPress(): void;
  onShutdownPress(): void;
}

function PageHeaderActionsMenu(props: PageHeaderActionsMenuProps) {
  const {
    showSignOut,
    isDocker,
    onKeyboardShortcutsPress,
    onRestartPress,
    onShutdownPress,
  } = props;

  return (
    <div>
      <Menu alignMenu={align.RIGHT} openOnHover={true}>
        <MenuButton
          aria-label="Menu Button"
          title={translate('Menu')}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 40,
            width: 40,
            height: 40,
            p: 0,
            lineHeight: 0,
            borderRadius: '50%',
            color: 'inherit',
          }}
        >
          <Icon name={icons.INTERACTIVE} size={22} />
        </MenuButton>

        <MenuContent>
          <MenuItem onPress={onKeyboardShortcutsPress}>
            <Icon name={icons.KEYBOARD} />
            {translate('KeyboardShortcuts')}
          </MenuItem>

          {/* Docker restarts and stops the container itself */}
          {!isDocker && <MenuItemSeparator />}

          {!isDocker && (
            <MenuItem onPress={onRestartPress}>
              <Icon name={icons.RESTART} />
              {translate('Restart')}
            </MenuItem>
          )}

          {!isDocker && (
            <MenuItem onPress={onShutdownPress}>
              <Icon name={icons.SHUTDOWN} kind={kinds.DANGER} />
              {translate('Shutdown')}
            </MenuItem>
          )}

          {showSignOut && <MenuItemSeparator />}

          {showSignOut && (
            <MenuItem to={`${window.Whisparr.urlBase}/logout`} noRouter={true}>
              <Icon name={icons.LOGOUT} />
              {translate('Logout')}
            </MenuItem>
          )}
        </MenuContent>
      </Menu>
    </div>
  );
}

export default PageHeaderActionsMenu;
