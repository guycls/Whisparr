import { AnyObject } from 'typings/dynamic';
import createAjaxRequest from './createAjaxRequest';
import param from './param';

function flattenProviderData(providerData: AnyObject) {
  return Object.keys(providerData).reduce((acc: AnyObject, key) => {
    const property = providerData[key];

    if (key === 'fields') {
      acc[key] = property;
    } else {
      acc[key] = property.value;
    }

    return acc;
  }, {});
}

function requestAction(payload: AnyObject) {
  const { provider, action, providerData, queryParams } = payload;

  const ajaxOptions = {
    url: `/${provider}/action/${action}`,
    contentType: 'application/json',
    method: 'POST',
    data: JSON.stringify(flattenProviderData(providerData)),
  };

  if (queryParams) {
    ajaxOptions.url += `?${param(queryParams, true)}`;
  }

  return createAjaxRequest(ajaxOptions).request;
}

export default requestAction;
