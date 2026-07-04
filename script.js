/* ─── CUSTOM CURSOR ─── */
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursorFollower');

let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';
});

function animateFollower() {
  followerX += (mouseX - followerX) * 0.1;
  followerY += (mouseY - followerY) * 0.1;
  follower.style.left = followerX + 'px';
  follower.style.top = followerY + 'px';
  requestAnimationFrame(animateFollower);
}
animateFollower();

/* ─── NAV SCROLL ─── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

/* ─── HAMBURGER MENU ─── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});
document.querySelectorAll('.mob-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

/* ─── SMOOTH SCROLL ─── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
    }
  });
});

/* ─── SCROLL REVEAL ─── */
const revealEls = document.querySelectorAll(
  '.project-card, .skill-item, .tool-card, .edu-card, .contact-card, .stat, .contact-link-card, .about-text, .section-title, .section-label'
);
revealEls.forEach((el, i) => {
  el.classList.add('reveal');
  if (i % 3 === 1) el.classList.add('reveal-delay-1');
  if (i % 3 === 2) el.classList.add('reveal-delay-2');
});
new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }).observe
? (() => {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => obs.observe(el));
})() : null;

/* ─── SKILL BARS ANIMATION ─── */
const skillFills = document.querySelectorAll('.skill-fill');
const skillWidths = [];
skillFills.forEach(fill => { skillWidths.push(fill.style.width); fill.style.width = '0'; });
const skillSection = document.getElementById('skills');
if (skillSection) {
  new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      skillFills.forEach((fill, i) => setTimeout(() => { fill.style.width = skillWidths[i]; }, i * 120));
    }
  }, { threshold: 0.3 }).observe(skillSection);
}

/* ─── PROJECT FILTER ─── */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    projectCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !match);
    });
  });
});

/* ─── PARALLAX HERO ORBS ─── */
const orbs = document.querySelectorAll('.hero-orb');
window.addEventListener('mousemove', (e) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 2;
  const y = (e.clientY / window.innerHeight - 0.5) * 2;
  orbs.forEach((orb, i) => {
    orb.style.transform = `translate(${x * (i+1) * 15}px, ${y * (i+1) * 15}px)`;
  });
});

/* ─── ACTIVE NAV ON SCROLL ─── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navLinks.forEach(l => {
    l.style.color = l.getAttribute('href') === '#' + current ? 'var(--accent-2)' : '';
  });
});

/* ═══════════════════════════════════════════
   PROJECT LIGHTBOX / MODAL
   ═══════════════════════════════════════════ */
const modalBackdrop = document.getElementById('modalBackdrop');
const modalClose    = document.getElementById('modalClose');
const modalTitle    = document.getElementById('modalTitle');
const modalDesc     = document.getElementById('modalDesc');
const modalCat      = document.getElementById('modalCat');
const modalDur      = document.getElementById('modalDur');
const modalGallery  = document.getElementById('modalGallery');
const modalPrev     = document.getElementById('modalPrev');
const modalNext     = document.getElementById('modalNext');
const modalPageInd  = document.getElementById('modalPageIndicator');
const modalNav      = document.getElementById('modalNav');

let galleryImages = [];
let currentImgIndex = 0;

function openModal(card) {
  const title = card.dataset.title || '';
  const desc  = card.dataset.desc  || '';
  const cat   = card.dataset.cat   || '';
  const dur   = card.dataset.dur   || '';
  const pages = (card.dataset.pages || '').split(',').map(p => p.trim()).filter(Boolean);

  // Populate header info
  modalTitle.textContent = title;
  modalDesc.textContent  = desc;
  modalCat.textContent   = cat;
  modalDur.textContent   = '⏱ ' + dur;

  // Build gallery images from PDF pages
  modalGallery.innerHTML = '';
  galleryImages = [];
  pages.forEach((src, i) => {
    const img = document.createElement('img');
    img.src = src;
    img.alt = `${title} – page ${i + 1}`;
    img.className = 'gallery-img' + (i === 0 ? ' active' : '');
    modalGallery.appendChild(img);
    galleryImages.push(img);
  });

  currentImgIndex = 0;
  updateNav();

  // Hide prev/next nav if only 1 image
  modalNav.style.display = pages.length > 1 ? 'flex' : 'none';

  // Lock scroll and open
  document.body.style.overflow = 'hidden';
  modalBackdrop.classList.add('open');
  // Scroll modal to top
  document.getElementById('modal').scrollTop = 0;
}

function closeModal() {
  modalBackdrop.classList.remove('open');
  document.body.style.overflow = '';
}

function showImage(index) {
  galleryImages.forEach((img, i) => img.classList.toggle('active', i === index));
  currentImgIndex = index;
  updateNav();
}

function updateNav() {
  const total = galleryImages.length;
  modalPageInd.textContent = `${currentImgIndex + 1} / ${total}`;
  modalPrev.disabled = currentImgIndex === 0;
  modalNext.disabled = currentImgIndex === total - 1;
}

// Open modal: click anywhere on a card
projectCards.forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('.view-work-btn')) return; // handled below
    openModal(card);
  });
  card.style.cursor = 'none'; // keep cursor consistent
});

// Open modal: click "View Work" button specifically
document.querySelectorAll('.view-work-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    openModal(btn.closest('.project-card'));
  });
});

// Gallery prev / next
modalPrev.addEventListener('click', () => { if (currentImgIndex > 0) showImage(currentImgIndex - 1); });
modalNext.addEventListener('click', () => { if (currentImgIndex < galleryImages.length - 1) showImage(currentImgIndex + 1); });

// Close: X button, backdrop click, or Escape key
modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (!modalBackdrop.classList.contains('open')) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft'  && currentImgIndex > 0) showImage(currentImgIndex - 1);
  if (e.key === 'ArrowRight' && currentImgIndex < galleryImages.length - 1) showImage(currentImgIndex + 1);
});

// Touch/swipe support for mobile
let touchStartX = 0;
modalGallery.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
modalGallery.addEventListener('touchend', (e) => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) {
    if (diff > 0 && currentImgIndex < galleryImages.length - 1) showImage(currentImgIndex + 1);
    if (diff < 0 && currentImgIndex > 0) showImage(currentImgIndex - 1);
  }
}, { passive: true });

/* ─── CONSOLE EASTER EGG ─── */
console.log('%c👋 Built by Abhinandna Vaidya', 'color: #8b5cf6; font-size: 14px; font-weight: bold;');
console.log('%c✨ UI/UX & Graphic Designer', 'color: #c084fc; font-size: 12px;');
