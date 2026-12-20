import Box from '@mui/material/Box';
import moment from 'moment';
import React, { Component } from 'react';
import * as calendarViews from 'Calendar/calendarViews';
import { PropsOf } from 'typings/props';
import DayOfWeek from './DayOfWeek';

interface DaysOfWeekProps
  extends Omit<PropsOf<typeof DayOfWeek>, 'date' | 'view' | 'isTodaysDate'> {
  dates: string[];
  view: string;
}

interface DaysOfWeekState {
  todaysDate: string;
}

class DaysOfWeek extends Component<DaysOfWeekProps, DaysOfWeekState> {
  updateTimeoutId: ReturnType<typeof setTimeout> | null;

  //
  // Lifecycle

  constructor(props: DaysOfWeekProps, context: unknown) {
    super(props, context);

    this.state = {
      todaysDate: moment().startOf('day').toISOString(),
    };

    this.updateTimeoutId = null;
  }

  // Lifecycle

  componentDidMount() {
    const view = this.props.view;

    if (
      view !== calendarViews.AGENDA ||
      (view as string) !== calendarViews.MONTH
    ) {
      this.scheduleUpdate();
    }
  }

  componentWillUnmount() {
    this.clearUpdateTimeout();
  }

  //
  // Control

  scheduleUpdate = () => {
    this.clearUpdateTimeout();
    const todaysDate = moment().startOf('day');
    const diff = todaysDate.clone().add(1, 'day').diff(moment());

    this.setState({
      todaysDate: todaysDate.toISOString(),
    });

    this.updateTimeoutId = setTimeout(this.scheduleUpdate, diff);
  };

  clearUpdateTimeout = () => {
    if (this.updateTimeoutId) {
      clearTimeout(this.updateTimeoutId);
    }
  };

  //
  // Render

  render() {
    const { dates, view, ...otherProps } = this.props;

    if (view === calendarViews.AGENDA) {
      return null;
    }

    return (
      <Box sx={{ display: 'flex', mt: '10px' }}>
        {dates.map((date) => {
          return (
            <DayOfWeek
              key={date}
              date={date}
              view={view}
              isTodaysDate={date === this.state.todaysDate}
              {...otherProps}
            />
          );
        })}
      </Box>
    );
  }
}

export default DaysOfWeek;
