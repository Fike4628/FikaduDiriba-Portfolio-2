import { afterIntro, canEnter, gsap, playOnEnter, ScrollTrigger, select } from './core';

/**
 * Fades elements up as they scroll into view; neighbours stagger automatically.
 * Markup: data-reveal on an element, or data-reveal-children on its parent.
 */
export function initReveals(): void {
    const elements = select('[data-reveal], [data-reveal-children] > *').filter(canEnter);
    const hide = (targets: Element[]): void => {
        gsap.killTweensOf(targets);
        gsap.set(targets, { opacity: 0, y: 48 });
    };

    hide(elements);
    ScrollTrigger.batch(elements, {
        start: 'top 88%',
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, stagger: 0.1, overwrite: 'auto', clearProps: 'opacity,transform' }),
    });
    ScrollTrigger.batch(elements, { start: 'top bottom', onLeaveBack: hide });
}

/** Uncovers an image from the bottom up while it settles from a slight zoom. Markup: data-media > data-media-inner. */
export function initMediaReveals(): void {
    const media = select('[data-media]').filter(canEnter);
    const imagesIn = (batch: Element[]): Element[] => batch.flatMap((element) => [...element.querySelectorAll('[data-media-inner]')]);
    const hide = (targets: Element[]): void => {
        gsap.killTweensOf([...targets, ...imagesIn(targets)]);
        gsap.set(targets, { clipPath: 'inset(100% 0% 0% 0%)' });
    };

    hide(media);
    ScrollTrigger.batch(media, {
        start: 'top 92%',
        onEnter: (batch) => {
            gsap.to(batch, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut', stagger: 0.12, clearProps: 'clipPath' });
            gsap.fromTo(imagesIn(batch), { scale: 1.3 }, { scale: 1, duration: 1.5, stagger: 0.12, clearProps: 'transform' });
        },
    });
    ScrollTrigger.batch(media, { start: 'top bottom', onLeaveBack: hide });
}

/** Drifts an element by data-parallax percent of its height while it crosses the screen. */
export function initParallax(): void {
    for (const element of select('[data-parallax]')) {
        const amount = Number(element.dataset.parallax);

        gsap.fromTo(
            element,
            { yPercent: -amount },
            { yPercent: amount, ease: 'none', scrollTrigger: { trigger: element.parentElement, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
        );
    }
}

/** Brightens a paragraph word by word as it comes into view. */
export function initWordReveals(): void {
    for (const paragraph of select('[data-words]').filter(canEnter)) {
        const words = (paragraph.textContent ?? '').trim().split(/\s+/);
        const spans = words.map((word) => Object.assign(document.createElement('span'), { textContent: word }));
        paragraph.replaceChildren(...spans.flatMap((span) => [span, ' ']));

        playOnEnter(gsap.from(spans, { opacity: 0.15, duration: 0.5, ease: 'none', stagger: { amount: 0.9 } }), paragraph, 'top 85%');
    }
}

/** Counts "15+" or "100%" up from zero. The final value is already in the HTML. */
export function initCounters(): void {
    for (const element of select('[data-counter]')) {
        const finalText = element.textContent?.trim() ?? '';
        const target = Number.parseInt(finalText, 10);

        if (Number.isNaN(target)) {
            continue;
        }

        const suffix = finalText.replace(/^\d+/, '');
        const counter = { value: 0 };

        afterIntro(() =>
            playOnEnter(
                gsap.to(counter, {
                    value: target,
                    duration: 1.6,
                    onUpdate: () => (element.textContent = Math.round(counter.value) + suffix),
                    onComplete: () => (element.textContent = finalText),
                }),
                element,
                'top 95%',
            ),
        );
    }
}
