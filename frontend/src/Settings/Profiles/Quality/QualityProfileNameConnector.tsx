import React from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import createQualityProfileSelector from 'Store/Selectors/createQualityProfileSelector';
import QualityProfile from 'typings/QualityProfile';

function createMapStateToProps() {
  return createSelector(createQualityProfileSelector(), (qualityProfile) => {
    return {
      name: (qualityProfile as QualityProfile).name,
    };
  });
}

interface QualityProfileNameConnectorProps {
  qualityProfileId: number;
  name: string;
}

function QualityProfileNameConnector({
  name,
}: QualityProfileNameConnectorProps) {
  return <span>{name}</span>;
}

export default connect(createMapStateToProps)(QualityProfileNameConnector);
