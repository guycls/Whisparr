import AppSectionState, {
  AppSectionFilterState,
} from 'App/State/AppSectionState';
import Episode from 'Episode/Episode';

export interface CalendarOptions {
  collapseMultipleEpisodes: boolean;
  showEpisodeInformation: boolean;
  showFinaleIcon: boolean;
  showSpecialIcon: boolean;
  showCutoffUnmetIcon: boolean;
  fullColorEvents: boolean;
}

interface CalendarAppState
  extends AppSectionState<Episode>,
    AppSectionFilterState<Episode> {
  start: string;
  end: string;
  dates: string[];
  dayCount: number;
  time: string;
  view: string;
  searchMissingCommandId: number | null;
  options: CalendarOptions;
}

export default CalendarAppState;
