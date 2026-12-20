import MenuItem from '@mui/material/MenuItem';
import React, {
  ComponentProps,
  ReactNode,
  SyntheticEvent,
  useContext,
} from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { withUrlBase } from 'Components/Link/Link';
import { AnyObject } from 'typings/dynamic';
import { MenuCloseContext } from './Menu';

const externalUrlRegex = /\w+?:\/\//;

interface AppMenuItemProps
  extends Omit<ComponentProps<typeof MenuItem>, 'onClick'> {
  className?: string;
  children: ReactNode;
  isDisabled: boolean;
  onPress?(event: SyntheticEvent): void;
  to?: string;
  target?: string;
  noRouter?: boolean;
}

function AppMenuItem(props: AppMenuItemProps) {
  const {
    className,
    children,
    isDisabled,
    onPress,
    to,
    target,
    noRouter,
    ...otherProps
  } = props;

  const close = useContext(MenuCloseContext);

  const onClick = (event: React.MouseEvent<HTMLElement>) => {
    if (isDisabled) {
      event.preventDefault();

      return;
    }

    if (onPress) {
      onPress(event);
    }

    close();
  };

  const linkProps: AnyObject = {};

  if (to && (externalUrlRegex.test(to) || noRouter)) {
    linkProps.component = 'a';
    linkProps.href = to;
    linkProps.target =
      target || (externalUrlRegex.test(to) ? '_blank' : undefined);
    linkProps.rel = externalUrlRegex.test(to) ? 'noreferrer' : undefined;
  } else if (to) {
    linkProps.component = RouterLink;
    linkProps.to = withUrlBase(to);
  }

  return (
    <MenuItem
      className={className}
      disabled={isDisabled}
      onClick={onClick}
      {...linkProps}
      {...otherProps}
    >
      {children}
    </MenuItem>
  );
}

AppMenuItem.defaultProps = {
  isDisabled: false,
};

export default AppMenuItem;
