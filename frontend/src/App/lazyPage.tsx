import React, { ComponentType, lazy } from 'react';
import PageContentError from 'Components/Page/PageContentError';

const RELOAD_KEY = 'whisparr_page_reload';
const RELOAD_INTERVAL = 10000;

// After an update, a tab that is still open asks for files of the old version that no longer exist.
// Reloading gets the new version, at most once per interval in case the server is unreachable.
function reloadOnce() {
  const lastReload = Number(window.sessionStorage.getItem(RELOAD_KEY));

  if (Date.now() - lastReload < RELOAD_INTERVAL) {
    return false;
  }

  window.sessionStorage.setItem(RELOAD_KEY, `${Date.now()}`);
  window.location.reload();

  return true;
}

// Props of pages differ, and come from the router or from connect()
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Page = { default: ComponentType<any> };

function lazyPage(load: () => Promise<Page>) {
  return lazy(async () => {
    try {
      return await load();
    } catch (error) {
      if (reloadOnce()) {
        // Keep showing the loading indicator until the browser has reloaded
        return new Promise<Page>(() => undefined);
      }

      // Show the error in place of this page only, so the other pages keep working
      const info = { componentStack: '' };

      return {
        default: () => <PageContentError error={error as Error} info={info} />,
      };
    }
  });
}

export default lazyPage;
