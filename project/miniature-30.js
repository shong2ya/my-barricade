(() => {
  const stage = document.querySelector('.mountain');
  if (!stage) return;
  const movie = stage.querySelector('video');
  const cover = stage.querySelector('img');
  const surface = stage.querySelector('.spill');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!movie.canPlayType('video/mp4')) return;

  let raf = 0, endScale = 1, auto = true, playing = false;
  function fit() {
    const viewport = document.documentElement.clientWidth;
    const width = stage.getBoundingClientRect().width;
    // The opening sculpture occupies 10.24 units of a 30-unit camera gate.
    const gate = width * (30 / 10.24);
    surface.style.width = (viewport - 2) + 'px';
    movie.style.width = gate + 'px';
    const wide = ease((viewport - 640) / 650);
    endScale = Math.min(1, viewport * (1.36 - .15 * wide) / gate);
  }
  function ease(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }
  function draw() {
    if (!playing) return;
    const t = Math.min(movie.currentTime, movie.duration - movie.currentTime);
    if (Number.isFinite(t)) {
      const alpha = ease(t / .19);
      const pullback = Math.max(0, 1 - Math.max(0, t - .09) / 1.44);
      const zoom = endScale + (1 - endScale) * pullback ** 2.55;
      movie.style.transform = 'translate(-50%, -50%) scale(' + zoom + ')';
      movie.style.opacity = alpha;
      cover.style.opacity = 1 - alpha;
    }
    raf = requestAnimationFrame(draw);
  }
  function reset() {
    playing = false;
    cancelAnimationFrame(raf);
    movie.pause();
    stage.dataset.motion = 'still';
    cover.style.opacity = 1;
    movie.style.opacity = 0;
  }
  function prepare() {
    if (movie.hasAttribute('src')) return;
    movie.muted = true;
    movie.preload = 'auto';
    movie.src = matchMedia('(max-width: 760px)').matches ? 'scatter-30-sm.mp4' : 'scatter-30.mp4';
  }
  function play() {
    if (playing || document.hidden || stage.disabled) return;
    auto = false;
    prepare();
    fit();
    playing = true;
    if (movie.currentTime) movie.currentTime = 0;
    movie.play().catch(reset);
  }
  movie.addEventListener('playing', () => {
    if (!playing) return;
    stage.dataset.motion = 'pour';
    cancelAnimationFrame(raf);
    draw();
  });
  movie.addEventListener('ended', reset);
  movie.addEventListener('error', () => {
    reset();
    stage.disabled = true;
  });
  stage.disabled = false;
  stage.addEventListener('click', play);
  addEventListener('resize', () => { if (playing) fit(); }, {passive: true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  reduced.addEventListener('change', () => { if (reduced.matches) reset(); });
  if (!('IntersectionObserver' in window) || navigator.connection?.saveData) return;
  const warm = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || reduced.matches) return;
    warm.disconnect();
    prepare();
  }, {rootMargin:'540px 0px'});
  warm.observe(stage);
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && playing) reset();
    if (auto && !reduced.matches && entry.intersectionRatio >= .58) play();
  }, {threshold:[0, .58]}).observe(stage);
})();
