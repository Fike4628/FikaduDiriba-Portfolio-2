import { profile } from './Fiqadu_profile';
import { prefersReducedMotion } from './motion';

const SEEN_KEY = 'intro-seen';

function greeting(): string {
    const hour = new Date().getHours();

    if (hour < 5 || hour >= 18) {
        return 'Good evening';
    }

    return hour < 12 ? 'Good morning' : 'Good afternoon';
}

/**
 * The inline script in the layout decides whether the intro shows, before first
 * paint. Its buttons are real links to "?intro=0", so they work even if this
 * module never loads; here they are upgraded to an in-page transition.
 */
export function initIntro(): void {
    const intro = document.querySelector<HTMLElement>('#intro');
    const site = document.querySelector<HTMLElement>('#site');

    if (!intro || !site || !document.documentElement.classList.contains('show-intro')) {
        return;
    }

    const welcome = intro.querySelector('[data-intro-welcome]');

    if (welcome) {
        welcome.textContent = `${greeting()}, and welcome! I'm ${profile.fullName}`;
    }

    site.inert = true;
    intro.querySelector<HTMLElement>('[data-intro-enter]')?.focus({ preventScroll: true });

    const leave = (): void => {
        document.removeEventListener('keydown', onKeydown);

        try {
            localStorage.setItem(SEEN_KEY, '1');
        } catch {
            // Storage can be blocked; the intro then simply shows again next time.
        }

        history.replaceState(null, '', location.pathname);
        site.inert = false;
        intro.classList.add('is-leaving');

        window.setTimeout(
            () => {
                document.documentElement.classList.remove('show-intro');
                intro.remove();
                document.dispatchEvent(new Event('introend'));
                document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true });
            },
            prefersReducedMotion() ? 0 : 450,
        );
    };

    const onKeydown = (event: KeyboardEvent): void => {
        if (event.key === 'Escape') {
            leave();
        }
    };

    document.addEventListener('keydown', onKeydown);
    intro.querySelectorAll('[data-intro-enter], [data-intro-skip]').forEach((link) =>
        link.addEventListener('click', (event) => {
            event.preventDefault();
            leave();
        }),
    );
}
