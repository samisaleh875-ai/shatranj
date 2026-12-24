/* coach-audio.js — صوت المدرّب: مقاطع مسجّلة بتشتغل بس لما المستخدم يدوس بنفسه.
   لو الملف مش موجود أو المتصفح مش قادر يشغّله، بنرجع لصوت الجهاز العربي.
   مفيش تشغيل تلقائي، ومفيش موسيقى. */
(function () {
  'use strict';
  var BASE = '/audio/';
  var EXT = ['ogg', 'mp3'];
  var cur = null;

  function speak(text) {
    try {
      if (!window.speechSynthesis || !text) return false;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-EG';
      u.rate = 0.95;
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) {
        if (/^ar/i.test(vs[i].lang)) { u.voice = vs[i]; break; }
      }
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  function stop() {
    try { if (cur) { cur.pause(); cur.currentTime = 0; } } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }

  function play(name, fallbackText) {
    if (!name) { speak(fallbackText); return null; }
    stop();
    var a = document.createElement('audio');
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    for (var i = 0; i < EXT.length; i++) {
      var s = document.createElement('source');
      s.src = BASE + name + '.' + EXT[i];
      s.type = EXT[i] === 'ogg' ? 'audio/ogg' : 'audio/mpeg';
      a.appendChild(s);
    }
    var fell = false;
    function fallback() { if (fell) return; fell = true; speak(fallbackText); }
    a.addEventListener('error', fallback);
    a.addEventListener('stalled', function () {
      setTimeout(function () { if (a.readyState < 2) fallback(); }, 4000);
    });
    cur = a;
    var p = a.play();
    if (p && p.catch) p.catch(fallback);
    return a;
  }

  window.CoachAudio = { play: play, speak: speak, stop: stop };
})();
