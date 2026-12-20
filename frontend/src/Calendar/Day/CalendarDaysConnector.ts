import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import {
  gotoCalendarNextRange,
  gotoCalendarPreviousRange,
} from 'Store/Actions/calendarActions';
import CalendarDays from './CalendarDays';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar,
    (state: AppState) => state.app.isSidebarVisible,
    (calendar, isSidebarVisible) => {
      return {
        dates: calendar.dates,
        view: calendar.view,
        isSidebarVisible,
      };
    }
  );
}

const mapDispatchToProps = {
  onNavigatePrevious: gotoCalendarPreviousRange,
  onNavigateNext: gotoCalendarNextRange,
};

export default connect(createMapStateToProps, mapDispatchToProps)(CalendarDays);
