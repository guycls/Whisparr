import { KeyboardEvent, SyntheticEvent } from 'react';

// Makes a table row or cell clickable without turning it into a button, which
// would replace its table layout.
export default function getPressableProps(
  onPress?: (event: SyntheticEvent) => void,
  isDisabled = false
) {
  if (!onPress || isDisabled) {
    return { 'aria-disabled': isDisabled || undefined };
  }

  return {
    tabIndex: 0,
    onClick: onPress,
    onKeyDown: (event: KeyboardEvent) => {
      // Leave keys pressed in a checkbox, button or modal inside the row alone
      if (event.target !== event.currentTarget) {
        return;
      }

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onPress(event);
      }
    },
  };
}

export const pressableSx = {
  cursor: 'pointer',
  '&:focus-visible': {
    outline: '2px solid var(--linkColor)',
    outlineOffset: '-2px',
  },
};
