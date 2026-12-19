import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, Flip);
// Most pages contain only some of the animated elements, so an empty selection is normal.
gsap.config({ nullTargetWarn: false });
gsap.defaults({ duration: 0.8, ease: 'power3.out' });

export { Flip, gsap, ScrollTrigger };

export const select = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] => [
    ...root.querySelectorAll<T>(selector),
];

/** On a slow connection the visitor is already reading by the time this layer loads, so content on screen is left alone. */
const isLate = performance.now() > 2000;

/** False for content that is on screen and has been there long enough for an entrance to look like a blink. */
export const canEnter = (element: Element): boolean => {
    const { top, bottom } = element.getBoundingClientRect();

    return !isLate || top > window.innerHeight || bottom < 0;
};

/**
 * Plays an entrance when its trigger scrolls into view. It rewinds once the trigger
 * is fully below the screen again, so every pass down the page shows it anew.
 */
export function playOnEnter(animation: gsap.core.Animation, trigger: Element, start: string): void {
    animation.pause(0);
    ScrollTrigger.create({ trigger, start, onEnter: () => animation.play() });
    ScrollTrigger.create({ trigger, start: 'top bottom', onLeaveBack: () => animation.pause(0) });
}

/** Runs now, or once the intro has finished (its intro:done event) if it is covering the page. */
export function afterIntro(callback: () => void): void {
    if (document.documentElement.classList.contains('fi-lock')) {
        window.addEventListener('intro:done', callback, { once: true });
    } else {
        callback();
    }
}
