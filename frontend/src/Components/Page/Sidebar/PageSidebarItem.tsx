import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import React, { Component, ElementType, ReactElement, ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Icon from 'Components/Icon';
import { withUrlBase } from 'Components/Link/Link';
import { map } from 'Helpers/elementChildren';
import { IconName } from 'Helpers/Props/icons';

interface PageSidebarItemProps {
  iconName?: IconName;
  title: string | (() => string);
  to: string;
  isActive?: boolean;
  isActiveParent?: boolean;
  isParentItem: boolean;
  isChildItem: boolean;
  statusComponent?: ElementType;
  children?: ReactNode;
  onPress?(): void;
}

class PageSidebarItem extends Component<PageSidebarItemProps> {
  static defaultProps = {
    isChildItem: false,
  };

  //
  // Listeners

  onPress = () => {
    const { isChildItem, isParentItem, onPress } = this.props;

    if ((isChildItem || !isParentItem) && onPress) {
      onPress();
    }
  };

  //
  // Render

  render() {
    const {
      iconName,
      title,
      to,
      isActive,
      isActiveParent,
      isChildItem,
      statusComponent: StatusComponent,
      children,
    } = this.props;

    const label = typeof title === 'function' ? title() : title;

    const button = (
      <ListItem disablePadding={true}>
        <ListItemButton
          component={RouterLink}
          to={withUrlBase(to)}
          selected={isActive || isActiveParent}
          onClick={this.onPress}
          sx={{
            ...(isChildItem ? { pl: '52px' } : null),
            '& .MuiListItemText-primary': {
              whiteSpace: 'nowrap',
            },
          }}
        >
          {!!iconName && (
            <ListItemIcon>
              <Icon name={iconName} size={24} />
            </ListItemIcon>
          )}

          <ListItemText primary={label} />

          {!!StatusComponent && <StatusComponent />}
        </ListItemButton>
      </ListItem>
    );

    if (!children) {
      return button;
    }

    return (
      <>
        {button}
        {map(children, (child: ReactElement) => {
          return React.cloneElement(child, { isChildItem: true });
        })}
      </>
    );
  }
}

export default PageSidebarItem;
