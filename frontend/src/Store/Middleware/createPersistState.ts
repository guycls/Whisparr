import _ from 'lodash';
import persistState from 'redux-localstorage';
import Column from 'Components/Table/Column';
import actions from 'Store/Actions';
import migrate from 'Store/Migrators/migrate';
import { AnyObject } from 'typings/dynamic';

const columnPaths: string[] = [];

const paths = _.reduce(
  [...actions] as { persistState?: string[] }[],
  (acc: string[], action) => {
    if (action.persistState) {
      action.persistState.forEach((path) => {
        if (path.match(/\.columns$/)) {
          columnPaths.push(path);
        }

        acc.push(path);
      });
    }

    return acc;
  },
  []
);

function mergeColumns(
  path: string,
  initialState: AnyObject,
  persistedState: AnyObject,
  computedState: AnyObject
) {
  const initialColumns: Column[] = _.get(initialState, path);
  const persistedColumns: Column[] = _.get(persistedState, path);

  if (!persistedColumns || !persistedColumns.length) {
    return;
  }

  const columns: Column[] = [];

  // Add persisted columns in the same order they're currently in
  // as long as they haven't been removed.

  persistedColumns.forEach((persistedColumn) => {
    const column = initialColumns.find((i) => i.name === persistedColumn.name);

    if (column) {
      const newColumn = {} as Column;

      // We can't use a spread operator or Object.assign to clone the column
      // or any accessors are lost and can break translations.
      for (const prop of Object.keys(column)) {
        Object.defineProperty(
          newColumn,
          prop,
          Object.getOwnPropertyDescriptor(column, prop) as PropertyDescriptor
        );
      }

      newColumn.isVisible = persistedColumn.isVisible;

      columns.push(newColumn);
    }
  });

  // Add any columns added to the app in the initial position.
  initialColumns.forEach((initialColumn, index: number) => {
    const persistedColumnIndex = persistedColumns.findIndex(
      (i) => i.name === initialColumn.name
    );
    const column = Object.assign({}, initialColumn);

    if (persistedColumnIndex === -1) {
      columns.splice(index, 0, column);
    }
  });

  // Set the columns in the persisted state
  _.set(computedState, path, columns);
}

function slicer(paths_: string[]) {
  return (state: AnyObject) => {
    const subset = {};

    paths_.forEach((path) => {
      _.set(subset, path, _.get(state, path));
    });

    return subset;
  };
}

function serialize(obj: unknown) {
  return JSON.stringify(obj, null, 2);
}

function merge(initialState: AnyObject, persistedState?: AnyObject) {
  if (!persistedState) {
    return initialState;
  }

  const computedState = {};

  _.merge(computedState, initialState, persistedState);

  columnPaths.forEach((columnPath) => {
    mergeColumns(columnPath, initialState, persistedState, computedState);
  });

  return computedState;
}

const config = {
  slicer,
  serialize,
  merge,
  key: 'whisparr',
};

export default function createPersistState() {
  // Migrate existing local storage before proceeding
  const persistedState = JSON.parse(localStorage.getItem(config.key) as string);
  migrate(persistedState);
  localStorage.setItem(config.key, serialize(persistedState));

  return persistState(paths, config);
}
