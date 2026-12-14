import { scenarios, type Step } from './architecture-scenarios';
import { prefersReducedMotion } from './motion';

/** How long a packet travels, and how long the whole step stays before the next one starts. */
const TRAVEL_TIME = 1600;
const STEP_TIME = 4400;
/** The last step of a scenario stays a little longer, so its outcome can be read. */
const LAST_STEP_TIME = 6000;
/** One trip of the small dots that always run along every connection. */
const FLOW_TIME = 5200;

interface Diagram {
    svg: SVGSVGElement;
    edges: { group: SVGGElement; path: SVGPathElement; from: string; to: string; dots: SVGCircleElement[] }[];
    nodes: Map<string, SVGGElement>;
    packet: SVGGElement;
    packetBox: SVGRectElement;
    packetLabel: SVGTextElement;
    halfWidth: number;
}

const easeInOut = (value: number): number => (value < 0.5 ? 2 * value * value : 1 - (2 - 2 * value) ** 2 / 2);

const readDiagram = (svg: SVGSVGElement): Diagram => ({
    svg,
    edges: [...svg.querySelectorAll<SVGGElement>('[data-edge]')].map((group) => {
        const [from, to] = group.dataset.edge!.split('-');

        return { group, path: group.querySelector('path')!, from, to, dots: [...group.querySelectorAll('circle')] };
    }),
    nodes: new Map([...svg.querySelectorAll<SVGGElement>('[data-node]')].map((node) => [node.dataset.node!, node])),
    packet: svg.querySelector('.arch-packet')!,
    packetBox: svg.querySelector('.arch-packet rect')!,
    packetLabel: svg.querySelector('.arch-packet text')!,
    halfWidth: 0,
});

/**
 * Plays scripted requests through the diagram, one scenario after another, without
 * end. Everything is simulated in the browser; no request is ever sent. A single
 * clock moves it all, so Pause freezes the picture and Play carries on from there.
 */
export function initArchitecture(): void {
    const root = document.querySelector<HTMLElement>('[data-architecture]');

    if (!root) {
        return;
    }

    const get = <T extends HTMLElement = HTMLElement>(name: string): T => root.querySelector<T>(`[data-arch="${name}"]`)!;
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-scenario]')];
    const names = tabs.map((tab) => tab.dataset.scenario!);
    // Wide and narrow screens have their own drawing. Only the visible one is animated.
    const diagrams = [...root.querySelectorAll<SVGSVGElement>('[data-diagram]')].map(readDiagram);
    const playButton = get<HTMLButtonElement>('play');

    let scenarioIndex = 0;
    let index = 0;
    let stepTime = 0;
    let flowTime = 0;
    let isPlaying = false;
    let isOnScreen = false;
    let frame = 0;
    let lastFrame = 0;

    const steps = (): Step[] => scenarios[names[scenarioIndex]].steps;
    const visibleDiagram = (): Diagram | undefined => diagrams.find(({ svg }) => svg.getClientRects().length > 0);

    /** Places the packet, the dots and the glow of the boxes for the current moment. */
    const draw = (): void => {
        const diagram = visibleDiagram();

        if (!diagram) {
            return;
        }

        const step = steps()[index];
        const isStill = prefersReducedMotion();
        const travelled = isStill ? 1 : Math.min(stepTime / TRAVEL_TIME, 1);
        const currentNode = step.from && travelled < 1 ? step.from : step.to;

        diagram.nodes.forEach((node, name) => node.classList.toggle('is-active', name === currentNode));

        diagram.edges.forEach(({ path, from, to, dots }, order) => {
            const length = path.getTotalLength();

            if (!isStill) {
                dots.forEach((dot, dotIndex) => {
                    // One dot goes out as a request, the other comes back as the answer.
                    const part = (flowTime / FLOW_TIME + order * 0.37 + dotIndex * 0.5) % 1;
                    const { x, y } = path.getPointAtLength((dotIndex ? 1 - part : part) * length);
                    dot.setAttribute('cx', String(x));
                    dot.setAttribute('cy', String(y));
                });
            }

            const isForward = from === step.from && to === step.to;

            if (isForward || (from === step.to && to === step.from)) {
                const eased = isStill ? 0.5 : easeInOut(travelled);
                const { x, y } = path.getPointAtLength((isForward ? eased : 1 - eased) * length);
                const inside = Math.min(Math.max(x, diagram.halfWidth), diagram.svg.viewBox.baseVal.width - diagram.halfWidth);
                diagram.packet.setAttribute('transform', `translate(${inside} ${y})`);
            }
        });

        // The packet fades in as it leaves, and out shortly after it has arrived.
        const fade = isStill ? 1 : Math.min(1, travelled * 6, Math.max(0, (TRAVEL_TIME + 500 - stepTime) / 300));
        diagram.packet.style.opacity = step.from ? String(fade) : '0';
    };

    /** Shows everything that changes once per step. */
    const render = (): void => {
        const step = steps()[index];
        const shownSteps = steps().slice(0, index + 1);
        const screen = shownSteps.flatMap((shown) => shown.screen ?? []).at(-1) ?? '';
        const visited = new Set<string>(shownSteps.map((shown) => shown.to));

        root.dataset.tone = step.tone;
        tabs.forEach((tab, tabIndex) => tab.setAttribute('aria-pressed', String(tabIndex === scenarioIndex)));

        for (const diagram of diagrams) {
            diagram.nodes.forEach((node, name) => node.classList.toggle('is-visited', visited.has(name)));
            diagram.nodes.get('browser')!.querySelector('.arch-sub')!.textContent = screen;
            diagram.edges.forEach(({ group, from, to }) =>
                group.classList.toggle('is-active', (from === step.from && to === step.to) || (from === step.to && to === step.from)),
            );
            diagram.packetLabel.textContent = step.label ?? '';
        }

        const diagram = visibleDiagram();

        if (diagram) {
            diagram.halfWidth = diagram.packetLabel.getComputedTextLength() / 2 + 9;
            diagram.packetBox.setAttribute('x', String(-diagram.halfWidth));
            diagram.packetBox.setAttribute('width', String(diagram.halfWidth * 2));
        }

        get('summary').textContent = scenarios[names[scenarioIndex]].summary;
        get('counter').textContent = `Step ${index + 1} of ${steps().length}`;
        get('title').textContent = step.title;
        get('text').textContent = step.text;
        get('code').textContent = step.code;
        get('progress').replaceChildren(
            ...steps().map((_, stepIndex) => {
                const mark = document.createElement('span');
                mark.classList.toggle('is-done', stepIndex <= index);

                return mark;
            }),
        );
        draw();
    };

    const goTo = (scenario: number, step: number): void => {
        scenarioIndex = scenario;
        index = step;
        stepTime = 0;
        render();
    };

    /** After the last step the next scenario begins, and after the last scenario the first. */
    const advance = (): void => {
        if (index < steps().length - 1) {
            goTo(scenarioIndex, index + 1);
        } else {
            goTo((scenarioIndex + 1) % names.length, 0);
        }
    };

    const tick = (time: number): void => {
        // A long gap means the tab was hidden. The story continues where it stopped.
        const elapsed = Math.min(Math.max(time - lastFrame, 0), 100);
        lastFrame = time;
        stepTime += elapsed;

        if (isPlaying) {
            flowTime += elapsed;

            if (stepTime >= (index === steps().length - 1 ? LAST_STEP_TIME : STEP_TIME)) {
                advance();
            }
        }

        draw();

        // While paused, a step chosen with Next still finishes its own movement.
        if (isPlaying || stepTime < TRAVEL_TIME + 500) {
            frame = requestAnimationFrame(tick);
        }
    };

    const run = (): void => {
        cancelAnimationFrame(frame);

        if (isOnScreen) {
            lastFrame = performance.now();
            frame = requestAnimationFrame(tick);
        }
    };

    const setPlaying = (value: boolean): void => {
        isPlaying = value;
        playButton.dataset.playing = String(value);
        get('play-label').textContent = value ? 'Pause' : 'Play';
        // Announce steps the visitor chooses, but stay quiet during playback.
        get('detail').setAttribute('aria-live', value ? 'off' : 'polite');

        if (value) {
            run();
        } else {
            cancelAnimationFrame(frame);
        }
    };

    tabs.forEach((tab, tabIndex) =>
        tab.addEventListener('click', () => {
            goTo(tabIndex, 0);
            setPlaying(true);
        }),
    );
    playButton.addEventListener('click', () => setPlaying(!isPlaying));
    get('next').addEventListener('click', () => {
        advance();
        run();
    });
    get('restart').addEventListener('click', () => {
        goTo(scenarioIndex, 0);
        setPlaying(true);
    });

    new IntersectionObserver(([entry]) => {
        isOnScreen = entry.isIntersecting;

        if (isOnScreen && isPlaying) {
            run();
        } else {
            cancelAnimationFrame(frame);
        }
    }).observe(root);

    // Resizing can switch to the other drawing, whose packet has not been measured yet.
    window.addEventListener('resize', render);

    render();
    // It plays by itself, unless the visitor has asked their device for less movement.
    setPlaying(!prefersReducedMotion());
}
