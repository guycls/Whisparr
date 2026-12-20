import React, { ReactNode } from 'react';
import Menu from 'Components/Menu/Menu';
import ToolbarMenuButton from 'Components/Menu/ToolbarMenuButton';
import { icons } from 'Helpers/Props';
import { Align } from 'Helpers/Props/align';
import translate from 'Utilities/String/translate';

interface SortMenuProps {
  className?: string;
  children: ReactNode;
  isDisabled: boolean;
  alignMenu?: Align;
}

function SortMenu(props: SortMenuProps) {
  const { className, children, isDisabled, ...otherProps } = props;

  return (
    <Menu className={className} openOnHover={true} {...otherProps}>
      <ToolbarMenuButton
        iconName={icons.SORT}
        text={translate('Sort')}
        isDisabled={isDisabled}
      />
      {children}
    </Menu>
  );
}

SortMenu.defaultProps = {
  isDisabled: false,
};

export default SortMenu;
