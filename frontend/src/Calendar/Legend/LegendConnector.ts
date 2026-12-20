import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import createUISettingsSelector from 'Store/Selectors/createUISettingsSelector';
import Legend from './Legend';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.calendar.options,
    (state: AppState) => state.calendar.view,
    createUISettingsSelector(),
    (calendarOptions, view, uiSettings) => {
      return {
        ...calendarOptions,
        view,
        colorImpairedMode: uiSettings.enableColorImpairedMode,
      };
    }
  );
}

export default connect(createMapStateToProps)(Legend);
