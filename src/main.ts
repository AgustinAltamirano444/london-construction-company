import { PROJECTS, REVIEWS, CATEGORY_LABEL, src, srcset, type Category, type Project } from './content';
import { initForm } from './form';

document.documentElement.classList.add('js');
const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Header: solid after the hero, hides on scroll down ---------- */
const header = $('[data-header]')!;
const dock = $('.dock');
let lastY = window.scrollY;
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle('is-solid', y > 40);
  const menuOpen = document.body.classList.contains('menu-open');
  if (y > 700 && y > lastY + 4 && !menuOpen) header.classList.add('is-hidden');
  else if (y < lastY - 4 || y < 700) header.classList.remove('is-hidden');
  dock?.classList.toggle('is-visible', y > window.innerHeight * 0.6);
  lastY = y;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Mobile menu ---------- */
const burger = $<HTMLButtonElement>('[data-burger]')!;
const menu = $('[data-menu]')!;
const setMenu = (open: boolean) => {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.classList.toggle('menu-open', open);
  document.body.classList.toggle('is-locked', open);
  if (open) {
    menu.hidden = false;
    header.classList.remove('is-hidden');
    requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
  } else {
    menu.classList.remove('is-open');
    window.setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 400);
  }
};
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
$$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
});
window.matchMedia('(min-width: 1025px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

/* ---------- Current section in the nav ---------- */
const navLinks = $$<HTMLAnchorElement>('[data-nav]');
const sectionToNav: Record<string, string> = { about: 'about', services: 'services', work: 'work', why: 'work', process: 'process', reviews: 'reviews', contact: 'contact' };
const sections = Object.keys(sectionToNav).map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = sectionToNav[entry.target.id];
      navLinks.forEach((a) => {
        const on = a.hash === `#${target}`;
        a.classList.toggle('is-current', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
sections.forEach((s) => navObserver.observe(s));
document.getElementById('top') && new IntersectionObserver(([e]) => {
  if (e.isIntersecting) navLinks.forEach((a) => { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
}, { threshold: 0.4 }).observe(document.getElementById('top')!);

/* ---------- Scroll reveals (staggered within a parent) ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      revealObserver.unobserve(entry.target);
    });
  },
  { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
);
const groups = new Map<Element, number>();
$$('.reveal').forEach((el) => {
  const parent = el.parentElement!;
  const i = groups.get(parent) ?? 0;
  groups.set(parent, i + 1);
  el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
  revealObserver.observe(el);
});

/* ---------- Services: crossfading preview image (desktop) ---------- */
const frame = $('[data-service-frame]');
const services = $$('.service');
if (frame) {
  let current = 'warehouse-1';
  let timer = 0;
  const activate = (li: HTMLElement) => {
    services.forEach((s) => s.classList.toggle('is-active', s === li));
    const key = li.dataset.imgKey!;
    if (key === current) return;
    current = key;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      const old = $('img', frame)!;
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.sizes = '(min-width: 1025px) 40vw, 1px';
      img.srcset = srcset(key);
      img.src = src(key, 1200);
      img.className = 'is-entering';
      const swap = () => {
        frame.appendChild(img);
        requestAnimationFrame(() => requestAnimationFrame(() => { img.classList.remove('is-entering'); old.classList.add('is-leaving'); }));
        window.setTimeout(() => old.remove(), 800);
      };
      img.decode().then(swap, swap);
    }, 90);
  };
  services.forEach((li) => {
    li.addEventListener('mouseenter', () => activate(li));
    li.addEventListener('focusin', () => activate(li));
  });
  services[0]?.classList.add('is-active');
  // Warm the cache for the preview images once the section is near.
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    services.forEach((li) => { const i = new Image(); i.src = src(li.dataset.imgKey!, 800); });
    o.disconnect();
  }, { rootMargin: '400px' }).observe(frame);
}

/* ---------- Gallery filters ---------- */
const cards = $$<HTMLLIElement>('[data-project]');
const filterButtons = $$<HTMLButtonElement>('[data-filter]');
const filterStatus = $('[data-filter-status]')!;
function applyFilter(cat: 'all' | Category) {
  filterButtons.forEach((b) => {
    const on = b.dataset.filter === cat;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  let shown = 0;
  cards.forEach((card) => {
    const show = cat === 'all' || card.dataset.cats!.split(' ').includes(cat);
    card.hidden = !show;
    card.classList.remove('is-shown');
    if (show) {
      shown++;
      if (!reduceMotion) { void card.offsetWidth; card.classList.add('is-shown'); }
    }
  });
  filterStatus.textContent = `Showing ${shown} ${shown === 1 ? 'project' : 'projects'}${cat === 'all' ? '' : `: ${CATEGORY_LABEL[cat]}`}.`;
}
filterButtons.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter as 'all' | Category)));
$$<HTMLAnchorElement>('[data-filter-link]').forEach((a) =>
  a.addEventListener('click', () => applyFilter(a.dataset.filterLink as Category)),
);

/* ---------- Dialog helper: scroll lock, Escape, focus trap, focus return ---------- */
function dialog(root: HTMLElement, panel: HTMLElement, onKey?: (e: KeyboardEvent) => void) {
  let returnTo: HTMLElement | null = null;
  const focusables = () =>
    $$<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', panel).filter((el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed');
  const keydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { close(); return; }
    onKey?.(e);
    if (e.key !== 'Tab') return;
    const list = focusables();
    if (!list.length) return;
    const [first, last] = [list[0], list[list.length - 1]];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  function open() {
    returnTo = document.activeElement as HTMLElement;
    root.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-open')));
    document.addEventListener('keydown', keydown);
    panel.focus({ preventScroll: true });
  }
  function close(restoreFocus = true) {
    root.classList.remove('is-open');
    document.removeEventListener('keydown', keydown);
    document.body.classList.remove('is-locked');
    window.setTimeout(() => (root.hidden = true), reduceMotion ? 0 : 450);
    if (restoreFocus) returnTo?.focus({ preventScroll: true });
  }
  return { open, close };
}

/* ---------- Project lightbox ---------- */
const formApi = initForm();
const lb = $('[data-lightbox]')!;
const lbPanel = $('[data-lb-panel]', lb)!;
const lbImg = $<HTMLImageElement>('[data-lb-img]', lb)!;
const lbNote = $('[data-lb-note]', lb)!;
const lbCounter = $('[data-lb-counter]', lb)!;
const lbThumbs = $('[data-lb-thumbs]', lb)!;
let project: Project | null = null;
let index = 0;

const PROJECT_TYPE: Record<string, string> = {
  warehouse: 'Full house refurbishment',
  'townhouse-kitchen': 'Kitchen',
  'townhouse-stair': 'Joinery, plastering or finishes',
  courtyard: 'Garden or courtyard',
  'basement-garden': 'Garden or courtyard',
  'bathroom-columbia': 'Bathroom or wet room',
  'bathroom-dalston': 'Bathroom or wet room',
  'microcement-pink': 'Bathroom or wet room',
  'microcement-stone': 'Bathroom or wet room',
  'nts-studio': 'Commercial fit-out',
  'hatton-garden': 'Commercial fit-out',
};

function show(i: number) {
  if (!project) return;
  index = (i + project.shots.length) % project.shots.length;
  const shot = project.shots[index];
  lbImg.classList.add('is-loading');
  const next = new Image();
  next.sizes = '(min-width: 1025px) 70vw, 100vw';
  next.srcset = srcset(shot.key);
  next.src = src(shot.key, 1600);
  const apply = () => {
    lbImg.sizes = next.sizes;
    lbImg.srcset = next.srcset;
    lbImg.src = next.src;
    lbImg.alt = shot.alt;
    lbImg.classList.remove('is-loading');
  };
  next.decode().then(apply, apply);
  lbNote.hidden = !shot.note;
  lbNote.textContent = shot.note ?? '';
  lbCounter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(project.shots.length).padStart(2, '0')}`;
  $$('button', lbThumbs).forEach((b, j) => b.setAttribute('aria-current', String(j === index)));
  // Preload neighbours
  [1, -1].forEach((d) => {
    const s = project!.shots[(index + d + project!.shots.length) % project!.shots.length];
    const p = new Image(); p.sizes = next.sizes; p.srcset = srcset(s.key);
  });
}

const lightbox = dialog(lb, lbPanel, (e) => {
  if (e.key === 'ArrowRight') show(index + 1);
  if (e.key === 'ArrowLeft') show(index - 1);
});

function openProject(id: string) {
  project = PROJECTS.find((p) => p.id === id) ?? null;
  if (!project) return;
  $('[data-lb-place]', lb)!.textContent = project.place;
  $('[data-lb-title]', lb)!.textContent = project.title;
  $('[data-lb-summary]', lb)!.textContent = project.summary;
  $('[data-lb-details]', lb)!.replaceChildren(...project.details.map((d) => Object.assign(document.createElement('li'), { textContent: d })));
  $<HTMLAnchorElement>('[data-lb-source]', lb)!.href = project.source;
  lbThumbs.replaceChildren(
    ...project.shots.map((s, j) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Photo ${j + 1}: ${s.alt}`);
      const img = Object.assign(new Image(), { src: src(s.key, 480), alt: '', loading: 'lazy', decoding: 'async' });
      b.append(img);
      b.addEventListener('click', () => show(j));
      li.append(b);
      return li;
    }),
  );
  const multi = project.shots.length > 1;
  $$('[data-lb-prev], [data-lb-next]', lb).forEach((b) => (b.hidden = !multi));
  show(0);
  lightbox.open();
}

cards.forEach((card) => $('button', card)!.addEventListener('click', () => openProject(card.dataset.project!)));
$$('[data-lb-close]', lb).forEach((el) => el.addEventListener('click', () => lightbox.close()));
$('[data-lb-prev]', lb)!.addEventListener('click', () => show(index - 1));
$('[data-lb-next]', lb)!.addEventListener('click', () => show(index + 1));
$('[data-lb-enquire]', lb)!.addEventListener('click', (e) => {
  e.preventDefault();
  const p = project;
  lightbox.close(false);
  if (p) formApi.prefill(PROJECT_TYPE[p.id], `I saw your ${p.title} project (${p.place}) and I’m planning something similar: `);
});

// Swipe between photos on touch screens
let touchX = 0;
let touchY = 0;
const stage = $('.lightbox__stage', lb)!;
stage.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
stage.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
});

/* ---------- Reviews ---------- */
const track = $('[data-reviews]')!;
track.replaceChildren(
  ...REVIEWS.map((r) => {
    const article = document.createElement('article');
    article.className = 'review';
    article.innerHTML = `<p class="review__stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote></blockquote><footer><strong></strong><span></span></footer>`;
    $('blockquote', article)!.textContent = `“${r.quote}”`;
    $('strong', article)!.textContent = `${r.name} · ${r.when}`;
    $('footer span', article)!.textContent = r.project;
    return article;
  }),
);
const prev = $<HTMLButtonElement>('[data-reviews-prev]')!;
const nextBtn = $<HTMLButtonElement>('[data-reviews-next]')!;
const step = () => (track.firstElementChild as HTMLElement).offsetWidth + parseFloat(getComputedStyle(track).columnGap || '24');
const syncReviewNav = () => {
  prev.disabled = track.scrollLeft < 8;
  nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
};
prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
nextBtn.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
track.addEventListener('scroll', syncReviewNav, { passive: true });
window.addEventListener('resize', syncReviewNav);
syncReviewNav();

/* ---------- Map: loads Google only when asked ---------- */
const map = $('[data-map]')!;
$('[data-map-load]', map)!.addEventListener('click', () => {
  const iframe = document.createElement('iframe');
  iframe.title = 'Map showing London Construction Company, 3 Parkinson House, Frampton Park Road, London E9 7PH';
  iframe.loading = 'lazy';
  iframe.referrerPolicy = 'no-referrer-when-downgrade';
  iframe.src = 'https://www.google.com/maps?q=London+Construction+Company+Toms-Arbel+Ltd,+Frampton+Park+Rd,+London+E9+7PH&ll=51.5425706,-0.0509695&z=15&output=embed';
  map.replaceChildren(iframe);
});

/* ---------- Footer year ---------- */
$('[data-year]')!.textContent = String(new Date().getFullYear());
