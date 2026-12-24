/* quiz.js — اختبار حركة القطع: خمسة أسئلة، كل سؤال رقعة وأربع إجابات */
(function () {
  'use strict';
  var boxes = document.querySelectorAll('.qz');
  var total = boxes.length, done = 0, score = 0;
  var out = document.getElementById('qzScore');
  function label() {
    if (done < total) out.textContent = 'جاوبت ' + done + ' من ' + total + '.';
    else out.textContent = 'نتيجتك: ' + score + ' من ' + total + (score === total ? ' — كل الإجابات صح.' : ' — تقدر تعيد الاختبار في أي وقت.');
  }
  label();
  Array.prototype.forEach.call(boxes, function (box) {
    var correct = box.getAttribute('data-correct');
    var msg = box.querySelector('.qz-msg');
    var btns = box.querySelectorAll('.qz-opt');
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        if (box.getAttribute('data-done')) return;
        box.setAttribute('data-done', '1');
        var ok = b.getAttribute('data-v') === correct;
        b.classList.add(ok ? 'qz-ok' : 'qz-bad');
        if (!ok) {
          for (var i = 0; i < btns.length; i++) {
            if (btns[i].getAttribute('data-v') === correct) btns[i].classList.add('qz-ok');
          }
        }
        if (ok) score++;
        done++;
        msg.textContent = (ok ? 'صح. ' : 'الإجابة الصح ' + correct + '. ') + box.getAttribute('data-why');
        label();
      });
    });
  });
  var again = document.getElementById('qzAgain');
  if (again) again.addEventListener('click', function () {
    Array.prototype.forEach.call(boxes, function (box) {
      box.removeAttribute('data-done');
      box.querySelector('.qz-msg').textContent = '';
      Array.prototype.forEach.call(box.querySelectorAll('.qz-opt'), function (b) { b.classList.remove('qz-ok', 'qz-bad'); });
    });
    done = 0; score = 0; label();
  });
})();
