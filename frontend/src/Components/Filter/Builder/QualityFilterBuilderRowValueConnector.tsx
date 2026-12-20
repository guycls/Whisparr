import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import { Error } from 'App/State/AppSectionState';
import AppState from 'App/State/AppState';
import TagShape from 'Helpers/Props/Shapes/TagShape';
import { fetchQualityProfileSchema } from 'Store/Actions/settingsActions';
import getQualities from 'Utilities/Quality/getQualities';
import FilterBuilderRowValue from './FilterBuilderRowValue';
import FilterBuilderRowValueProps from './FilterBuilderRowValueProps';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.settings.qualityProfiles,
    (qualityProfiles) => {
      const {
        isSchemaFetching: isFetching,
        isSchemaPopulated: isPopulated,
        schemaError: error,
        schema,
      } = qualityProfiles;

      const tagList = getQualities(schema.items);

      return {
        isFetching,
        isPopulated,
        error,
        tagList,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchFetchQualityProfileSchema: fetchQualityProfileSchema,
};

interface QualityFilterBuilderRowValueConnectorProps
  extends FilterBuilderRowValueProps {
  tagList: TagShape[];
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  dispatchFetchQualityProfileSchema(): void;
}

class QualityFilterBuilderRowValueConnector extends Component<QualityFilterBuilderRowValueConnectorProps> {
  //
  // Lifecycle

  componentDidMount = () => {
    if (!this.props.isPopulated) {
      this.props.dispatchFetchQualityProfileSchema();
    }
  };

  //
  // Render

  render() {
    const { isFetching, isPopulated, error, ...otherProps } = this.props;

    return <FilterBuilderRowValue {...otherProps} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(QualityFilterBuilderRowValueConnector);
