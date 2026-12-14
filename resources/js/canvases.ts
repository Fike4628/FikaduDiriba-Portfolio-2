import { accentColor, animateCanvas } from './motion';

/** Rows of dots forming a wave that is tall at the sides and low in the middle. */
function initWave(canvas: HTMLCanvasElement): void {
    let color = accentColor();
    document.addEventListener('themechange', () => (color = accentColor()));

    animateCanvas(canvas, (context, width, height, seconds) => {
        const columns = Math.min(Math.round(width / 11), 130);
        const rows = 16;
        context.fillStyle = color;

        for (let row = 0; row < rows; row++) {
            const depth = row / (rows - 1);
            context.globalAlpha = 0.12 + (1 - Math.abs(depth - 0.5) * 2) * 0.6;

            for (let column = 0; column <= columns; column++) {
                const x = column / columns;
                const valley = Math.pow(Math.abs(x - 0.5) * 2, 1.6);
                const ripple =
                    Math.sin(x * 7 + seconds * 0.5 + depth * 2.4) * 0.11 + Math.sin(x * 13 - seconds * 0.35 + depth * 4) * 0.05;
                const y = height * (0.86 - valley * 0.5 + ripple * (0.5 + valley) + (depth - 0.5) * 0.3 * (0.35 + valley));
                const size = 1 + (1 - depth) * 0.9;
                context.fillRect(x * width, y, size, size);
            }
        }

        context.globalAlpha = 1;
    });
}

/** A slowly turning dotted globe, evenly covered using a Fibonacci spiral. */
function initGlobe(canvas: HTMLCanvasElement): void {
    const count = window.innerWidth < 640 ? 1100 : 2600;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const points = Array.from({ length: count }, (_, index) => {
        const y = 1 - (index / (count - 1)) * 2;

        return { y, radius: Math.sqrt(1 - y * y), angle: index * goldenAngle };
    });
    let color = accentColor();
    document.addEventListener('themechange', () => (color = accentColor()));

    animateCanvas(canvas, (context, width, height, seconds) => {
        const radius = Math.min(width / 2, height) * 0.96;
        context.fillStyle = color;

        for (const point of points) {
            const angle = point.angle + seconds * 0.08;
            const z = Math.cos(angle) * point.radius;

            if (z < -0.15 || point.y < -0.1) {
                continue;
            }

            context.globalAlpha = 0.15 + (1 - Math.max(z, 0)) * 0.6;
            context.fillRect(width / 2 + Math.sin(angle) * point.radius * radius, height - point.y * radius, 1.6, 1.6);
        }

        context.globalAlpha = 1;
    });
}

/** Stars drifting slowly upwards at different depths, each twinkling at its own pace. */
function initStars(canvas: HTMLCanvasElement): void {
    const stars = Array.from({ length: window.innerWidth < 640 ? 70 : 170 }, () => ({
        x: Math.random(),
        y: Math.random(),
        depth: Math.random() ** 3,
        phase: Math.random() * Math.PI * 2,
    }));
    let color = getComputedStyle(canvas).color;
    document.addEventListener('themechange', () => (color = getComputedStyle(canvas).color));

    animateCanvas(canvas, (context, width, height, seconds) => {
        context.fillStyle = color;

        for (const { x, y, depth, phase } of stars) {
            const speed = 4 + depth * 14;
            const top = height - ((y * height + seconds * speed) % height);
            const left = x * width + Math.sin(seconds * 0.2 + phase) * 12;
            const size = 1 + depth * 2;
            context.globalAlpha = (0.3 + depth * 0.5) * (0.65 + Math.sin(seconds * 1.5 + phase) * 0.35);
            context.fillRect(left, top, size, size);
        }

        context.globalAlpha = 1;
    });
}

export function initCanvases(): void {
    document.querySelectorAll<HTMLCanvasElement>('canvas[data-stars]').forEach(initStars);
    document.querySelectorAll<HTMLCanvasElement>('canvas[data-wave]').forEach(initWave);
    document.querySelectorAll<HTMLCanvasElement>('canvas[data-globe]').forEach(initGlobe);
}
