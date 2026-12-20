import React, { ReactNode } from 'react';
import Menu from 'Components/Menu/Menu';
import ToolbarMenuButton from 'Components/Menu/ToolbarMenuButton';
import { icons } from 'Helpers/Props';
import { Align } from 'Helpers/Props/align';
import translate from 'Utilities/String/translate';

interface StatusMenuProps {
  children: ReactNode;
  isDisabled: boolean;
  showIndicator: boolean;
  alignMenu?: Align;
}

function StatusMenu(props: StatusMenuProps) {
  const { children, isDisabled, showIndicator, ...otherProps } = props;

  return (
    <Menu openOnHover={true} {...otherProps}>
      <ToolbarMenuButton
        iconName={icons.STATUS}
        text={translate('Status')}
        showIndicator={showIndicator}
        isDisabled={isDisabled}
      />
      {children}
    </Menu>
  );
}

StatusMenu.defaultProps = {
  isDisabled: false,
  showIndicator: false,
};

export default StatusMenu;
