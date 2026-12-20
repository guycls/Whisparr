import param from './param';

export interface AjaxError {
  status: number;
  aborted?: boolean;
  // Either an error object or a list of validation failures
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  responseJSON?: any;
  responseText?: string;
  message?: string;
}

// Responses are not validated, so callers decide what they expect
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface AjaxRequest<T = any> {
  then<R = T, E = never>(
    onFulfilled?: ((value: T) => R | PromiseLike<R>) | null,
    onRejected?: ((error: AjaxError) => E | PromiseLike<E>) | null
  ): AjaxRequest<R | E>;
  catch<E = never>(
    onRejected?: ((error: AjaxError) => E | PromiseLike<E>) | null
  ): AjaxRequest<T | E>;
  finally(onFinally?: (() => void) | null): AjaxRequest<T>;
  done(onFulfilled: (value: T) => void): AjaxRequest<T>;
  fail(onRejected: (error: AjaxError) => void): AjaxRequest<T>;
  always(onFinally: () => void): AjaxRequest<T>;
}

export interface AjaxOptions {
  url: string;
  method?: string;
  data?: unknown;
  dataType?: string;
  contentType?: string | false;
  traditional?: boolean;
  headers?: Record<string, string>;
  global?: boolean;
}

const absUrlRegex = /^(https?:)?\/\//i;

function isRelative(url: string) {
  return !absUrlRegex.test(url);
}

function enhance<T>(promise: Promise<T>): AjaxRequest<T> {
  const ajaxPromise: AjaxRequest<T> = {
    then(onFulfilled, onRejected) {
      return enhance(promise.then(onFulfilled, onRejected));
    },

    catch(onRejected) {
      return enhance(promise.catch(onRejected));
    },

    finally(onFinally) {
      return enhance(promise.finally(onFinally));
    },

    done(onFulfilled) {
      promise.then(
        (value) => {
          onFulfilled(value);
        },
        () => {
          // fail() reports the error
        }
      );

      return ajaxPromise;
    },

    fail(onRejected) {
      promise.then(undefined, (error) => {
        onRejected(error);
      });

      return ajaxPromise;
    },

    always(onFinally) {
      promise.finally(onFinally);

      return ajaxPromise;
    },
  };

  return ajaxPromise;
}

function appendQuery(url: string, query: string) {
  if (!query) {
    return url;
  }

  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
}

function parseBody(text: string, dataType?: string) {
  if (!text) {
    return undefined;
  }

  if (dataType === 'json') {
    return JSON.parse(text);
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    return text;
  }
}

export default function createAjaxRequest(originalAjaxOptions: AjaxOptions) {
  const ajaxOptions = { ...originalAjaxOptions };
  const controller = new AbortController();
  let aborted = false;
  let complete = false;

  function abortRequest() {
    if (!complete) {
      aborted = true;
      controller.abort();
    }
  }

  const method = (ajaxOptions.method || 'GET').toUpperCase();
  let url = ajaxOptions.url;
  const headers: Record<string, string> = { ...(ajaxOptions.headers || {}) };

  if (isRelative(url)) {
    url = window.Whisparr.apiRoot + url;
    headers['X-Api-Key'] = window.Whisparr.apiKey;
  }

  const hasBody = method !== 'GET' && method !== 'HEAD';
  let body: string | null = null;
  const { data } = ajaxOptions;

  if (data != null && !hasBody) {
    const query =
      typeof data === 'string' ? data : param(data, !!ajaxOptions.traditional);
    url = appendQuery(url, query);
  } else if (data != null && hasBody) {
    body = typeof data === 'string' ? data : JSON.stringify(data);
  }

  let { contentType } = ajaxOptions;

  if (
    contentType == null &&
    ajaxOptions.dataType === 'json' &&
    (method === 'PUT' || method === 'POST' || method === 'DELETE')
  ) {
    contentType = 'application/json';
  }

  if (contentType && body != null) {
    headers['Content-Type'] = contentType;
  } else if (body != null && typeof data !== 'string' && contentType == null) {
    headers['Content-Type'] = 'application/json';
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nativeRequest = new Promise<any>((resolve, reject) => {
    fetch(url, {
      method,
      headers,
      body: body == null ? undefined : body,
      signal: controller.signal,
    })
      .then(async (response) => {
        complete = true;
        const text = await response.text();
        let parsed = null;

        try {
          parsed = parseBody(text, ajaxOptions.dataType);
        } catch (error) {
          reject({
            status: response.status,
            aborted: false,
            responseJSON: undefined,
            responseText: text,
          });

          return;
        }

        if (!response.ok) {
          reject({
            status: response.status,
            aborted: false,
            responseJSON:
              parsed && typeof parsed === 'object' ? parsed : undefined,
            responseText: text,
          });

          return;
        }

        resolve(parsed);
      })
      .catch((error) => {
        complete = true;

        reject({
          status: 0,
          aborted: aborted || error.name === 'AbortError',
          responseJSON: undefined,
          message: error && error.message,
        });
      });
  });

  nativeRequest.catch(() => {
    // Fire-and-forget callers (for example shutdown) should not surface
    // an unhandled rejection. .fail() still observes the same rejection.
  });

  const request = enhance(nativeRequest);

  return {
    request,
    abortRequest,
  };
}
