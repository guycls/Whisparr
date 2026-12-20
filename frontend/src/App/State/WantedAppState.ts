import AppSectionState, {
  AppSectionFilterState,
  PagedAppSectionState,
  TableAppSectionState,
} from 'App/State/AppSectionState';
import Episode from 'Episode/Episode';

interface WantedSectionAppState
  extends AppSectionState<Episode>,
    AppSectionFilterState<Episode>,
    PagedAppSectionState,
    TableAppSectionState {}

type WantedCutoffUnmetAppState = WantedSectionAppState;

type WantedMissingAppState = WantedSectionAppState;

interface WantedAppState {
  cutoffUnmet: WantedCutoffUnmetAppState;
  missing: WantedMissingAppState;
}

export default WantedAppState;
