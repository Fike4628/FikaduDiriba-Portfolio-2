import { scenarios, type Step, type Tier, type Tone } from './architecture-scenarios';
import { prefersReducedMotion } from './motion';

const STEP_DURATION = 4200;
const PACKET_DURATION = 900;
const TIERS: Tier[] = ['frontend', 'api', 'backend', 'database'];
const API = TIERS.indexOf('api');

/**
 * Plays the scripted request walkthrough. Everything here is simulated in the
 * browser; no request is ever sent.
 */
export function initArchitecture(): void {
    const root = document.querySelector<HTMLElement>('[data-architecture]');

    if (!root) {
        return;
    }

    const get = <T extends HTMLElement = HTMLElement>(name: string): T => root.querySelector<T>(`[data-arch="${name}"]`)!;
    const tabs = root.querySelectorAll<HTMLButtonElement>('[data-scenario]');
    const nodes = [...root.querySelectorAll<HTMLElement>('[data-tier]')];
    const wires = [...root.querySelectorAll<HTMLElement>('[data-wire]')];
    const directions = root.querySelectorAll<HTMLElement>('[data-direction]');
    const detail = get('detail');
    const playButton = get<HTMLButtonElement>('play');
    const nextButton = get<HTMLButtonElement>('next');
    const backButton = get<HTMLButtonElement>('back');
    const form = get('form');

    let scenario = scenarios.login;
    let index = 0;
    let timer = 0;
    let isPlaying = false;
    let animations: Animation[] = [];

    const clearPackets = (): void => {
        animations.forEach((animation) => animation.cancel());
        animations = [];
        wires.forEach((wire) => wire.classList.remove('is-active'));
    };

    /** Moves one packet along one wire, edge to edge, using transforms only. */
    const crossWire = (wire: HTMLElement, label: string, tone: Tone, isForward: boolean, delay: number): Animation => {
        const packet = wire.querySelector<HTMLElement>('.arch-packet')!;
        packet.textContent = label;
        packet.style.background = tone === 'error' ? 'var(--danger)' : 'var(--accent)';

        const { clientWidth: width, clientHeight: height } = wire;
        const isVertical = height > width;
        const length = isVertical ? height : width;
        const at = (progress: number): string => {
            const offset = (isForward ? progress : 1 - progress) * length;

            return isVertical
                ? `translate(calc(-50% + ${width / 2}px), calc(-50% + ${offset}px))`
                : `translate(calc(-50% + ${offset}px), calc(-50% + ${height / 2}px))`;
        };

        if (prefersReducedMotion()) {
            return packet.animate([{ visibility: 'visible', transform: at(0.5) }], { duration: 1, fill: 'forwards' });
        }

        return packet.animate(
            [
                { visibility: 'visible', transform: at(0), opacity: 0, easing: 'ease-in-out' },
                { visibility: 'visible', transform: at(0.2), opacity: 1, offset: 0.2 },
                { visibility: 'visible', transform: at(0.8), opacity: 1, offset: 0.8 },
                { visibility: 'hidden', transform: at(1), opacity: 0 },
            ],
            { duration: PACKET_DURATION, delay },
        );
    };

    /** Sends the step's packet through every wire between its two tiers, then pulses the tier it reaches. */
    const sendPacket = (step: Step): void => {
        clearPackets();

        if (!step.packet) {
            directions.forEach((direction) => direction.classList.remove('is-active'));

            return;
        }

        const from = TIERS.indexOf(step.packet.from);
        const to = TIERS.indexOf(step.tier);
        const isForward = to > from;
        const route = wires.slice(Math.min(from, to), Math.max(from, to));

        if (!isForward) {
            route.reverse();
        }

        directions.forEach((direction) =>
            direction.classList.toggle('is-active', direction.dataset.direction === (isForward ? 'request' : 'response')),
        );
        // Answers leave through the API, which turns them into JSON.
        nodes[API].querySelector('[data-part="json"]')?.classList.toggle('is-active', !isForward && to < API);

        route.forEach((wire, hop) => {
            wire.classList.add('is-active');
            animations.push(crossWire(wire, step.packet!.label, step.tone ?? 'neutral', isForward, hop * PACKET_DURATION * 0.75));
        });

        if (!prefersReducedMotion()) {
            const icon = nodes[to].querySelector('.arch-icon')!;
            const arrival = PACKET_DURATION * (0.8 + (route.length - 1) * 0.75);
            animations.push(
                icon.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.3 }, { transform: 'scale(1)' }], {
                    duration: 500,
                    delay: arrival,
                    easing: 'ease-out',
                }),
            );
        }
    };

    const setRow = (text: string): void => {
        const row = get('row');

        if (row.textContent === text) {
            return;
        }

        row.textContent = text;

        if (!prefersReducedMotion()) {
            row.animate([{ background: 'color-mix(in oklab, var(--accent) 45%, transparent)' }, { background: 'transparent' }], { duration: 1400 });
        }
    };

    const lastValue = <K extends 'form' | 'row'>(key: K): Step[K] =>
        scenario.steps
            .slice(0, index + 1)
            .map((step) => step[key])
            .filter((value) => value !== undefined)
            .at(-1) as Step[K];

    const render = (): void => {
        const step = scenario.steps[index];
        const formState = lastValue('form');

        nodes.forEach((node) => {
            const isActive = node.dataset.tier === step.tier;
            node.classList.toggle('is-active', isActive);
            node.querySelectorAll<HTMLElement>('[data-part]').forEach((part) =>
                part.classList.toggle('is-active', isActive && part.dataset.part === step.part),
            );
        });

        form.dataset.ui = formState?.state ?? 'idle';
        get('form-title').textContent = scenario.form.title;
        get('form-button').textContent = scenario.form.button;
        get('form-status').textContent = formState?.text ?? '';
        setRow(lastValue('row') ?? 'waiting for a query');

        get('counter').textContent = `Step ${index + 1} of ${scenario.steps.length}`;
        const title = get('title');
        title.textContent = step.title;
        title.className = `text-xl font-bold tone-${step.tone ?? 'neutral'}`;
        get('text').textContent = step.text;
        get('code').textContent = step.code;

        backButton.disabled = index === 0;
        nextButton.disabled = index === scenario.steps.length - 1;
        sendPacket(step);
    };

    const setPlaying = (value: boolean): void => {
        isPlaying = value;
        window.clearTimeout(timer);
        playButton.dataset.playing = String(value);
        get('play-label').textContent = value ? 'Pause' : 'Play';
        // Announce steps the visitor chooses, but stay quiet during playback.
        detail.setAttribute('aria-live', value ? 'off' : 'polite');

        if (value) {
            timer = window.setTimeout(advance, STEP_DURATION);
        }
    };

    const advance = (): void => {
        index++;
        render();
        setPlaying(index < scenario.steps.length - 1);
    };

    const goTo = (target: number): void => {
        setPlaying(false);
        index = target;
        render();
    };

    tabs.forEach((tab) =>
        tab.addEventListener('click', () => {
            tabs.forEach((other) => other.setAttribute('aria-pressed', String(other === tab)));
            scenario = scenarios[tab.dataset.scenario!];
            goTo(0);
        }),
    );

    playButton.addEventListener('click', () => {
        if (!isPlaying && index === scenario.steps.length - 1) {
            index = 0;
            render();
        }

        setPlaying(!isPlaying);
    });
    nextButton.addEventListener('click', () => goTo(index + 1));
    backButton.addEventListener('click', () => goTo(index - 1));
    get('restart').addEventListener('click', () => goTo(0));

    // Do not keep playing after the visitor has scrolled away.
    new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && isPlaying) {
            setPlaying(false);
        }
    }).observe(root);

    render();
}
