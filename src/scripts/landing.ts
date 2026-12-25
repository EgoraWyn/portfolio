// Landing (components/Launcher.astro): tile rail with ←/→ paging; hovering or focusing a tile
// makes it the active project: the viewer scene (#field .scene), the title-bar tag (#tag),
// the project panel ([data-info="i"]), the cover link and the --pc colour all follow.
// .fprev/.fnext beside the media and the arrow keys step through projects.

const rail = document.getElementById('rail');
const field = document.getElementById('field');

if (rail && field) {
  const track = rail.querySelector<HTMLElement>('.track')!;
  const tiles = [...track.querySelectorAll<HTMLAnchorElement>('.tile')];
  const scenes = [...field.querySelectorAll<HTMLElement>('.scene')];
  const count = rail.querySelector<HTMLElement>('.count')!;
  const prev = rail.querySelector<HTMLButtonElement>('.prev')!;
  const next = rail.querySelector<HTMLButtonElement>('.next')!;
  const tag = document.getElementById('tag')!;
  const infos = [...document.querySelectorAll<HTMLElement>('[data-info]')];
  const fprev = field.querySelector<HTMLButtonElement>('.fprev');
  const fnext = field.querySelector<HTMLButtonElement>('.fnext');
  let current = Math.max(0, tiles.findIndex((t) => t.classList.contains('on')));
  const cover = document.getElementById('cover') as HTMLAnchorElement;
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  const step = () => tiles[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 16);
  // Tiles that fit in the track, measured, so CSS can size tiles any way it likes.
  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 16;
  // Only whole tiles count: a cut-off last tile must keep the paging arrows.
  const perView = () => Math.max(1, Math.floor((track.clientWidth + gap() + 1) / step()));

  const update = () => {
    const per = perView();
    const first = Math.round(track.scrollLeft / step());
    const last = Math.min(tiles.length, first + per);
    count.textContent = `${first + 1}–${last} of ${tiles.length}`;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    rail.classList.toggle('static', tiles.length <= per);
  };

  // Only the active project's video downloads and plays.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const playScene = (i: number) =>
    scenes.forEach((s, k) => {
      const v = s.querySelector('video');
      if (!v) return;
      if (k === i && !still) v.play().catch(() => {});
      else v.pause();
    });

  const activate = (i: number) => {
    const d = tiles[i].dataset;
    tiles.forEach((t, k) => t.classList.toggle('on', k === i));
    scenes.forEach((s, k) => s.classList.toggle('on', k === i));
    if (i !== current) playScene(i);
    field.style.setProperty('--c', d.color!);
    // Project colour for surrounding chrome (the launcher tints its viewer title bar with it).
    (document.getElementById('y2') ?? document.documentElement).style.setProperty('--pc', d.color!);
    current = i;
    tag.textContent = d.tag!;
    infos.forEach((el) => (el.hidden = el.dataset.info !== String(i)));
    cover.setAttribute('href', tiles[i].getAttribute('href')!);
    cover.setAttribute('aria-label', `Open project: ${d.title}`);
  };

  // Bring a tile into the rail's view without scrolling the page.
  const reveal = (i: number) => {
    const t = tiles[i].getBoundingClientRect(), r = track.getBoundingClientRect();
    if (t.left < r.left) track.scrollBy({ left: t.left - r.left - 12, behavior: smooth });
    else if (t.right > r.right) track.scrollBy({ left: t.right - r.right + 12, behavior: smooth });
  };
  const go = (d: number) => {
    const i = (current + d + tiles.length) % tiles.length;
    activate(i);
    reveal(i);
  };
  // Swipe the media sideways to change project (phones have no tile rail).
  let touchX = 0, touchY = 0;
  field.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
  field.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  fprev?.addEventListener('click', () => go(-1));
  fnext?.addEventListener('click', () => go(1));

  prev.addEventListener('click', () => track.scrollBy({ left: -step() * perView(), behavior: smooth }));
  next.addEventListener('click', () => track.scrollBy({ left: step() * perView(), behavior: smooth }));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && track.scrollWidth > track.clientWidth) {
        const max = track.scrollWidth - track.clientWidth;
        if ((e.deltaY > 0 && track.scrollLeft < max) || (e.deltaY < 0 && track.scrollLeft > 0)) {
          e.preventDefault();
          track.scrollLeft += e.deltaY;
        }
      }
    },
    { passive: false },
  );
  tiles.forEach((t, i) => {
    t.addEventListener('mouseenter', () => activate(i));
    t.addEventListener('focus', () => activate(i));
  });
  addEventListener('keydown', (e) => {
    const el = e.target as HTMLElement;
    if (el.closest('input, textarea, select, [contenteditable]')) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    // With arrows beside the media, the keyboard steps through projects; otherwise it pages the rail.
    if (e.key === 'ArrowRight') fnext ? go(1) : next.click();
    if (e.key === 'ArrowLeft') fprev ? go(-1) : prev.click();
  });
  addEventListener('resize', update);
  playScene(current);
  update();
}
