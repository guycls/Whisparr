import { connect } from 'react-redux';
import { clearRestoreBackup } from 'Store/Actions/systemActions';
import { AnyObject, ThunkDispatch } from 'typings/dynamic';
import RestoreBackupModal from './RestoreBackupModal';

function createMapDispatchToProps(dispatch: ThunkDispatch, props: AnyObject) {
  return {
    onModalClose() {
      dispatch(clearRestoreBackup());

      props.onModalClose();
    },
  };
}

export default connect(null, createMapDispatchToProps)(RestoreBackupModal);
