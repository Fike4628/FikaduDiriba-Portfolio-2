import { gsap, select } from './core';

/**
 * Lights a card where the pointer is. CSS draws the light from --x and --y.
 */
function initSpotlights(): void {
    document.addEventListener(
        'pointermove',
        (event) => {
            const card = (event.target as Element).closest<HTMLElement>('.spotlight');

            if (card) {
                const box = card.getBoundingClientRect();
                card.style.setProperty('--x', `${event.clientX - box.left}px`);
                card.style.setProperty('--y', `${event.clientY - box.top}px`);
            }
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
