import DiskSpace from 'typings/DiskSpace';
import { AnyObject } from 'typings/dynamic';
import Health from 'typings/Health';
import SystemStatus from 'typings/SystemStatus';
import Task from 'typings/Task';
import Update from 'typings/Update';
import AppSectionState, {
  AppSectionFilterState,
  AppSectionItemState,
  Error,
  PagedAppSectionState,
  TableAppSectionState,
} from './AppSectionState';

export type DiskSpaceAppState = AppSectionState<DiskSpace>;
export type HealthAppState = AppSectionState<Health>;
export type SystemStatusAppState = AppSectionItemState<SystemStatus>;
export type UpdateAppState = AppSectionState<Update>;
export type TaskAppState = AppSectionState<Task>;

interface SystemAppState {
  backups: AppSectionState<AnyObject> & {
    isRestoring: boolean;
    restoreError: Error | null;
    isDeleting: boolean;
    deleteError: Error | null;
  };
  logs: AppSectionState<AnyObject> &
    PagedAppSectionState &
    TableAppSectionState &
    AppSectionFilterState<AnyObject>;
  logFiles: AppSectionState<AnyObject>;
  updateLogFiles: AppSectionState<AnyObject>;
  diskSpace: DiskSpaceAppState;
  health: HealthAppState;
  updates: UpdateAppState;
  status: SystemStatusAppState;
  tasks: TaskAppState;
}

export default SystemAppState;
