/**
 * Services: a road runs through the section and the car follows the scroll.
 * When it reaches a service, that row gets `sv-on` and its scene plays.
 * Scrolling back turns the car around. With reduced motion every scene is
 * shown finished and nothing moves.
 */

type Point = [number, number];

interface Stop {
    x: number;
    y: number;
}

export class ServiceRoad {
    private q = <T extends Element>(selector: string): T => this.root.querySelector(selector) as T;
    private list: HTMLElement;
    private rows: HTMLElement[];
    private car: SVGSVGElement;
    private lit!: SVGPathElement;
    private s = 0;
    private a = Math.PI / 2;
    private dir = 1;
    private auto = 0;
    private len = 0;
    private W = 0;
    private H = 0;
    private slim = false;
    private seen = false;
    private last = 0;
    private raf = 0;
    private pts: Point[] = [];
    private stops: Stop[] = [];
    private calm: boolean;
    private ro: ResizeObserver;
    private io?: IntersectionObserver;

    constructor(private root: HTMLElement) {
        this.list = this.q<HTMLElement>('.sv-list');
        this.rows = [...root.querySelectorAll<HTMLElement>('.sv-row')];
        this.car = this.q<SVGSVGElement>('.sv-car');
        this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        root.classList.add('sv-js');
        this.ro = new ResizeObserver(() => this.lay());
        this.ro.observe(this.list);
        this.lay();

        if (this.calm) {
            this.s = this.len;
            this.place();
            this.rows.forEach((row) => row.classList.add('sv-on'));

            return;
        }

        this.io = new IntersectionObserver((entries) => {
            this.seen = entries[entries.length - 1].isIntersecting;
        });
        this.io.observe(root);

        const tick = (now: number): void => {
            this.raf = requestAnimationFrame(tick);
            const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
            this.last = now;

            if (this.seen) {
                this.drive(dt);
            }
        };

        this.raf = requestAnimationFrame(tick);
    }

    destroy(): void {
        cancelAnimationFrame(this.raf);
        this.ro.disconnect();
        this.io?.disconnect();
    }

    /** The road bends toward each service, then crosses to the next one. */
    private lay(): void {
        const W = this.list.clientWidth;
        const H = this.list.clientHeight;
        const slim = W < 860;

        if (!W || (W === this.W && H === this.H)) {
            return;
        }

        this.W = W;
        this.H = H;
        this.slim = slim;
        const stops: Stop[] = this.rows.map((row, i) => ({
            y: row.offsetTop + (slim ? 30 : row.offsetHeight / 2),
            x: slim ? 20 + (i % 2 ? 5 : -2) : W * (i % 2 ? 0.57 : 0.43),
        }));
        let d = `M${slim ? 20 : W / 2} -28`;
        let px = slim ? 20 : W / 2;
        let py = -28;

        [...stops, { x: slim ? 20 : W / 2, y: H + 130 }].forEach((p) => {
            const m = (p.y - py) * 0.5;
            d += `C${px} ${py + m} ${p.x} ${p.y - m} ${p.x} ${p.y}`;
            px = p.x;
            py = p.y;
        });

        const svg = this.q<SVGSVGElement>('.sv-road');
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
        const path = svg.querySelector('path') as SVGPathElement;
        this.len = path.getTotalLength();
        this.lit = this.q<SVGPathElement>('.sv-lit');
        this.lit.style.strokeDasharray = `${this.len} ${this.len}`;
        this.pts = [];
        const n = Math.ceil(this.len / 6);

        for (let i = 0; i <= n; i++) {
            const p = path.getPointAtLength((i / n) * this.len);
            this.pts.push([p.x, p.y]);
        }

        this.stops = stops;
        this.rows.forEach((row, i) => {
            const stop = row.querySelector<HTMLElement>('.sv-stop') as HTMLElement;
            stop.style.left = `${stops[i].x}px`;
            stop.style.top = `${stops[i].y - row.offsetTop}px`;
        });
        this.place();
    }

    private atY(y: number): number {
        let a = 0;
        let b = this.pts.length - 1;

        while (a < b) {
            const m = (a + b) >> 1;

            if (this.pts[m][1] < y) {
                a = m + 1;
            } else {
                b = m;
            }
        }

        return (a / (this.pts.length - 1)) * this.len;
    }

    private drive(dt: number): void {
        if (!this.pts.length) {
            return;
        }

        const b = this.list.getBoundingClientRect();
        const k = b.height / this.H || 1;
        const all = innerHeight > b.height * 1.05;
        let goal: number;

        if (all) {
            this.auto = Math.min(1, this.auto + dt / 11);
            goal = this.auto * this.len;
        } else {
            goal = this.atY(Math.max(-28, Math.min(this.H + 20, (innerHeight * 0.56 - b.top) / k)));
        }

        const go = goal - this.s;
        const step = go * (1 - Math.exp(-dt * 5));
        const cap = 1500 * dt;
        this.s += Math.max(-cap, Math.min(cap, step));

        if (Math.abs(go) > 14) {
            this.dir = Math.sign(go);
        }

        this.place(dt, Math.min(1, Math.abs(go) / 160));
        const y = this.pts[Math.round((this.s / this.len) * (this.pts.length - 1))][1];
        this.rows.forEach((row, i) => row.classList.toggle('sv-on', y > this.stops[i].y - (this.slim ? 70 : 130)));
    }

    private place(dt = 0, speed = 0): void {
        if (this.pts.length < 3) {
            return;
        }

        const n = this.pts.length - 1;
        const i = Math.max(1, Math.min(n - 1, Math.round((this.s / this.len) * n)));
        const p = this.pts[i];
        const u = this.pts[i - 1];
        const v = this.pts[i + 1];
        let want = Math.atan2(v[1] - u[1], v[0] - u[0]);

        if (this.dir < 0) {
            want += Math.PI;
        }

        if (dt) {
            let d = want - this.a;
            d = Math.atan2(Math.sin(d), Math.cos(d));
            this.a += d * (1 - Math.exp(-dt * 9));
        } else {
            this.a = want;
        }

        const k = this.slim ? 0.62 : 1;
        this.car.style.transform = `translate(${p[0]}px,${p[1]}px) rotate(${this.a}rad) scale(${k})`;
        this.car.style.setProperty('--go', speed.toFixed(2));
        this.lit.style.strokeDashoffset = String(this.len - this.s);
    }
}

export function initServiceRoad(): void {
    document.querySelectorAll<HTMLElement>('.sv').forEach((section) => new ServiceRoad(section));
}
