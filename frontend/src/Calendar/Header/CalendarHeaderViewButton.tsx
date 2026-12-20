import ToggleButton from '@mui/material/ToggleButton';
import React, { ReactNode } from 'react';
import titleCase from 'Utilities/String/titleCase';

interface CalendarHeaderViewButtonProps {
  view: string;
  selectedView?: string;
  buttonGroupPosition?: string;
  onPress(view: string): void;
  children?: ReactNode;
}

function CalendarHeaderViewButton(props: CalendarHeaderViewButtonProps) {
  const {
    view,
    onPress,
    children,
    selectedView,
    buttonGroupPosition,
    ...otherProps
  } = props;

  return (
    <ToggleButton value={view} {...otherProps} onClick={() => onPress(view)}>
      {children || titleCase(view)}
    </ToggleButton>
  );
}

export default CalendarHeaderViewButton;
