import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { setCalendarOption } from 'Store/Actions/calendarActions';
import { saveUISettings } from 'Store/Actions/settingsActions';
import CalendarOptionsModalContent from './CalendarOptionsModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar.options,
    (state: AppState) => state.settings.ui.item,
    (options, uiSettings) => {
      return {
        ...options,
        ...uiSettings,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchSetCalendarOption: setCalendarOption,
  dispatchSaveUISettings: saveUISettings,
};

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(CalendarOptionsModalContent);
