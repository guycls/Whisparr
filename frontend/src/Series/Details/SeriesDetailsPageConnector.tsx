import { push } from 'connected-react-router';
import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import NotFound from 'Components/NotFound';
import createAllSeriesSelector from 'Store/Selectors/createAllSeriesSelector';
import { AnyObject } from 'typings/dynamic';
import translate from 'Utilities/String/translate';
import SeriesDetailsConnector from './SeriesDetailsConnector';

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { match }: { match: AnyObject }) => match,
    createAllSeriesSelector(),
    (match, allSeries) => {
      const titleSlug = match.params.titleSlug;
      const seriesIndex = _.findIndex(allSeries, { titleSlug });

      if (seriesIndex > -1) {
        return {
          titleSlug,
        };
      }

      return {};
    }
  );
}

const mapDispatchToProps = {
  push,
};

interface SeriesDetailsPageConnectorProps {
  titleSlug?: string;
  match: { params: { titleSlug: string } };
  push(path: string): void;
}

class SeriesDetailsPageConnector extends Component<SeriesDetailsPageConnectorProps> {
  //
  // Lifecycle

  componentDidUpdate() {
    if (!this.props.titleSlug) {
      this.props.push(`${window.Whisparr.urlBase}/`);
      return;
    }
  }

  //
  // Render

  render() {
    const { titleSlug } = this.props;

    if (!titleSlug) {
      return <NotFound message={translate('SiteCannotBeFound')} />;
    }

    return <SeriesDetailsConnector titleSlug={titleSlug} />;
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(SeriesDetailsPageConnector);
