import { gsap, ScrollTrigger } from './core';

/** How far along the path, from 0 to 1, the point nearest to (x, y) lies. */
function progressAt(path: SVGPathElement, length: number, x: number, y: number): number {
    const samples = 240;
    let best = { progress: 0, distance: Infinity };

    for (let index = 0; index <= samples; index++) {
        const progress = index / samples;
        const point = path.getPointAtLength(progress * length);
        const distance = Math.hypot(point.x - x, point.y - y);

        if (distance < best.distance) {
            best = { progress, distance };
        }
    }

    return best.progress;
}

/**
 * Draws the aqua curve as the visitor scrolls and lights each milestone as the
 * line reaches it. Progress never runs backwards while the section is in view, so
 * text that has appeared stays; it starts over once the section is below the screen.
 */
export function initJourney(): void {
    const journey = document.querySelector<HTMLElement>('[data-journey]');

    if (!journey) {
        return;
    }

    const items = [...journey.querySelectorAll<HTMLElement>('.journey-item')];
    journey.classList.add('is-armed');

    gsap.matchMedia().add(
        { isWide: '(min-width: 64rem)', isNarrow: '(max-width: 63.99rem)' },
        (context) => {
            if (context.conditions?.isWide) {
                const path = journey.querySelector<SVGPathElement>('.journey-curve .journey-line')!;
                const { width, height } = path.ownerSVGElement!.viewBox.baseVal;
                const length = path.getTotalLength();
                const milestones = items.map((item) => {
                    const x = (Number.parseFloat(item.style.getPropertyValue('--x')) / 100) * width;
                    const y = (Number.parseFloat(item.style.getPropertyValue('--y')) / 100) * height;

                    return progressAt(path, length, x, y);
                });
                const state = { drawn: 0 };
                let furthest = 0;

                gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

                const render = (): void => {
                    path.style.strokeDashoffset = String(length * (1 - state.drawn));
                    milestones.forEach((at, index) => {
                        if (state.drawn >= at - 0.005) {
                            items[index].classList.add('is-lit');
                        }
                    });
                };

                ScrollTrigger.create({
                    trigger: journey,
                    start: 'top 70%',
                    end: 'bottom 90%',
                    onUpdate: ({ progress }) => {
                        if (progress > furthest) {
                            furthest = progress;
                            gsap.to(state, { drawn: furthest, duration: 0.9, ease: 'power2.out', overwrite: true, onUpdate: render });
                        }
                    },
                    onEnter: render,
                });
                ScrollTrigger.create({
                    trigger: journey,
                    start: 'top bottom',
                    onLeaveBack: () => {
                        gsap.killTweensOf(state);
                        state.drawn = furthest = 0;
                        items.forEach((item) => item.classList.remove('is-lit'));
                        render();
                    },
                });

                return;
            }

            for (const item of items) {
                const line = item.querySelector('.journey-wind .journey-line');

                ScrollTrigger.create({ trigger: item, start: 'top 75%', onEnter: () => item.classList.add('is-lit') });
                ScrollTrigger.create({ trigger: item, start: 'top bottom', onLeaveBack: () => item.classList.remove('is-lit') });

                if (line) {
                    // The line stretches with its text, so it is uncovered by clipping instead of dash drawing.
                    gsap.fromTo(
                        line.parentElement!.querySelectorAll('.journey-line'),
                        { clipPath: 'inset(-5% -50% 105% -50%)' },
                        {
                            clipPath: 'inset(-5% -50% -5% -50%)',
                            ease: 'none',
                            scrollTrigger: { trigger: item, start: 'top 72%', end: 'bottom 70%', scrub: 0.5 },
                        },
                    );
                }
            }
        },
    );
}

/** Draws the straight timeline used on the About page. */
export function initTimeline(): void {
    const timeline = document.querySelector<HTMLElement>('[data-timeline]');

    if (timeline) {
        gsap.fromTo(
            timeline.querySelector('.timeline-line'),
            { scaleY: 0 },
            { scaleY: 1, ease: 'none', scrollTrigger: { trigger: timeline, start: 'top 80%', end: 'bottom 75%', scrub: 0.5 } },
        );
    }
}
