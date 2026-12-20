declare module '*.module.css';

// Set at startup so that webpack loads chunks from the configured URL base
// eslint-disable-next-line no-underscore-dangle
declare let __webpack_public_path__: string;

interface String {
  // Added in polyfills.ts
  contains(searchString: string | number, startIndex?: number): boolean;
}

interface Window {
  // Redux DevTools browser extension
  __REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: typeof import('redux').compose;

  // Console helpers, see Diag/ConsoleApi.ts
  WhisparrApi: unknown;

  // Called by oauth.html once the provider redirects back
  onCompleteOauth?: (query: string, onComplete: () => void) => void;

  Whisparr: {
    apiKey: string;
    apiRoot: string;
    instanceName: string;
    theme: string;
    urlBase: string;
    version: string;
  };
}
