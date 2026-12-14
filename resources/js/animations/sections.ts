import { setSkillTransition } from '../interface';
import { canEnter, Flip, gsap, playOnEnter, ScrollTrigger, select } from './core';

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

/** Skills: cards arrive in a wave, then glide to their new places when a filter is chosen. */
export function initSkills(): void {
    const grid = document.querySelector<HTMLElement>('[data-skills]');

    if (!grid) {
        return;
    }

    const cards = select('li', grid);

    if (canEnter(grid)) {
        const entrance = gsap
            .timeline()
            .from(cards, { opacity: 0, y: 48, scale: 0.9, stagger: 0.06, clearProps: 'opacity,transform' })
            .from(
                select('.skill-icon', grid),
                { scale: 0, rotation: -40, ease: 'back.out(2)', stagger: 0.06, clearProps: 'transform' },
                0.2,
            )
            .from(
                select('.skill-ladder', grid),
                { scaleY: 0, transformOrigin: 'bottom', duration: 1.2, stagger: 0.06, clearProps: 'transform,transformOrigin' },
                0.3,
            );

        playOnEnter(entrance, grid, 'top 85%');
    }

    setSkillTransition((update) => {
        // Finish any entrance or earlier filter first, so positions are measured at rest.
        Flip.killFlipsOf(cards);
        gsap.killTweensOf([grid, ...cards]);
        gsap.set([grid, ...cards], { clearProps: 'all' });

        const height = grid.offsetHeight;
        const state = Flip.getState(cards);
        update();
        const newHeight = grid.offsetHeight;
        Flip.from(state, {
            duration: 0.55,
            ease: 'power3.inOut',
            absolute: true,
            onEnter: (elements) => gsap.fromTo(elements, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.45 }),
            onLeave: (elements) => gsap.to(elements, { opacity: 0, scale: 0.8, duration: 0.3 }),
            onComplete: () => {
                gsap.set([grid, ...cards], { clearProps: 'all' });
                ScrollTrigger.refresh();
            },
        });
        // Cards leave the layout while they move, so the grid's own height is animated to keep the page steady.
        gsap.fromTo(grid, { height }, { height: newHeight, duration: 0.55, ease: 'power3.inOut' });
    });
}

/** Projects: cards rise into the gallery one after another. Their images are handled by data-media. */
export function initProjects(): void {
    for (const gallery of select('[data-gallery]').filter(canEnter)) {
        playOnEnter(
            gsap.from(gallery.children, { opacity: 0, y: 70, scale: 0.94, stagger: 0.12, duration: 1, clearProps: 'opacity,transform' }),
            gallery,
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

/** Footer: rows, links and icons arrive together the moment its top edge shows, since it may never scroll higher. */
export function initFooter(): void {
    const footer = document.querySelector<HTMLElement>('[data-footer]');

    if (!footer || !canEnter(footer)) {
        return;
    }

    const entrance = gsap
        .timeline()
        .from(footer.children, { opacity: 0, y: 24, stagger: 0.1 })
        .from(select('nav a', footer), { opacity: 0, y: 12, stagger: 0.04, duration: 0.5 }, 0.15)
        .from(select('.social-link', footer), { scale: 0, stagger: 0.05, duration: 0.6, ease: 'back.out(2)', clearProps: 'transform' }, 0.25);

    playOnEnter(entrance, footer, 'top 98%');
}
