// Minimal types for packages that ship without them. They only cover what the UI uses.

declare module 'jdu' {
  const jdu: {
    replace(value: string): string;
  };

  export default jdu;
}

declare module 'mousetrap' {
  export type MousetrapCallback = (event: KeyboardEvent, combo: string) => void;

  export default class Mousetrap {
    stopCallback(
      event: KeyboardEvent,
      element: HTMLElement,
      combo: string
    ): unknown;
    bind(key: string, callback: MousetrapCallback): this;
    unbind(key: string): this;
  }
}

declare module 'react-dnd-multi-backend' {
  import { ComponentType, ReactNode } from 'react';

  export const DndProvider: ComponentType<{
    options: object;
    children?: ReactNode;
  }>;
}

declare module 'react-dnd-multi-backend/dist/esm/HTML5toTouch' {
  const HTML5toTouch: object;

  export default HTML5toTouch;
}

declare module 'react-google-recaptcha' {
  import { ComponentType } from 'react';

  const ReCAPTCHA: ComponentType<{
    sitekey?: string | null;
    stoken?: string | null;
    onChange?(token: string | null): void;
  }>;

  export default ReCAPTCHA;
}

declare module 'react-measure' {
  import { ComponentType, ReactNode } from 'react';

  const Measure: ComponentType<{
    whitelist?: string[];
    blacklist?: string[];
    includeMargin?: boolean;
    children?: ReactNode;
    onMeasure?(size: { width: number; height: number }): void;
  }>;

  export default Measure;
}

declare module 'react-middle-truncate' {
  import { ComponentType } from 'react';

  const MiddleTruncate: ComponentType<{
    text: string;
    start?: number;
    end?: number;
  }>;

  export default MiddleTruncate;
}

declare module 'react-virtualized' {
  import { Component, CSSProperties, ReactNode } from 'react';

  export interface GridCellProps {
    key: string;
    rowIndex: number;
    columnIndex: number;
    style: CSSProperties;
    isScrolling: boolean;
    isVisible: boolean;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export class Grid extends Component<Record<string, any>> {
    recomputeGridSize(params?: {
      columnIndex?: number;
      rowIndex?: number;
    }): void;
    forceUpdateGrids(): void;
    scrollToCell(params: { columnIndex: number; rowIndex: number }): void;
    scrollToPosition(params: { scrollLeft?: number; scrollTop?: number }): void;
  }

  export interface WindowScrollerChildProps {
    height: number;
    width: number;
    isScrolling: boolean;
    scrollTop: number;
    onChildScroll(params: { scrollTop: number }): void;
    registerChild(element: unknown): void;
  }

  export class WindowScroller extends Component<{
    scrollElement?: Element | Window;
    children(props: WindowScrollerChildProps): ReactNode;
  }> {}
}

declare module 'redux-localstorage' {
  import { StoreEnhancer } from 'redux';

  export default function persistState(
    paths: string[],
    config: {
      key?: string;
      slicer?(paths: string[]): (state: object) => object;
      serialize?(state: unknown): string;
      merge?(initialState: object, persistedState?: object): object;
    }
  ): StoreEnhancer;
}
