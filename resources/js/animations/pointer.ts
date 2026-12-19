import { gsap, select } from './core';

/**
 * Lights a card where the pointer is. CSS draws the light from --x and --y.
 * Skill cards share one light, so it spills over to the cards next to it.
 */
function initSpotlights(): void {
    document.addEventListener(
        'pointermove',
        (event) => {
            const target = event.target as Element;
            const skills = target.closest('[data-skills]');
            const card = target.closest<HTMLElement>('.spotlight');
            const cards = skills ? select('.spotlight', skills) : card ? [card] : [];
            const boxes = cards.map((element) => element.getBoundingClientRect());

            cards.forEach((element, index) => {
                element.style.setProperty('--x', `${event.clientX - boxes[index].left}px`);
                element.style.setProperty('--y', `${event.clientY - boxes[index].top}px`);
            });
        },
        { passive: true },
    );
}

/**
 * Leans a card towards the pointer by up to data-tilt degrees. The 3D transform
 * exists only while the card is hovered, because each one costs a GPU layer.
 */
function initTilt(): void {
    for (const element of select('[data-tilt]')) {
        const degrees = Number(element.dataset.tilt);
        let box: DOMRect | undefined;

        element.addEventListener('pointerenter', () => (box = element.getBoundingClientRect()));
        element.addEventListener('pointermove', (event) => {
            if (box) {
                gsap.to(element, {
                    transformPerspective: 800,
                    rotationX: (0.5 - (event.clientY - box.top) / box.height) * degrees * 2,
                    rotationY: ((event.clientX - box.left) / box.width - 0.5) * degrees * 2,
                    duration: 0.5,
                    ease: 'power2.out',
                    overwrite: 'auto',
                });
            }
        });
        element.addEventListener('pointerleave', () => {
            box = undefined;
            gsap.to(element, { rotationX: 0, rotationY: 0, duration: 0.5, overwrite: 'auto', clearProps: 'transform' });
        });
    }
}

/** Pointer effects are for a real mouse only: touch devices never run any of this. */
export function initPointerEffects(): void {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        initSpotlights();
        initTilt();
    }
}
