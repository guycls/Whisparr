import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { clearPaths, fetchPaths } from 'Store/Actions/pathActions';
import { PropsOf } from 'typings/props';
import PathInput from './PathInput';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.paths,
    (paths) => {
      const { currentPath, directories, files } = paths;

      const filteredPaths = _.filter([...directories, ...files], ({ path }) => {
        return path.toLowerCase().startsWith(currentPath.toLowerCase());
      });

      return {
        paths: filteredPaths,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchPaths: fetchPaths,
  dispatchClearPaths: clearPaths,
};

interface PathInputConnectorProps
  extends Omit<
    PropsOf<typeof PathInput>,
    'includeFiles' | 'onFetchPaths' | 'onClearPaths'
  > {
  includeFiles: boolean;
  dispatchFetchPaths(payload: { path: string; includeFiles: boolean }): void;
  dispatchClearPaths(): void;
}

class PathInputConnector extends Component<PathInputConnectorProps> {
  static defaultProps = {
    includeFiles: false,
  };

  //
  // Listeners

  onFetchPaths = (path: string) => {
    const { includeFiles, dispatchFetchPaths } = this.props;

    dispatchFetchPaths({
      path,
      includeFiles,
    });
  };

  onClearPaths = () => {
    this.props.dispatchClearPaths();
  };

  //
  // Render

  render() {
    return (
      <PathInput
        onFetchPaths={this.onFetchPaths}
        onClearPaths={this.onClearPaths}
        {...this.props}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(PathInputConnector);
