import { connect } from 'react-redux';
import { createSelector } from 'reselect';
import AppState from 'App/State/AppState';
import { deleteSeries, setDeleteOption } from 'Store/Actions/seriesActions';
import createSeriesSelector from 'Store/Selectors/createSeriesSelector';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import DeleteSeriesModalContent from './DeleteSeriesModalContent';

function createMapStateToProps() {
  return createSelector(
    (state: AppState) => state.series.deleteOptions,
    createSeriesSelector(),
    (deleteOptions, series) => {
      return {
        ...series,
        deleteOptions,
      };
    }
  );
}

function createMapDispatchToProps(dispatch: ThunkDispatch, props: AnyObject) {
  return {
    onDeleteOptionChange(option: AnyObject) {
      dispatch(
        setDeleteOption({
          [option.name]: option.value,
        })
      );
    },

    onDeletePress(deleteFiles: boolean, addImportListExclusion: boolean) {
      dispatch(
        deleteSeries({
          id: props.seriesId,
          deleteFiles,
          addImportListExclusion,
        })
      );

      props.onModalClose(true);
    },
  };
}

export default connect(
  createMapStateToProps,
  createMapDispatchToProps
)(DeleteSeriesModalContent);
