import { Dispatch } from 'redux';
import createAjaxRequest from 'Utilities/createAjaxRequest';
import { set } from '../baseActions';

const POLL_INTERVAL = 500;

interface SearchProgressPollerOptions {
  section: string;
  url: string;
}

interface SearchProgress {
  message?: string;
}

// Keeps searchStatusMessage in the section up to date while a search runs
function createSearchProgressPoller({
  section,
  url,
}: SearchProgressPollerOptions) {
  let interval: ReturnType<typeof setInterval> | null = null;
  let currentSearchId: string | null = null;

  function clear() {
    if (interval) {
      clearInterval(interval);
    }

    interval = null;
    currentSearchId = null;
  }

  function start(searchId: string, dispatch: Dispatch) {
    clear();
    currentSearchId = searchId;

    const poll = () => {
      createAjaxRequest({
        url: `${url}/${searchId}`,
      }).request.done((data: SearchProgress) => {
        // A response can still arrive after the search has finished
        if (data.message && currentSearchId === searchId) {
          dispatch(
            set({
              section,
              searchStatusMessage: data.message,
              searchId,
            })
          );
        }
      });
    };

    poll();
    interval = setInterval(poll, POLL_INTERVAL);
  }

  function stop(dispatch: Dispatch) {
    clear();

    dispatch(
      set({
        section,
        searchStatusMessage: null,
        searchId: null,
      })
    );
  }

  return { start, stop };
}

export default createSearchProgressPoller;
