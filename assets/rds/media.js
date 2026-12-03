/* Media figures (DESIGN.md > Media figures). Scrub: a video follows the reader's scroll through a tall track.
   Without JS, or with reduced motion, nothing here changes the video: it plays through its own controls.
   The range input is the progress bar and a keyboard control: arrow keys seek, and a scroll takes the position back. */
(function () {
  'use strict';
  var roots = document.querySelectorAll('[data-rds-scrub]');
  if (!roots.length) return;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  Array.prototype.forEach.call(roots, function (root) {
    var vid = root.querySelector('video');
    var range = root.querySelector('input[type="range"]');
    var stages = root.querySelectorAll('[data-rds-stage]');
    if (!vid || !range) return;

    var dur = 0, frame = 0, progress = 0, lastStage = -1;
    var scroll = !reduce;

    function onMeta() { dur = vid.duration || 0; }
    if (vid.readyState >= 1) onMeta(); else vid.addEventListener('loadedmetadata', onMeta);

    function seek(t) {
      if (dur && vid.readyState >= 1 && Math.abs(vid.currentTime - t) > 0.04) vid.currentTime = t;
    }

    // stage cut points are seconds in the video (data-at, read from frames); without them the stages split evenly
    var at = Array.prototype.map.call(stages, function (li, n) {
      var a = parseFloat(li.getAttribute('data-at'));
      return isNaN(a) ? n / stages.length : a;
    });

    function setStage(p) {
      if (!stages.length) return;
      var t = p * (dur || 1), i = 0;
      while (i + 1 < at.length && t >= at[i + 1]) i++;
      if (dur === 0) i = Math.min(stages.length - 1, Math.floor(p * stages.length));
      if (i === lastStage) return;
      lastStage = i;
      Array.prototype.forEach.call(stages, function (li, n) { li.classList.toggle('is-on', n <= i); });
    }

    function show(p) {
      progress = p;
      range.value = String(Math.round(p * 1000));
      setStage(p);
      seek(p * dur);
    }

    function measure() {
      frame = 0;
      var r = root.getBoundingClientRect();
      var span = root.offsetHeight - window.innerHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      show(p);
    }

    function queue() {
      if (!scroll || frame) return;
      frame = window.requestAnimationFrame(measure);
    }

    // the scrub is on: hide the native controls, show the progress bar, pause and preload the file
    root.classList.add('is-live');
    range.hidden = false;
    vid.removeAttribute('controls');
    vid.pause();
    vid.preload = 'auto';

    range.addEventListener('input', function () {
      var p = Number(range.value) / 1000;
      progress = p;
      setStage(p);
      seek(p * dur);
    });

    if (scroll) {
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
      measure();
    } else {
      // reduced motion: the bar still scrubs by hand, but the page does not move it
      Array.prototype.forEach.call(stages, function (li) { li.classList.add('is-on'); });
    }
  });
})();
