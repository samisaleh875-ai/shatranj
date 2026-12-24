/* engine-worker.js — يشغّل المحرك بعيدًا عن الخيط الرئيسي.
   الرسائل: {id, pos, opts} → {id, res}. */
importScripts('/engine.js', '/ai.js');

self.onmessage = function (e) {
  var d = e.data || {};
  var r;
  try {
    r = self.AI.choose(d.pos, d.opts);
  } catch (err) {
    r = { error: String(err) };
  }
  self.postMessage({ id: d.id, res: r });
};
