import React, {useEffect, useState} from 'react';
import {API_BASE_URL} from '../services/apiConfig';
import {adminFetch} from '../utils/adminApi';

export default function ApiCapability({name, children}) {
  const [state, setState] = useState('loading');
  useEffect(() => {
    const controller = new AbortController();
    adminFetch(API_BASE_URL + '/capabilities', {signal: controller.signal})
      .then(async response => {if (!response.ok) throw Error();return response.json();})
      .then(data => setState(data[name] ? 'ready' : 'unsupported'))
      .catch(e => {if(e.name !== 'AbortError') setState('error');});
    return () => controller.abort();
  }, [name]);
  if (state === 'ready') return children;
  return <section className="profile-card"><p role="status">{
    state === 'loading' ? 'Checking availability…' : state === 'error' ? 'Unable to check this feature. Check the API connection and reload.' :
    'This feature is not available yet. The current integration cannot save these settings.'
  }</p></section>;
}
