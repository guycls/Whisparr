import React, { ComponentProps, SyntheticEvent } from 'react';
import TextInput from './TextInput';

// Prevent a user from copying (or cutting) the password from the input
function onCopy(e: SyntheticEvent) {
  e.preventDefault();
  e.nativeEvent.stopImmediatePropagation();
}

type PasswordInputProps = JSX.LibraryManagedAttributes<
  typeof TextInput,
  ComponentProps<typeof TextInput>
>;

function PasswordInput(props: PasswordInputProps) {
  return <TextInput {...props} type="password" onCopy={onCopy} />;
}

export default PasswordInput;
