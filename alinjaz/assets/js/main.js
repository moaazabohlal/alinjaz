document.addEventListener('DOMContentLoaded', () => {
	const yearEl = document.getElementById('year');
	if (yearEl) yearEl.textContent = new Date().getFullYear();

	// Page fade-in on load
	document.body.classList.add('page-transition');
	requestAnimationFrame(() => {
		requestAnimationFrame(() => document.body.classList.add('is-loaded'));
	});

	// Smooth scroll for in-page anchors (fallback control)
	const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	document.querySelectorAll('a[href^="#"]').forEach(anchor => {
		anchor.addEventListener('click', (e) => {
			const href = anchor.getAttribute('href');
			if (!href || href === '#') return;
			const target = document.getElementById(href.slice(1));
			if (!target) return;
			e.preventDefault();
			const behavior = prefersReduced ? 'auto' : 'smooth';
			target.scrollIntoView({ behavior, block: 'start' });
		});
	});

	// Inter-page fade transition on navigation
	const enableFadeNavigation = () => {
		const isSameOrigin = (url) => {
			try { const u = new URL(url, window.location.href); return u.origin === window.location.origin; } catch { return false; }
		};
		document.body.addEventListener('click', (e) => {
			const link = e.target.closest('a[href]');
			if (!link) return;
			const href = link.getAttribute('href');
			if (!href) return;

			// Ignore lightbox and hash-only links (handled above)
			if (link.hasAttribute('data-lightbox')) return;
			if (href.startsWith('#')) return;

			// External links or new tabs should not be intercepted
			const targetAttr = link.getAttribute('target');
			const relAttr = link.getAttribute('rel') || '';
			if (!isSameOrigin(href) || targetAttr === '_blank' || relAttr.includes('noopener')) return;

			e.preventDefault();
			if (prefersReduced) { window.location.href = href; return; }
			document.body.classList.add('is-exiting');
			setTimeout(() => { window.location.href = href; }, 220);
		});
	};
	enableFadeNavigation();

	// Section reveal on scroll
	const revealEls = Array.from(document.querySelectorAll('.reveal'));
	if (revealEls.length && !prefersReduced) {
		const io = new IntersectionObserver((entries, observer) => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
		revealEls.forEach(el => io.observe(el));
	}

	// Enhanced staff cards animation with staggered effect
	const staffCards = Array.from(document.querySelectorAll('.staff-card.reveal'));
	if (staffCards.length && !prefersReduced) {
		const staffIO = new IntersectionObserver((entries, observer) => {
			entries.forEach(entry => {
				if (entry.isIntersecting) {
					const card = entry.target;
					const index = staffCards.indexOf(card);
					const delay = index * 100; // 100ms delay between each card
					
					setTimeout(() => {
						card.classList.add('is-visible');
					}, delay);
					
					observer.unobserve(card);
				}
			});
		}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
		
		staffCards.forEach(card => staffIO.observe(card));
	}

	// Simple lightbox for images
	const galleryLinks = document.querySelectorAll('[data-lightbox]');
	if (galleryLinks.length) {
		const overlay = document.createElement('div');
		overlay.setAttribute('role', 'dialog');
		overlay.setAttribute('aria-modal', 'true');
		overlay.className = 'lightbox-overlay';
		overlay.innerHTML = `
			<button class="lightbox-close" aria-label="إغلاق">×</button>
			<img class="lightbox-img" alt="صورة مكبرة" />
		`;
		document.body.appendChild(overlay);

		const imgEl = overlay.querySelector('.lightbox-img');
		const closeBtn = overlay.querySelector('.lightbox-close');

		const close = () => {
			overlay.style.opacity = '0';
			setTimeout(() => overlay.style.display = 'none', 150);
			document.body.style.overflow = '';
		};

		galleryLinks.forEach(link => {
			link.addEventListener('click', (e) => {
				e.preventDefault();
				const src = link.getAttribute('href') || link.dataset.src;
				if (!src) return;
				imgEl.src = src;
				overlay.style.display = 'grid';
				requestAnimationFrame(() => overlay.style.opacity = '1');
				document.body.style.overflow = 'hidden';
			});
		});

		overlay.addEventListener('click', (e) => {
			if (e.target === overlay) close();
		});
		closeBtn.addEventListener('click', close);
		window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
	}
});

/* Lightbox styles injected here for portability */
const style = document.createElement('style');
style.textContent = `
.lightbox-overlay{position:fixed;inset:0;display:none;place-items:center;background:rgba(0,0,0,.6);backdrop-filter:blur(2px);z-index:9999;opacity:0;transition:opacity .15s ease}
.lightbox-img{max-width:min(92vw,1200px);max-height:86vh;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.lightbox-close{position:absolute;inset-inline-end:16px;inset-block-start:16px;background:#fff;border:1px solid #e5e7eb;border-radius:10px;width:38px;height:38px;font-size:22px;line-height:1;cursor:pointer}
.lightbox-close:hover{background:#f9fafb}
`;

document.head.appendChild(style); 