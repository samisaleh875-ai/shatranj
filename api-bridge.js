/* api-bridge.js — يضمن توجيه طلبات API وإرسال جلسة المستخدم عبر الأصل. */
(function () {
  'use strict';

  var API_ORIGIN = 'https://mawso3at-alshatranj.pages.dev';
  var API_HOST = new URL(API_ORIGIN).origin;
  var nativeFetch = window.fetch.bind(window);

  function isApiPath(pathname) {
    return pathname === '/api' || pathname.indexOf('/api/') === 0;
  }

  window.fetch = function (input, init) {
    var raw;
    var requestInput = input instanceof Request;
    try {
      raw = requestInput ? input.url : String(input);
      var url = new URL(raw, window.location.href);
      var localApi = url.origin === window.location.origin && isApiPath(url.pathname);
      var remoteApi = url.origin === API_HOST && isApiPath(url.pathname);
      if (!localApi && !remoteApi) return nativeFetch(input, init);

      var target = localApi
        ? API_ORIGIN + url.pathname + url.search + url.hash
        : url.href;
      var options = Object.assign({}, init || {}, { credentials: 'include' });

      if (requestInput) {
        return nativeFetch(new Request(target, input), options);
      }
      return nativeFetch(target, options);
    } catch (error) {
      return nativeFetch(input, init);
    }
  };
})();
