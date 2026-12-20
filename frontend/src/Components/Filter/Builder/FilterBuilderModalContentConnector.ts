import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState, { CustomFilter } from 'App/State/AppState';
import {
  deleteCustomFilter,
  saveCustomFilter,
} from 'Store/Actions/customFilterActions';
import FilterBuilderModalContent from './FilterBuilderModalContent';

function createMapStateToProps() {
  return createSelector(
    (_state: AppState, { customFilters }: { customFilters: CustomFilter[] }) =>
      customFilters,
    (_state: AppState, { id }: { id?: number | null }) => id,
    (state: AppState) => state.customFilters.isSaving,
    (state: AppState) => state.customFilters.saveError,
    (customFilters, id, isSaving, saveError) => {
      if (id) {
        const customFilter = customFilters.find(
          (c) => c.id === id
        ) as CustomFilter;

        return {
          id: customFilter.id,
          label: customFilter.label,
          filters: customFilter.filters,
          customFilters,
          isSaving,
          saveError,
        };
      }

      return {
        label: '',
        filters: [],
        customFilters,
        isSaving,
        saveError,
      };
    }
  );
}

const mapDispatchToProps = {
  onSaveCustomFilterPress: saveCustomFilter,
  dispatchDeleteCustomFilter: deleteCustomFilter,
};

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(FilterBuilderModalContent);
