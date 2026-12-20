import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import createSortedSectionSelector from 'Store/Selectors/createSortedSectionSelector';
import { AnyObject } from 'typings/dynamic';
import { InputChanged } from 'typings/inputs';
import QualityProfile from 'typings/QualityProfile';
import sortByProp from 'Utilities/Array/sortByProp';
import translate from 'Utilities/String/translate';
import EnhancedSelectInput from './EnhancedSelectInput';

function createMapStateToProps() {
  return createSelector(
    createSortedSectionSelector(
      'settings.qualityProfiles',
      sortByProp<QualityProfile, 'name'>('name')
    ),
    (_state: AppState, { includeNoChange }: { includeNoChange: boolean }) =>
      includeNoChange,
    (
      _state: AppState,
      { includeNoChangeDisabled }: { includeNoChangeDisabled: boolean }
    ) => includeNoChangeDisabled,
    (_state: AppState, { includeMixed }: { includeMixed: boolean }) =>
      includeMixed,
    (
      qualityProfiles,
      includeNoChange,
      includeNoChangeDisabled = true,
      includeMixed
    ) => {
      const values = _.map(
        qualityProfiles.items,
        (qualityProfile): AnyObject => {
          return {
            key: qualityProfile.id,
            value: qualityProfile.name,
          };
        }
      );

      if (includeNoChange) {
        values.unshift({
          key: 'noChange',
          get value() {
            return translate('NoChange');
          },
          isDisabled: includeNoChangeDisabled,
        });
      }

      if (includeMixed) {
        values.unshift({
          key: 'mixed',
          get value() {
            return `(${translate('Mixed')})`;
          },
          isDisabled: true,
        });
      }

      return {
        values,
      };
    }
  );
}

interface QualityProfileSelectInputConnectorProps {
  name: string;
  value?: number | string;
  values: AnyObject[];
  includeNoChange: boolean;
  onChange(change: InputChanged): void;
}

class QualityProfileSelectInputConnector extends Component<QualityProfileSelectInputConnectorProps> {
  static defaultProps = {
    includeNoChange: false,
  };

  //
  // Lifecycle

  componentDidMount() {
    const { name, value, values } = this.props;

    if (
      !value ||
      !values.some(
        (option) => option.key === value || parseInt(option.key) === value
      )
    ) {
      const firstValue = values.find((option) => !isNaN(parseInt(option.key)));

      if (firstValue) {
        this.onChange({ name, value: firstValue.key });
      }
    }
  }

  //
  // Listeners

  onChange = ({ name, value }: InputChanged) => {
    this.props.onChange({
      name,
      value: value === 'noChange' ? value : parseInt(value),
    });
  };

  //
  // Render

  render() {
    return <EnhancedSelectInput {...this.props} onChange={this.onChange} />;
  }
}

export default connect(createMapStateToProps)(
  QualityProfileSelectInputConnector
);
