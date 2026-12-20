import AppSectionState, {
  TableAppSectionState,
} from 'App/State/AppSectionState';
import Episode from 'Episode/Episode';

type EpisodesAppState = AppSectionState<Episode> & TableAppSectionState;

export default EpisodesAppState;
