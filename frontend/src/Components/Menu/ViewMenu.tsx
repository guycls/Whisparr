import React, { ReactNode } from 'react';
import Menu from 'Components/Menu/Menu';
import ToolbarMenuButton from 'Components/Menu/ToolbarMenuButton';
import { icons } from 'Helpers/Props';
import { Align } from 'Helpers/Props/align';
import translate from 'Utilities/String/translate';

interface ViewMenuProps {
  children: ReactNode;
  isDisabled: boolean;
  alignMenu?: Align;
}

function ViewMenu(props: ViewMenuProps) {
  const { children, isDisabled, ...otherProps } = props;

  return (
    <Menu openOnHover={true} {...otherProps}>
      <ToolbarMenuButton
        iconName={icons.VIEW}
        text={translate('View')}
        isDisabled={isDisabled}
      />
      {children}
    </Menu>
  );
}

ViewMenu.defaultProps = {
  isDisabled: false,
};

export default ViewMenu;
