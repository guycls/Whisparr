import Box from '@mui/material/Box';
import moment from 'moment';
import React, { Component } from 'react';
import * as calendarViews from 'Calendar/calendarViews';
import { AnyFunction } from 'typings/dynamic';
import getRelativeDate from 'Utilities/Date/getRelativeDate';

interface DayOfWeekProps {
  date: string;
  view: string;
  isTodaysDate: boolean;
  calendarWeekColumnHeader: string;
  shortDateFormat: string;
  showRelativeDates: boolean;
}

class DayOfWeek extends Component<DayOfWeekProps> {
  //
  // Render

  render() {
    const {
      date,
      view,
      isTodaysDate,
      calendarWeekColumnHeader,
      shortDateFormat,
      showRelativeDates,
    } = this.props;

    const highlightToday = view !== calendarViews.MONTH && isTodaysDate;
    const momentDate = moment(date);
    let formatedDate = momentDate.format('dddd');

    if (view === calendarViews.WEEK) {
      formatedDate = momentDate.format(calendarWeekColumnHeader);
    } else if (view === calendarViews.FORECAST) {
      // getRelativeDate takes one options object, so this always returns an empty string
      formatedDate = (getRelativeDate as AnyFunction)(
        date,
        shortDateFormat,
        showRelativeDates
      );
    }

    return (
      <Box
        sx={{
          flex: '1 0 14.28%',
          width: view === calendarViews.DAY ? '100%' : undefined,
          backgroundColor: highlightToday
            ? 'var(--calendarTodayBackgroundColor)'
            : 'var(--calendarBackgroundColor)',
          textAlign: 'center',
        }}
      >
        {formatedDate}
      </Box>
    );
  }
}

export default DayOfWeek;
