import React, { ReactNode } from 'react';
import SelectedMenuItem from './SelectedMenuItem';

interface ViewMenuItemProps {
  name?: string;
  selectedView: string;
  children: ReactNode;
  onPress(view: string): void;
}

function ViewMenuItem(props: ViewMenuItemProps) {
  const { name, selectedView, ...otherProps } = props;

  const isSelected = name === selectedView;

  return (
    <SelectedMenuItem name={name} isSelected={isSelected} {...otherProps} />
  );
}

export default ViewMenuItem;
