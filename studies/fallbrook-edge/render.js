/* Study 02 render section: the build video plays (muted, looping) only while it is on screen, and never under reduced motion. */
(function () {
  var vids = document.querySelectorAll('[data-fb-autoplay]');
  if (!vids.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: 0.4 });
  Array.prototype.forEach.call(vids, function (v) { io.observe(v); });
})();
