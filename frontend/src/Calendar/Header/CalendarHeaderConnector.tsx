import _ from 'lodash';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import CalendarAppState from 'App/State/CalendarAppState';
import {
  gotoCalendarNextRange,
  gotoCalendarPreviousRange,
  gotoCalendarToday,
  setCalendarView,
} from 'Store/Actions/calendarActions';
import createDimensionsSelector from 'Store/Selectors/createDimensionsSelector';
import createUISettingsSelector from 'Store/Selectors/createUISettingsSelector';
import { PropsOf } from 'typings/props';
import CalendarHeader from './CalendarHeader';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar,
    createDimensionsSelector(),
    createUISettingsSelector(),
    (calendar, dimensions, uiSettings) => {
      const result = _.pick(calendar, [
        'isFetching',
        'view',
        'time',
        'start',
        'end',
      ]) as Pick<
        CalendarAppState,
        'isFetching' | 'view' | 'time' | 'start' | 'end'
      > & {
        isSmallScreen: boolean;
        collapseViewButtons: boolean;
        longDateFormat: string;
      };

      result.isSmallScreen = dimensions.isSmallScreen;
      result.collapseViewButtons = dimensions.isLargeScreen;
      result.longDateFormat = uiSettings.longDateFormat;

      return result;
    }
  );
}

const mapDispatchToProps = {
  setCalendarView,
  gotoCalendarToday,
  gotoCalendarPreviousRange,
  gotoCalendarNextRange,
};

interface CalendarHeaderConnectorProps
  extends Omit<
    PropsOf<typeof CalendarHeader>,
    'onViewChange' | 'onTodayPress' | 'onPreviousPress' | 'onNextPress'
  > {
  setCalendarView(payload: { view: string }): void;
  gotoCalendarToday(): void;
  gotoCalendarPreviousRange(): void;
  gotoCalendarNextRange(): void;
}

class CalendarHeaderConnector extends Component<CalendarHeaderConnectorProps> {
  //
  // Listeners

  onViewChange = (view: string) => {
    this.props.setCalendarView({ view });
  };

  onTodayPress = () => {
    this.props.gotoCalendarToday();
  };

  onPreviousPress = () => {
    this.props.gotoCalendarPreviousRange();
  };

  onNextPress = () => {
    this.props.gotoCalendarNextRange();
  };

  //
  // Render

  render() {
    return (
      <CalendarHeader
        {...this.props}
        onViewChange={this.onViewChange}
        onTodayPress={this.onTodayPress}
        onPreviousPress={this.onPreviousPress}
        onNextPress={this.onNextPress}
      />
    );
  }
}

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(CalendarHeaderConnector);
