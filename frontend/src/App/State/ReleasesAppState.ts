import AppSectionState, {
  AppSectionFilterState,
} from 'App/State/AppSectionState';
import { AnyObject } from 'typings/dynamic';

interface ReleasesAppState
  extends AppSectionState<AnyObject>,
    AppSectionFilterState<AnyObject> {
  searchStatusMessage: string | null;
  searchId: string | null;
  searchTerm: string | null;
  episode: {
    selectedFilterKey: string | number;
  };
  season: {
    selectedFilterKey: string | number;
  };
}

export default ReleasesAppState;
