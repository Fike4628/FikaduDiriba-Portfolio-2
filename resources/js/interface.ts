import { prefersReducedMotion } from './motion';

export function initTheme(): void {
    const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]');
    const root = document.documentElement;

    const sync = (): void => {
        const isLight = root.dataset.theme === 'light';
        buttons.forEach((button) => button.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme'));
    };

    buttons.forEach((button) =>
        button.addEventListener('click', () => {
            root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';

            try {
                localStorage.setItem('theme', root.dataset.theme);
            } catch {
                // The choice just lasts for this page when storage is blocked.
            }

            sync();
            document.dispatchEvent(new Event('themechange'));
        }),
    );

    sync();
}

export function initNavigation(): void {
    const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const menu = document.querySelector<HTMLElement>('#site-menu');

    if (toggle && menu) {
        const setOpen = (isOpen: boolean): void => {
            toggle.setAttribute('aria-expanded', String(isOpen));
            menu.classList.toggle('max-lg:hidden', !isOpen);
        };

        toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
        menu.addEventListener('click', (event) => {
            if ((event.target as Element).closest('a')) {
                setOpen(false);
            }
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
                setOpen(false);
                toggle.focus();
            }
        });
    }

    const links = new Map(
        [...document.querySelectorAll<HTMLAnchorElement>('#site-menu [data-section]')].map((link) => [link.dataset.section, link]),
    );
    const sections = [...document.querySelectorAll<HTMLElement>('main [data-nav-section]')];

    if (sections.length === 0) {
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                const link = links.get(entry.target.id);

                if (entry.isIntersecting) {
                    links.forEach((other) => other.removeAttribute('aria-current'));
                    link?.setAttribute('aria-current', 'true');
                }
            }
        },
        { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
}

/** Previous and next buttons for the project gallery, which scrolls natively by touch, wheel or keyboard. */
export function initGallery(): void {
    const gallery = document.querySelector<HTMLElement>('[data-gallery]');
    const controls = document.querySelector<HTMLElement>('[data-gallery-controls]');

    if (!gallery || !controls) {
        return;
    }

    const buttons = controls.querySelectorAll<HTMLButtonElement>('[data-gallery-step]');
    const update = (): void => {
        const limit = gallery.scrollWidth - gallery.clientWidth;
        controls.hidden = limit < 2;
        buttons.forEach((button) => {
            button.disabled = button.dataset.galleryStep === '1' ? gallery.scrollLeft >= limit - 2 : gallery.scrollLeft <= 2;
        });
    };

    buttons.forEach((button) =>
        button.addEventListener('click', () => {
            const card = gallery.firstElementChild as HTMLElement;
            gallery.scrollBy({ left: Number(button.dataset.galleryStep) * card.offsetWidth, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }),
    );
    gallery.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(gallery);
}

/** Endless CSS animations rest while their section is out of view, to save battery. */
export function initOffscreenPause(): void {
    const observer = new IntersectionObserver((entries) =>
        entries.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-offscreen', !isIntersecting)),
    );

    document.querySelectorAll('[data-pause-offscreen]').forEach((section) => observer.observe(section));
}

type Transition = (update: () => void) => void;

let transitionSkills: Transition = (update) => update();

/** Lets the motion layer animate filtering. Without it, filtering is instant. */
export function setSkillTransition(transition: Transition): void {
    transitionSkills = transition;
}

export function initSkillFilter(): void {
    const buttons = document.querySelectorAll<HTMLButtonElement>('[data-skill-filter]');
    const skills = document.querySelectorAll<HTMLElement>('[data-skill-category]');

    buttons.forEach((button) =>
        button.addEventListener('click', () => {
            const category = button.dataset.skillFilter;
            buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            transitionSkills(() =>
                skills.forEach((skill) => {
                    skill.hidden = category !== 'all' && skill.dataset.skillCategory !== category;
                }),
            );
        }),
    );
}
