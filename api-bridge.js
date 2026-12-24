/* api-bridge.js — route site API calls from GitHub Pages to the retained Cloudflare Pages API. */
(function () {
  'use strict';
  var API_ORIGIN = 'https://mawso3at-alshatranj.pages.dev';
  var nativeFetch = window.fetch.bind(window);

  window.fetch = function (input, init) {
    var raw;
    try {
      raw = input instanceof Request ? input.url : new URL(String(input), window.location.href).href;
      var url = new URL(raw);
      if (url.origin !== window.location.origin || !(url.pathname === '/api' || url.pathname.indexOf('/api/') === 0)) {
        return nativeFetch(input, init);
      }
      var target = API_ORIGIN + url.pathname + url.search + url.hash;
      if (input instanceof Request) {
        return nativeFetch(new Request(target, input), Object.assign({}, init || {}, { credentials: 'include' }));
      }
      return nativeFetch(target, Object.assign({}, init || {}, { credentials: 'include' }));
    } catch (err) {
      return nativeFetch(input, init);
    }
  };
})();
