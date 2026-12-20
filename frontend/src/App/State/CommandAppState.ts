import { AnyAction } from 'redux';
import AppSectionState from 'App/State/AppSectionState';
import Command from 'Commands/Command';

export interface CommandAppState extends AppSectionState<Command> {
  handlers: Record<
    string,
    { name: string; handler: (command: Command) => AnyAction }
  >;
}

export default CommandAppState;
