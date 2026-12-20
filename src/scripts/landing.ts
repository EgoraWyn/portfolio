// Landing: tile rail with ←/→ pagination, hover/focus swaps the right-hand field,
// and the field title is vertically aligned to the middle line of the tiles.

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
  const tag2 = document.getElementById('tag2') as HTMLAnchorElement;
  const cover = document.getElementById('cover') as HTMLAnchorElement;
  const desktop = matchMedia('(min-width: 961px)');
  const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  const step = () => tiles[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 16);
  // Tiles that fit in the track, measured, so CSS can size tiles any way it likes.
  const perView = () => Math.max(1, Math.round((track.clientWidth + 1) / step()));

  const update = () => {
    const per = perView();
    const first = Math.round(track.scrollLeft / step());
    const last = Math.min(tiles.length, first + per);
    count.textContent = `${first + 1}–${last} of ${tiles.length}`;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    rail.classList.toggle('static', tiles.length <= per);
  };

  const alignTitle = () => {
    if (!desktop.matches) return;
    const sq = tiles[0]?.querySelector('.sq');
    if (!sq) return;
    const r = sq.getBoundingClientRect(), f = field.getBoundingClientRect();
    const mid = r.top + r.height / 2 - f.top;
    field.style.setProperty('--ttlY', mid + 'px');
    const t = field.querySelector<HTMLElement>('.scene.on .ttl');
    field.style.setProperty('--lnkY', mid + (t ? t.offsetHeight / 2 : 32) + 14 + 'px');
  };

  const activate = (i: number) => {
    const d = tiles[i].dataset;
    tiles.forEach((t, k) => t.classList.toggle('on', k === i));
    scenes.forEach((s, k) => s.classList.toggle('on', k === i));
    field.style.setProperty('--c', d.color!);
    tag.textContent = d.tag!;
    tag2.textContent = d.linkLabel!;
    tag2.href = d.linkUrl!;
    cover.setAttribute('href', tiles[i].getAttribute('href')!);
    cover.setAttribute('aria-label', `Open project: ${d.title}`);
    requestAnimationFrame(alignTitle);
  };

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
    if (e.key === 'ArrowRight') next.click();
    if (e.key === 'ArrowLeft') prev.click();
  });
  addEventListener('resize', () => { update(); alignTitle(); });
  document.fonts.ready.then(alignTitle);
  update();
  alignTitle();
}
