import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { deleteCustomFilter } from 'Store/Actions/customFilterActions';
import CustomFiltersModalContent from './CustomFiltersModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.customFilters.isDeleting,
    (state: AppState) => state.customFilters.deleteError,
    (isDeleting, deleteError) => {
      return {
        isDeleting,
        deleteError,
      };
    }
  );
}

const mapDispatchToProps = {
  dispatchDeleteCustomFilter: deleteCustomFilter,
};

export default connect(
  createMapStateToProps,
  mapDispatchToProps
)(CustomFiltersModalContent);
