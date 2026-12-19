import { canEnter, gsap, playOnEnter, select } from './core';

/** About: the photo's brackets slide into place and the check marks pop in turn. */
export function initAbout(): void {
    for (const frame of select('[data-frame]').filter(canEnter)) {
        playOnEnter(gsap.from(frame, { opacity: 0, x: 24, y: 24, duration: 1.2 }), frame, 'top 80%');
    }

    for (const list of select('[data-highlights]').filter(canEnter)) {
        playOnEnter(
            gsap.timeline().from(select('li > span', list), { scale: 0, stagger: 0.12, ease: 'back.out(2.5)', clearProps: 'transform' }, 0.2),
            list,
            'top 85%',
        );
    }
}

/** Resume: the sheets fan out, then the page fills in line by line. */
export function initResume(): void {
    const preview = document.querySelector<HTMLElement>('[data-resume]');

    if (!preview || !canEnter(preview)) {
        return;
    }

    const entrance = gsap
        .timeline()
        .from(preview, { opacity: 0, y: 60, duration: 1 })
        .from(select('.resume-sheet:not(.resume-front)', preview), { rotation: 0, x: 0, duration: 0.9, ease: 'back.out(1.6)', clearProps: 'transform' }, 0.3)
        .from(select('.resume-rule', preview), { scaleX: 0, transformOrigin: 'left', stagger: 0.18, duration: 0.6 }, 0.4)
        .from(select('[data-resume-row]', preview), { opacity: 0, x: -16, stagger: 0.07, duration: 0.5 }, 0.4);

    playOnEnter(entrance, preview, 'top 75%');
}
