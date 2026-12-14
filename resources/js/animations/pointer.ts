import { gsap, select } from './core';

/** Lights a card where the pointer is. CSS draws the light from --x and --y. */
function initSpotlights(): void {
    document.addEventListener(
        'pointermove',
        (event) => {
            const card = (event.target as Element).closest<HTMLElement>('.spotlight');

            if (card) {
                const { left, top } = card.getBoundingClientRect();
                card.style.setProperty('--x', `${event.clientX - left}px`);
                card.style.setProperty('--y', `${event.clientY - top}px`);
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

/** Shifts layers by up to data-depth pixels against the pointer, giving the hero depth. */
function initDepth(): void {
    const hero = document.querySelector<HTMLElement>('#home');

    if (!hero) {
        return;
    }

    const layers = select('[data-depth]', hero).map((layer) => ({
        amount: Number(layer.dataset.depth),
        moveX: gsap.quickTo(layer, 'x', { duration: 1, ease: 'power3.out' }),
        moveY: gsap.quickTo(layer, 'y', { duration: 1, ease: 'power3.out' }),
    }));

    hero.addEventListener('pointermove', (event) => {
        for (const { amount, moveX, moveY } of layers) {
            moveX((0.5 - event.clientX / window.innerWidth) * amount * 2);
            moveY((0.5 - event.clientY / window.innerHeight) * amount * 2);
        }
    });
    hero.addEventListener('pointerleave', () => layers.forEach(({ moveX, moveY }) => [moveX(0), moveY(0)]));
}

/** Pointer effects are for a real mouse only: touch devices never run any of this. */
export function initPointerEffects(): void {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        initSpotlights();
        initTilt();
        initDepth();
    }
}
