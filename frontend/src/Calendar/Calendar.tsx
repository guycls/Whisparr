import Box from '@mui/material/Box';
import React, { Component } from 'react';
import { Error } from 'App/State/AppSectionState';
import Alert from 'Components/Alert';
import LoadingIndicator from 'Components/Loading/LoadingIndicator';
import { kinds } from 'Helpers/Props';
import translate from 'Utilities/String/translate';
import AgendaConnector from './Agenda/AgendaConnector';
import * as calendarViews from './calendarViews';
import CalendarDaysConnector from './Day/CalendarDaysConnector';
import DaysOfWeekConnector from './Day/DaysOfWeekConnector';
import CalendarHeaderConnector from './Header/CalendarHeaderConnector';

interface CalendarProps {
  isFetching: boolean;
  isPopulated: boolean;
  error?: Error | null;
  view: string;
  // CalendarHeaderConnector handles these itself
  onCalendarViewChange?(view: string): void;
  onTodayPress?(): void;
  onPreviousPress?(): void;
  onNextPress?(): void;
}

class Calendar extends Component<CalendarProps> {
  //
  // Render

  render() {
    const { isFetching, isPopulated, error, view } = this.props;

    return (
      <Box sx={{ flexGrow: 1, width: '100%' }}>
        {isFetching && !isPopulated && <LoadingIndicator />}

        {!isFetching && !!error && (
          <Alert kind={kinds.DANGER}>{translate('CalendarLoadError')}</Alert>
        )}

        {!error && isPopulated && view === calendarViews.AGENDA && (
          <Box sx={{ width: '100%' }}>
            <CalendarHeaderConnector />
            <AgendaConnector />
          </Box>
        )}

        {!error && isPopulated && view !== calendarViews.AGENDA && (
          <Box sx={{ width: '100%' }}>
            <CalendarHeaderConnector />
            <DaysOfWeekConnector />
            <CalendarDaysConnector />
          </Box>
        )}
      </Box>
    );
  }
}

export default Calendar;
