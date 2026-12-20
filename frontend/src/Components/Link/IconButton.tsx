import MuiIconButton from '@mui/material/IconButton';
import { SxProps, Theme } from '@mui/material/styles';
import React, { SyntheticEvent } from 'react';
import Icon from 'Components/Icon';
import Tooltip from 'Components/Tooltip/Tooltip';
import { tooltipPositions } from 'Helpers/Props';
import { IconName } from 'Helpers/Props/icons';
import { Kind } from 'Helpers/Props/kinds';
import translate from 'Utilities/String/translate';
import { withUrlBase } from './Link';

const externalUrlRegex = /\w+?:\/\//;

export interface IconButtonProps {
  id?: string;
  tabIndex?: number;
  className?: string;
  iconClassName?: string;
  kind?: Kind;
  name: IconName;
  size: number;
  title?: string | (() => string);
  to?: string;
  target?: string;
  noRouter?: boolean;
  isSpinning?: boolean;
  isDisabled?: boolean;
  useTooltip?: boolean;
  onPress?(event: SyntheticEvent): void;
  sx?: SxProps<Theme>;
}

function IconButton(props: IconButtonProps) {
  const {
    name,
    kind,
    iconClassName,
    size,
    isSpinning,
    isDisabled,
    title,
    to,
    target,
    noRouter,
    useTooltip = false,
    onPress,
    ...otherProps
  } = props;

  const label =
    typeof title === 'function'
      ? title()
      : title || translate('TableOptionsButton');
  const icon = (
    <Icon name={name} kind={kind} size={size} isSpinning={isSpinning} />
  );

  const isExternal = to && externalUrlRegex.test(to);
  const button =
    isExternal || to ? (
      <MuiIconButton
        component="a"
        href={isExternal || noRouter ? to : withUrlBase(to)}
        target={isExternal ? target || '_blank' : target}
        rel={isExternal ? 'noreferrer' : undefined}
        aria-label={label}
        title={useTooltip ? undefined : label}
        disabled={isDisabled}
        onClick={onPress}
        {...otherProps}
      >
        {icon}
      </MuiIconButton>
    ) : (
      <MuiIconButton
        aria-label={label}
        title={useTooltip ? undefined : label}
        disabled={isDisabled}
        onClick={onPress}
        {...otherProps}
      >
        {icon}
      </MuiIconButton>
    );

  if (!useTooltip) {
    return button;
  }

  return (
    <Tooltip position={tooltipPositions.TOP} tooltip={label} anchor={button} />
  );
}

IconButton.defaultProps = {
  size: 12,
};

export default IconButton;
