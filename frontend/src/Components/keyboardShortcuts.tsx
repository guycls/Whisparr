import Mousetrap, { MousetrapCallback } from 'mousetrap';
import React, { Component, ComponentProps, ComponentType } from 'react';
import getDisplayName from 'Helpers/getDisplayName';
import { AnyValue } from 'typings/dynamic';
import translate from 'Utilities/String/translate';

export const shortcuts = {
  OPEN_KEYBOARD_SHORTCUTS_MODAL: {
    key: '?',
    get name() {
      return translate('KeyboardShortcutsOpenModal');
    },
  },

  CLOSE_MODAL: {
    key: 'Esc',
    get name() {
      return translate('KeyboardShortcutsCloseModal');
    },
  },

  ACCEPT_CONFIRM_MODAL: {
    key: 'Enter',
    get name() {
      return translate('KeyboardShortcutsConfirmModal');
    },
  },

  SERIES_SEARCH_INPUT: {
    key: 's',
    get name() {
      return translate('KeyboardShortcutsFocusSearchBox');
    },
  },

  SAVE_SETTINGS: {
    key: 'mod+s',
    get name() {
      return translate('KeyboardShortcutsSaveSettings');
    },
  },
};

interface ShortcutOptions {
  isGlobal?: boolean;
}

export interface KeyboardShortcutsProps {
  bindShortcut(
    key: string,
    callback: (event: KeyboardEvent) => void,
    options?: ShortcutOptions
  ): void;
  unbindShortcut(key: string, callback?: (event: KeyboardEvent) => void): void;
}

function keyboardShortcuts<C extends ComponentType<AnyValue>>(
  WrappedComponent: C
) {
  type OwnProps = Omit<
    JSX.LibraryManagedAttributes<C, ComponentProps<C>>,
    keyof KeyboardShortcutsProps
  >;

  // The props are checked through OwnProps, the spread below is not
  const Wrapped = WrappedComponent as ComponentType<AnyValue>;

  class KeyboardShortcuts extends Component<OwnProps> {
    static displayName: string;
    static WrappedComponent: C;
    _mousetrapBindings: Record<string, ShortcutOptions>;
    _mousetrap: Mousetrap | null;

    //
    // Lifecycle

    constructor(props: OwnProps, context: unknown) {
      super(props, context);
      this._mousetrapBindings = {};
      this._mousetrap = new Mousetrap();
      this._mousetrap.stopCallback = this.stopCallback;
    }

    componentWillUnmount() {
      this.unbindAllShortcuts();
      this._mousetrap = null;
    }

    //
    // Control

    bindShortcut = (key: string, callback: MousetrapCallback, options = {}) => {
      (this._mousetrap as Mousetrap).bind(key, callback);
      this._mousetrapBindings[key] = options;
    };

    unbindShortcut = (key: string) => {
      if (this._mousetrap != null) {
        delete this._mousetrapBindings[key];
        this._mousetrap.unbind(key);
      }
    };

    unbindAllShortcuts = () => {
      const keys = Object.keys(this._mousetrapBindings);

      if (!keys.length) {
        return;
      }

      keys.forEach((binding) => {
        (this._mousetrap as Mousetrap).unbind(binding);
      });

      this._mousetrapBindings = {};
    };

    stopCallback = (
      _event: KeyboardEvent,
      element: HTMLElement,
      combo: string
    ) => {
      const binding = this._mousetrapBindings[combo];

      if (!binding || binding.isGlobal) {
        return false;
      }

      return (
        element.tagName === 'INPUT' ||
        element.tagName === 'SELECT' ||
        element.tagName === 'TEXTAREA' ||
        (element.contentEditable && element.contentEditable === 'true')
      );
    };

    //
    // Render

    render() {
      return (
        <Wrapped
          {...this.props}
          bindShortcut={this.bindShortcut}
          unbindShortcut={this.unbindShortcut}
        />
      );
    }
  }

  KeyboardShortcuts.displayName = `KeyboardShortcut(${getDisplayName(
    WrappedComponent
  )})`;
  KeyboardShortcuts.WrappedComponent = WrappedComponent;

  return KeyboardShortcuts;
}

export default keyboardShortcuts;
