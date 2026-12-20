// The value depends on the input that raised the change
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type InputChanged<T = any> = {
  name: string;
  value: T;
  shiftKey?: boolean;
  files?: FileList | null;
};

export type CheckInputChanged = InputChanged<boolean>;
