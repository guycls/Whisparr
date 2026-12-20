import { AnyFunction, AnyObject, AnyValue } from 'typings/dynamic';
import createAjaxRequest, { AjaxOptions } from 'Utilities/createAjaxRequest';

// This file contains some helpers for power users in a browser console

let hasWarned = false;

function checkActivationWarning() {
  if (!hasWarned) {
    console.log('Activated WhisparrApi console helpers.');
    console.warn('Be warned: There will be no further confirmation checks.');
    hasWarned = true;
  }
}

// Lets results be filtered and mapped without awaiting them first
function attachAsyncActions(promise: AnyValue) {
  promise.filter = function () {
    const args = arguments as unknown as Parameters<AnyObject[]['filter']>;
    const res = this.then((d: AnyObject[]) => d.filter(...args));
    attachAsyncActions(res);
    return res;
  };

  promise.map = function () {
    const args = arguments as unknown as Parameters<AnyObject[]['map']>;
    const res = this.then((d: AnyObject[]) => d.map(...args));
    attachAsyncActions(res);
    return res;
  };

  promise.all = function () {
    const res = this.then((d: AnyObject[]) => Promise.all(d));
    attachAsyncActions(res);
    return res;
  };

  promise.forEach = function (action: AnyFunction) {
    const res = this.then((d: AnyObject[]) => Promise.all(d.map(action)));
    attachAsyncActions(res);
    return res;
  };
}

class ResourceApi {
  api: ConsoleApi;
  url: string;

  constructor(api: ConsoleApi, url: string) {
    this.api = api;
    this.url = url;
  }

  single(id: number) {
    return this.api.fetch(`${this.url}/${id}`);
  }

  all(): AnyValue {
    return this.api.fetch(this.url);
  }

  filter(pred: AnyFunction) {
    return this.all().filter(pred);
  }

  update(resource: AnyObject) {
    return this.api.fetch(`${this.url}/${resource.id}`, {
      method: 'PUT',
      data: resource,
    });
  }

  delete(resource: AnyValue) {
    if (typeof resource === 'object' && resource !== null && resource.id) {
      resource = resource.id;
    }

    if (!resource || !Number.isInteger(resource)) {
      throw Error('Invalid resource', resource);
    }

    return this.api.fetch(`${this.url}/${resource}`, { method: 'DELETE' });
  }

  fetch(url: string, options?: AnyObject) {
    return this.api.fetch(`${this.url}${url}`, options);
  }
}

class ConsoleApi {
  series: ResourceApi;

  constructor() {
    this.series = new ResourceApi(this, '/series');
  }

  resource(url: string) {
    return new ResourceApi(this, url);
  }

  fetch(url: string, options?: AnyObject) {
    checkActivationWarning();

    options = options || {};

    const req: AjaxOptions = {
      url,
      method: options.method || 'GET',
    };

    if (options.data) {
      req.dataType = 'json';
      req.data = JSON.stringify(options.data);
    }

    const promise = createAjaxRequest(req).request;

    promise.fail((xhr) => {
      console.error(`Failed to fetch ${url}`, xhr);
    });

    attachAsyncActions(promise);

    return promise;
  }
}

window.WhisparrApi = new ConsoleApi();

export default ConsoleApi;
