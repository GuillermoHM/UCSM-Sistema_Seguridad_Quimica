let isHandling401 = false;

const originalFetch = window.fetch.bind(window);

window.fetch = async (...args) => {
  const response = await originalFetch(...args);
  const requestUrl = typeof args[0] === 'string'
    ? args[0]
    : args[0]?.url || String(args[0]);

  if (response.status === 401 && !requestUrl.includes('/auth/login') && !isHandling401) {
    isHandling401 = true;
    localStorage.removeItem('token_ucsm');
    localStorage.removeItem('user_ucsm');
    window.location.assign('/login?expired=1');
  }

  return response;
};
