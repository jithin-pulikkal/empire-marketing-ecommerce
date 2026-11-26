// Database selection belongs to the backend, never to a browser URL.
const trim = value => value.replace(/\/+$/, '');
export const API_BASE_URL = trim(process.env.REACT_APP_API_BASE_URL || '/api/onlineorder');
export const MEDIA_BASE_URL = trim(process.env.REACT_APP_API_LOCAL_URL || '/media');
