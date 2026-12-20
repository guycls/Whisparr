import React, { useCallback } from 'react';
import MenuItem from 'Components/Menu/MenuItem';

interface AddSpecificationPresetMenuItemProps {
  name: string;
  implementation: string;
  onPress(payload: { name: string; implementation: string }): void;
}

export default function AddSpecificationPresetMenuItem(
  props: AddSpecificationPresetMenuItemProps
) {
  const { name, implementation, onPress, ...otherProps } = props;

  const onWrappedPress = useCallback(() => {
    onPress({
      name,
      implementation,
    });
  }, [name, implementation, onPress]);

  return (
    <MenuItem {...otherProps} onPress={onWrappedPress}>
      {name}
    </MenuItem>
  );
}
