import { ComponentProps, ElementType } from 'react';

// The props a component takes from its parent. Props with a default are optional.
export type PropsOf<C extends ElementType> = JSX.LibraryManagedAttributes<
  C,
  ComponentProps<C>
>;

export interface SelectStateInputProps {
  id: number;
  value: boolean;
  shiftKey?: boolean;
}

// Rows raise null when they unmount and some lists are keyed by a string
export interface SelectedChange {
  id: number | string;
  value: boolean | null;
  shiftKey?: boolean;
}
