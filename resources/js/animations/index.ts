import { initJourney, initTimeline } from './journey';
import { initPointerEffects } from './pointer';
import { initCounters, initMediaReveals, initParallax, initReveals, initWordReveals } from './scroll';
import { initAbout, initFooter, initProjects, initResume, initSkills } from './sections';

/**
 * Entry point of the motion layer. It is loaded on demand, after the page works,
 * and never for visitors who prefer reduced motion. Everything it animates is
 * already visible in the HTML, so if it fails to load the site is simply still.
 */
export function initAnimations(): void {
    initWordReveals();
    initReveals();
    initMediaReveals();
    initParallax();
    initCounters();
    initAbout();
    initSkills();
    initProjects();
    initJourney();
    initTimeline();
    initResume();
    initFooter();
    initPointerEffects();
}
