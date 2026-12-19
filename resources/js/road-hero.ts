/**
 * The hero's night highway interchange, drawn on one canvas. Seven named cars
 * (each a part of a full-stack app) drive through it; a button per car makes
 * the camera follow it, and the pause button stops the traffic. With reduced
 * motion a single still frame is drawn.
 */

type Point = [number, number];

interface RoadSpec {
    id: string;
    lv: number;
    w: number;
    d: string;
    lanes: number[];
    one?: number;
    loop?: number;
}

interface TrafficCar {
    pts: Float32Array;
    s: number;
    dir: number;
    v: number;
    red: boolean;
    l: number;
}

interface Road extends RoadSpec {
    len: number;
    path: Path2D;
    n: number;
    off: (offset: number) => Float32Array;
    marks: Path2D[];
    median: Path2D | null;
    cars: TrafficCar[];
}

interface HeroSpec {
    name: string;
    c: string;
    road: string;
    off: number;
    v: number;
    from?: number;
    to?: number;
    at: number;
}

interface HeroCar extends Omit<HeroSpec, 'from' | 'to'> {
    r: Road;
    pts: Float32Array;
    dir: number;
    s: number;
    from: number;
    to: number;
    ly: number;
    p: Point;
    f: number;
    a: number;
}

interface Camera {
    x: number;
    y: number;
    z: number;
    r: number;
    ax?: number;
    ay?: number;
}

interface Tag {
    h: HeroCar;
    i: number;
    s: Point;
    w: number;
    x: number;
    y: number;
    fy?: number;
}

interface Network {
    roads: Road[];
    heroes: HeroCar[];
    city: HTMLCanvasElement;
    box: [number, number, number, number];
}

const PAUSE_ICON = 'M6 4h4v16H6zM14 4h4v16h-4z';
const PLAY_ICON = 'M7 4l13 8-13 8z';

/** The city drawing's place in the world: x, y, width and height. */
const CITY_BOX: [number, number, number, number] = [-500, -420, 2600, 1640];

/** The hero's colours. Dark is a night drive; light is the same interchange by day. */
const PALETTES = {
    dark: {
        ground: '#080B11',
        parks: ['#0C1A1A', '#0D1718', '#0B1420'],
        buildingShadow: '#030509',
        roofs: ['#131823', '#171A28', '#10161F', '#1A1B2B'],
        roofEdge: '#272D3D',
        roofBoxes: '#222839',
        windows: ['#E07A34', '#FFC46B'],
        sparks: ['#5EEAD4', '#FFB454'],
        roadShadow: 'rgba(0,0,0,.28)',
        roadEdge: '#8093A0',
        asphalt: '#1A2430',
        asphaltTint: 'rgba(45,130,160,.16)',
        laneMarks: 'rgba(190,212,222,.34)',
        trailGlow: 'rgba(20,184,166,.20)',
        trail: 'rgba(45,212,191,.60)',
        trailCore: '#DFFFF8',
        brakeLights: 'rgba(255,90,70,.75)',
        tag: '#0B1118',
        tagText: '#FAF9F5',
        fade: '8,11,17',
        beam: '255,246,220',
    },
    light: {
        ground: '#E9E3D6',
        parks: ['#D3DCC2', '#D8DEC8', '#DAD6C6'],
        buildingShadow: 'rgba(90,75,50,.22)',
        roofs: ['#F7F3EA', '#EFE9DC', '#F3EEE3', '#EAE3D4'],
        roofEdge: '#D8D0BF',
        roofBoxes: '#E0D8C8',
        windows: ['#D08A52', '#E2B877'],
        sparks: ['#0F766E', '#D98A3A'],
        roadShadow: 'rgba(70,55,30,.14)',
        roadEdge: '#F8F5EE',
        asphalt: '#55616B',
        asphaltTint: 'rgba(15,118,110,.10)',
        laneMarks: 'rgba(255,255,255,.6)',
        trailGlow: 'rgba(15,118,110,.16)',
        trail: 'rgba(45,212,191,.75)',
        trailCore: '#F2FFFC',
        brakeLights: 'rgba(232,80,64,.85)',
        tag: '#FCF9F2',
        tagText: '#15211F',
        fade: '233,227,214',
        beam: '255,250,235',
    },
};

type Palette = (typeof PALETTES)['dark'];

const currentPalette = (): Palette => (document.documentElement.dataset.theme === 'light' ? PALETTES.light : PALETTES.dark);

export class RoadHero {
    private state = { still: false, follow: -1 };
    private mouse = { x: 0, y: 0 };
    private events = new AbortController();
    private net!: Network;
    private cv: HTMLCanvasElement | null = null;
    private cam: Camera | null = null;
    private calm = false;
    private t = 0;
    private cut = 0;
    private seen = true;
    private last = 0;
    private raf = 0;
    private W = 0;
    private H = 0;
    private dpr = 1;
    private ro?: ResizeObserver;
    private pal: Palette = currentPalette();
    private cityState = 0;
    private io?: IntersectionObserver;

    constructor(private root: HTMLElement) {
        const on = <K extends keyof HTMLElementEventMap>(element: HTMLElement, type: K, listener: (event: HTMLElementEventMap[K]) => void): void =>
            element.addEventListener(type, listener, { signal: this.events.signal });
        const cars = [...root.querySelectorAll<HTMLButtonElement>('[data-rh-car]')];

        cars.forEach((button) =>
            on(button, 'click', () => {
                const index = Number(button.dataset.rhCar);
                this.t = Math.max(this.t || 0, 1.4);
                this.state.follow = this.state.follow === index ? -1 : index;
                cars.forEach((other) => other.setAttribute('aria-pressed', String(Number(other.dataset.rhCar) === this.state.follow)));

                if (this.calm) {
                    this.frame(0);
                }
            }),
        );

        const pause = root.querySelector<HTMLButtonElement>('[data-rh-pause]');

        if (pause) {
            on(pause, 'click', () => {
                const still = (this.state.still = !this.state.still);
                pause.setAttribute('aria-label', still ? 'Play the traffic' : 'Pause the traffic');
                pause.querySelector('path')?.setAttribute('d', still ? PLAY_ICON : PAUSE_ICON);
            });
        }

        on(root, 'mousemove', (event) => {
            const rect = root.getBoundingClientRect();
            this.mouse = { x: (event.clientX - rect.left) / rect.width - 0.5, y: (event.clientY - rect.top) / rect.height - 0.5 };
        });
        on(root, 'mouseleave', () => {
            this.mouse = { x: 0, y: 0 };
        });

        document.addEventListener(
            'themechange',
            () => {
                this.pal = currentPalette();

                if (this.net) {
                    this.net.city = this.paintCity();
                    this.frame(0);
                }
            },
            { signal: this.events.signal },
        );

        const canvas = root.querySelector<HTMLCanvasElement>('[data-rh-canvas]');

        if (canvas) {
            this.start(canvas);
        }
    }

    destroy(): void {
        this.events.abort();
        this.stop();
    }

    private stop(): void {
        cancelAnimationFrame(this.raf);
        this.ro?.disconnect();
        this.io?.disconnect();
        this.cv = null;
    }

    /** The road network, in a 1440 × 790 world. */
    private build(): void {
        let state = 77;
        const rnd = (): number => (state = (state * 16807) % 2147483647) / 2147483647;
        const specs: RoadSpec[] = [
            { id: 'hwy', lv: 0, w: 118, d: 'M1424 -700C1380 60 1446 520 1400 1500', lanes: [-46, -29, -12, 12, 29, 46] },
            { id: 'B', lv: 0, w: 126, d: 'M-350 1580L1000 380L2350 -820', lanes: [-50, -32, -14, 14, 32, 50] },
            { id: 'R4', lv: 1, w: 44, d: 'M-100 -420C840 130 850 620 -100 1210', lanes: [-9, 9], one: 1 },
            { id: 'R3', lv: 1, w: 44, d: 'M2100 -420C1160 130 1150 620 2100 1210', lanes: [-9, 9], one: 1 },
            { id: 'R1', lv: 1, w: 44, d: 'M250 -560C740 210 1230 210 1760 -560', lanes: [-9, 9], one: 1 },
            { id: 'R2', lv: 1, w: 44, d: 'M250 1320C740 550 1230 550 1760 1320', lanes: [-9, 9], one: 1 },
            {
                id: 'leaf',
                lv: 1,
                w: 34,
                d: 'M1000 380C1120 487 1120 612 1000 612C880 612 880 487 1000 380C1120 273 1218 285 1218 380C1218 475 1120 487 1000 380C880 273 880 148 1000 148C1120 148 1120 273 1000 380C880 487 782 475 782 380C782 285 880 273 1000 380',
                lanes: [0],
                loop: 1,
            },
            { id: 'A', lv: 2, w: 132, d: 'M-350 -820L1000 380L2350 1580', lanes: [-52, -34, -16, 16, 34, 52] },
            { id: 'F', lv: 3, w: 38, d: 'M1250 1500C1290 900 1270 520 1120 500C980 486 960 700 820 830C640 990 300 1100 -300 1140', lanes: [-8, 8], one: 1 },
        ];
        /* from, to and at are measured from the middle of each road */
        const heroSpecs: HeroSpec[] = [
            { name: 'Front end', c: '#2DD4BF', road: 'A', off: -34, v: 78, from: -640, to: 500, at: -190 },
            { name: 'Back end', c: '#F2716B', road: 'A', off: 34, v: 70, from: -640, to: 500, at: 330 },
            { name: 'Deployment', c: '#FF9F5A', road: 'B', off: -32, v: 66, from: -500, to: 620, at: -330 },
            { name: 'Database', c: '#7FA6F5', road: 'B', off: 32, v: 62, from: -500, to: 620, at: 420 },
            { name: 'API', c: '#FFD56B', road: 'leaf', off: 0, v: 82, at: -620 },
            { name: 'Authentication', c: '#C9A2F2', road: 'leaf', off: 0, v: 82, at: 330 },
            { name: 'Testing', c: '#A6DB7A', road: 'R3', off: 9, v: 54, from: -440, to: 420, at: -120 },
        ];

        const roads: Road[] = specs.map((spec) => {
            const svgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            svgPath.setAttribute('d', spec.d);
            const len = svgPath.getTotalLength();
            const n = Math.ceil(len / 5);
            const pt: Point[] = [];

            for (let i = 0; i <= n; i++) {
                const q = svgPath.getPointAtLength((i / n) * len);
                pt.push([q.x, q.y]);
            }

            const off = (o: number): Float32Array => {
                const a = new Float32Array((n + 1) * 2);

                for (let i = 0; i <= n; i++) {
                    const u = pt[Math.max(0, i - 1)];
                    const v = pt[Math.min(n, i + 1)];
                    const dx = v[0] - u[0];
                    const dy = v[1] - u[1];
                    const m = Math.hypot(dx, dy) || 1;
                    a[i * 2] = pt[i][0] - (dy / m) * o;
                    a[i * 2 + 1] = pt[i][1] + (dx / m) * o;
                }

                return a;
            };
            const line = (o: number): Path2D => {
                const a = off(o);
                const q = new Path2D();
                q.moveTo(a[0], a[1]);

                for (let i = 1; i <= n; i++) {
                    q.lineTo(a[i * 2], a[i * 2 + 1]);
                }

                return q;
            };

            const road: Road = { ...spec, len, n, off, path: new Path2D(spec.d), marks: [], median: null, cars: [] };

            if (spec.lanes.length === 6) {
                const g = spec.lanes[1] - spec.lanes[0];
                road.marks = [spec.lanes[0] + g / 2, spec.lanes[1] + g / 2, spec.lanes[3] + g / 2, spec.lanes[4] + g / 2].map(line);
                road.median = line(0);
            } else if (spec.lanes.length === 2) {
                road.marks = [line(0)];
            }

            spec.lanes.forEach((o) => {
                if (heroSpecs.some((h) => h.road === spec.id && h.off === o)) {
                    return;
                }

                const pts = off(o);
                const dir = spec.one ? 1 : o < 0 ? 1 : -1;
                const v = 55 + rnd() * 50;
                const gap = spec.lanes.length === 6 ? 62 : 120;

                for (let s = rnd() * gap; s < len; s += gap * (0.5 + rnd() * 1.3)) {
                    road.cars.push({ pts, s, dir, v: v * (0.94 + rnd() * 0.12), red: rnd() < 0.1, l: 14 + rnd() * 26 });
                }
            });

            return road;
        });

        const heroes: HeroCar[] = heroSpecs.map((spec) => {
            const r = roads.find((road) => road.id === spec.road) as Road;
            const mid = r.len / 2;

            return {
                ...spec,
                r,
                pts: r.off(spec.off),
                dir: r.lanes.length === 6 && spec.off > 0 ? -1 : 1,
                s: mid + spec.at,
                from: r.loop ? 0 : (spec.from ?? 0) + mid,
                to: r.loop ? r.len : (spec.to ?? 0) + mid,
                ly: 0,
                p: [0, 0],
                f: 1,
                a: 0,
            };
        });

        /* the city carries on the same random sequence, so it can be repainted alike in either palette */
        this.cityState = state;
        this.net = { roads, heroes, city: this.paintCity(), box: CITY_BOX };
    }

    /** City blocks, painted once per theme. */
    private paintCity(): HTMLCanvasElement {
        let state = this.cityState;
        const rnd = (): number => (state = (state * 16807) % 2147483647) / 2147483647;
        const pal = this.pal;
        const K = 1.5;
        const [X0, Y0, W, H] = CITY_BOX;
        const city = document.createElement('canvas');
        city.width = W * K;
        city.height = H * K;
        const g = city.getContext('2d') as CanvasRenderingContext2D;
        g.scale(K, K);
        g.translate(-X0, -Y0);
        g.fillStyle = pal.ground;
        g.fillRect(X0, Y0, W, H);

        for (let i = 0; i < 900; i++) {
            g.fillStyle = pal.parks[i % 3];
            g.beginPath();
            g.arc(X0 + rnd() * W, Y0 + rnd() * H, 4 + rnd() * 9, 0, 7);
            g.fill();
        }

        for (let by = Y0; by < Y0 + H; by += 104) {
            for (let bx = X0; bx < X0 + W; bx += 118) {
                if (rnd() < 0.2) {
                    continue;
                }

                const w = 54 + rnd() * 48;
                const hh = 44 + rnd() * 46;
                g.save();
                g.translate(bx + 59 + rnd() * 16, by + 52 + rnd() * 12);
                g.rotate((rnd() - 0.5) * 0.34);
                g.fillStyle = pal.buildingShadow;
                g.fillRect(-w / 2 + 7, -hh / 2 + 9, w, hh);
                g.fillStyle = pal.roofs[Math.floor(rnd() * 4)];
                g.fillRect(-w / 2, -hh / 2, w, hh);
                g.strokeStyle = pal.roofEdge;
                g.lineWidth = 1.2;
                g.strokeRect(-w / 2 + 4, -hh / 2 + 4, w - 8, hh - 8);
                g.fillStyle = pal.roofBoxes;
                g.fillRect(-w / 2 + 10 + rnd() * 12, -hh / 2 + 10 + rnd() * 8, 14, 10);
                g.fillRect(4, 2, 10 + rnd() * 10, 8);

                if (rnd() < 0.5) {
                    for (let k = 0; k < w - 6; k += 6) {
                        if (rnd() < 0.6) {
                            g.fillStyle = rnd() < 0.75 ? pal.windows[0] : pal.windows[1];
                            g.globalAlpha = 0.35 + rnd() * 0.6;
                            g.fillRect(-w / 2 + 3 + k, hh / 2 + 1, 3.6, 3 + rnd() * 5);
                            g.globalAlpha = 1;
                        }
                    }
                }

                g.restore();
            }
        }

        for (let i = 0; i < 150; i++) {
            g.fillStyle = rnd() < 0.7 ? pal.sparks[0] : pal.sparks[1];
            g.globalAlpha = 0.7;
            g.fillRect(X0 + rnd() * W, Y0 + rnd() * H, 3, 2.4);
        }

        g.globalAlpha = 1;

        return city;
    }

    private at(pts: Float32Array, n: number, len: number, s: number): Point {
        const f = Math.max(0, Math.min(n - 0.001, (s / len) * n));
        const i = Math.floor(f);
        const t = f - i;
        const j = i * 2;

        return [pts[j] + (pts[j + 2] - pts[j]) * t, pts[j + 1] + (pts[j + 3] - pts[j + 1]) * t];
    }

    private start(el: HTMLCanvasElement): void {
        this.cv = el;

        if (!this.net) {
            this.build();
        }

        this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const a = this.net.heroes[0];
        const p = this.at(a.pts, a.r.n, a.r.len, a.s);
        this.cam = { x: p[0], y: p[1], z: 4.2, r: -0.7 };
        this.t = 0;
        this.cut = 0;
        this.seen = true;
        this.last = 0;

        const size = (): void => {
            const b = el.getBoundingClientRect();
            const k = el.offsetWidth ? b.width / el.offsetWidth : 1;
            this.W = el.offsetWidth;
            this.H = el.offsetHeight;
            this.dpr = Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * Math.min(1, k || 1)));
            el.width = Math.round(this.W * this.dpr);
            el.height = Math.round(this.H * this.dpr);

            if (this.calm) {
                this.cam = null;
                this.frame(0);
            }
        };

        size();
        this.ro = new ResizeObserver(size);
        this.ro.observe(el);
        this.io = new IntersectionObserver((entries) => {
            this.seen = entries[entries.length - 1].isIntersecting;
        });
        this.io.observe(el);

        if (this.calm) {
            this.frame(0);

            return;
        }

        const tick = (now: number): void => {
            if (!this.cv) {
                return;
            }

            this.raf = requestAnimationFrame(tick);
            const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
            this.last = now;

            if (this.seen) {
                this.frame(dt);
            }
        };

        this.raf = requestAnimationFrame(tick);
    }

    private home(): Required<Omit<Camera, 'r'>> {
        const W = this.W;
        const H = this.H;

        if (W > 1000) {
            return { x: 720, y: 395, z: Math.max(H / 790, W / 1640, 0.9), ax: W / 2, ay: H / 2 };
        }

        return { x: 1000, y: 385, z: Math.max(W / 860, H / 800), ax: W / 2, ay: H / 2 };
    }

    private frame(real: number): void {
        const { roads, heroes, city, box } = this.net;
        const W = this.W;
        const H = this.H;
        const context = this.cv?.getContext('2d');

        if (!W || !H || !context) {
            return;
        }

        const c = context;
        const pal = this.pal;
        const dt = this.state.still ? 0 : real;
        this.t += dt;
        let f = this.state.follow;

        if (this.t < 1.3 && !this.calm && f < 0) {
            f = 0;
        }

        roads.forEach((r) =>
            r.cars.forEach((k) => {
                k.s += k.dir * k.v * dt;

                if (k.s > r.len) {
                    k.s -= r.len;
                }

                if (k.s < 0) {
                    k.s += r.len;
                }
            }),
        );

        heroes.forEach((h, i) => {
            h.s += h.dir * h.v * dt;
            const span = h.to - h.from;

            if (h.s > h.to || h.s < h.from) {
                h.s += h.s > h.to ? -span : span;

                if (i === f && !h.r.loop) {
                    this.cut = 1;
                }
            }

            h.p = this.at(h.pts, h.r.n, h.r.len, h.s);
            const q = this.at(h.pts, h.r.n, h.r.len, h.s + h.dir * 6);
            const b = this.at(h.pts, h.r.n, h.r.len, h.s - h.dir * 6);
            h.f = h.r.loop ? 1 : Math.max(0, Math.min(1, (h.s - h.from) / 50, (h.to - h.s) / 50));
            h.a = Math.atan2(q[1] - b[1], q[0] - b[0]);
        });

        /* drone camera */
        const base = this.home();
        const wide = W > 1000;
        const want: Camera =
            f >= 0
                ? { x: heroes[f].p[0], y: heroes[f].p[1], z: (this.t < 1.3 ? 3.4 : 2.1) * (wide ? 1 : 0.75), r: 0, ax: wide ? W * 0.7 : W / 2, ay: wide ? H * 0.42 : H / 2 }
                : { ...base, r: Math.sin(this.t * 0.12) * 0.018, x: base.x + this.mouse.x * 26, y: base.y + this.mouse.y * 16 };

        if (!this.cam || this.calm || this.cut === 1) {
            this.cam = { ...want };
        } else {
            const e = 1 - Math.exp(-real * (f >= 0 ? 3.2 : 1.7));
            const current = this.cam;

            if (current.ax === undefined) {
                current.ax = wide ? W * 0.7 : W / 2;
                current.ay = H * 0.45;
            }

            (['x', 'y', 'z', 'r', 'ax', 'ay'] as const).forEach((key) => {
                current[key] = (current[key] as number) + ((want[key] as number) - (current[key] as number)) * e;
            });
        }

        const m = this.cam as Required<Camera>;
        const D = this.dpr;
        const cos = Math.cos(m.r) * m.z;
        const sin = Math.sin(m.r) * m.z;
        const toS = (p: Point): Point => {
            const x = p[0] - m.x;
            const y = p[1] - m.y;

            return [x * cos - y * sin + m.ax, x * sin + y * cos + m.ay];
        };

        c.setTransform(D, 0, 0, D, 0, 0);
        c.fillStyle = pal.ground;
        c.fillRect(0, 0, W, H);
        c.setTransform(cos * D, sin * D, -sin * D, cos * D, (m.ax - m.x * cos + m.y * sin) * D, (m.ay - m.x * sin - m.y * cos) * D);
        c.drawImage(city, box[0], box[1], box[2], box[3]);
        c.lineJoin = 'round';
        const R = Math.hypot(W, H) / m.z;
        const vis = (p: Point): boolean => Math.abs(p[0] - m.x) < R && Math.abs(p[1] - m.y) < R;

        for (let lv = 0; lv < 4; lv++) {
            const rs = roads.filter((r) => r.lv === lv);
            c.lineCap = 'butt';
            rs.forEach((r) => {
                c.strokeStyle = pal.roadShadow;
                c.lineWidth = r.w + 34;
                c.stroke(r.path);
                c.lineWidth = r.w + 18;
                c.stroke(r.path);
            });
            rs.forEach((r) => {
                c.strokeStyle = pal.roadEdge;
                c.lineWidth = r.w + 4;
                c.stroke(r.path);
            });
            rs.forEach((r) => {
                c.strokeStyle = pal.asphalt;
                c.lineWidth = r.w;
                c.stroke(r.path);
                c.strokeStyle = pal.asphaltTint;
                c.lineWidth = r.w * 0.6;
                c.stroke(r.path);
                c.strokeStyle = pal.laneMarks;
                c.lineWidth = 1.2;
                c.setLineDash([12, 14]);
                r.marks.forEach((q) => c.stroke(q));
                c.setLineDash([]);

                if (r.median) {
                    c.strokeStyle = pal.roadEdge;
                    c.lineWidth = 2.4;
                    c.stroke(r.median);
                }
            });

            /* everyday traffic: light streaks, drawn in batches */
            const trail = new Path2D();
            const core = new Path2D();
            const redT = new Path2D();
            rs.forEach((r) =>
                r.cars.forEach((k) => {
                    const p = this.at(k.pts, r.n, r.len, k.s);

                    if (!vis(p)) {
                        return;
                    }

                    const q = this.at(k.pts, r.n, r.len, k.s - k.dir * k.l);
                    const n = this.at(k.pts, r.n, r.len, k.s - k.dir * 5);

                    if (Math.abs(p[0] - q[0]) > 90) {
                        return;
                    }

                    const streak = k.red ? redT : trail;
                    streak.moveTo(q[0], q[1]);
                    streak.lineTo(p[0], p[1]);

                    if (!k.red) {
                        core.moveTo(n[0], n[1]);
                        core.lineTo(p[0], p[1]);
                    }
                }),
            );
            c.lineCap = 'round';
            c.strokeStyle = pal.trailGlow;
            c.lineWidth = 9;
            c.stroke(trail);
            c.strokeStyle = pal.trail;
            c.lineWidth = 3.4;
            c.stroke(trail);
            c.strokeStyle = pal.trailCore;
            c.lineWidth = 4.6;
            c.stroke(core);
            c.strokeStyle = pal.brakeLights;
            c.lineWidth = 3;
            c.stroke(redT);
            heroes.forEach((h, i) => {
                if ((h.r.loop ? 2 : h.r.lv) === lv) {
                    this.car(c, h, f >= 0 && this.t > 1.3 && f !== i);
                }
            });
        }

        /* name tags stay upright and on top */
        c.setTransform(D, 0, 0, D, 0, 0);
        const fs = wide ? 15 : 13;
        const hh = wide ? 30 : 26;
        c.font = '700 ' + fs + 'px Inter, system-ui, sans-serif';
        c.textBaseline = 'middle';
        const tags: Tag[] = heroes
            .map((h, i) => {
                const s = toS(h.p);
                const w = c.measureText(h.name).width + 36;
                const gap = 20 * m.z + 12;

                return { h, i, s, w, x: Math.max(8, Math.min(W - w - 8, s[0] - w / 2)), y: s[1] - gap - hh };
            })
            .filter((t) => t.s[0] > -30 && t.s[0] < W + 30 && t.s[1] > -20 && t.s[1] < H + 60)
            .sort((a, b) => b.y - a.y);

        tags.forEach((t, n) => {
            let y = t.y;

            for (let k = 0; k < n; k++) {
                const o = tags[k];

                if (t.x < o.x + o.w + 6 && t.x + t.w + 6 > o.x && Math.abs(y - (o.fy as number)) < hh + 5) {
                    y = (o.fy as number) - hh - 5;
                }
            }

            t.fy = y;
            const go = y - t.y;
            t.h.ly = this.calm ? go : t.h.ly + (go - t.h.ly) * Math.min(1, real * 7);
            const top = Math.max(6, t.y + t.h.ly);
            let al = f >= 0 && this.t > 1.3 && f !== t.i ? 0.35 : 1;

            if (wide) {
                al *= Math.max(0, Math.min(1, (t.s[0] - W / 2 + 50) / 60));
            }

            al *= Math.max(0, Math.min(1, (H - 130 - t.s[1]) / 40 + (wide ? 0 : 3)));
            al *= t.h.f;

            if (al <= 0.01) {
                return;
            }

            c.globalAlpha = al;
            c.strokeStyle = t.h.c;
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(t.s[0], top + hh);
            c.lineTo(t.s[0], Math.max(top + hh, t.s[1] - 9 * m.z));
            c.stroke();
            c.fillStyle = pal.tag;
            c.beginPath();
            c.roundRect(t.x, top, t.w, hh, hh / 2);
            c.fill();
            c.stroke();
            c.fillStyle = t.h.c;
            c.beginPath();
            c.arc(t.x + 15, top + hh / 2, 4.5, 0, 7);
            c.fill();
            c.fillStyle = pal.tagText;
            c.fillText(t.h.name, t.x + 26, top + hh / 2 + 1);
            c.globalAlpha = 1;
        });

        if (this.cut > 0) {
            c.fillStyle = 'rgba(' + pal.fade + ',' + this.cut.toFixed(2) + ')';
            c.fillRect(0, 0, W, H);
            this.cut = Math.max(0, this.cut - real * 2);
        }
    }

    private car(c: CanvasRenderingContext2D, h: HeroCar, dim: boolean): void {
        c.save();
        c.translate(h.p[0], h.p[1]);
        c.rotate(h.a);
        c.globalAlpha = (dim ? 0.5 : 1) * h.f;
        const gl = c.createRadialGradient(0, 0, 4, 0, 0, 46);
        gl.addColorStop(0, h.c + '88');
        gl.addColorStop(1, h.c + '00');
        c.fillStyle = gl;
        c.fillRect(-46, -46, 92, 92);
        const bm = c.createLinearGradient(16, 0, 104, 0);
        bm.addColorStop(0, 'rgba(' + this.pal.beam + ',.75)');
        bm.addColorStop(1, 'rgba(' + this.pal.beam + ',0)');
        c.fillStyle = bm;
        c.beginPath();
        c.moveTo(16, -6);
        c.lineTo(104, -21);
        c.lineTo(104, 21);
        c.lineTo(16, 6);
        c.fill();
        const rr = (x: number, y: number, w: number, hh: number, r: number, fill: string): void => {
            c.fillStyle = fill;
            c.beginPath();
            c.roundRect(x, y, w, hh, r);
            c.fill();
        };
        rr(-12, -10.5, 8, 21, 2, '#05070A');
        rr(7, -10.5, 8, 21, 2, '#05070A');
        rr(-20, -9, 40, 18, 6, h.c);
        rr(-20, 3, 40, 6, 4, 'rgba(0,0,0,.18)');
        rr(2, -7, 7, 14, 2.5, '#10202A');
        rr(-15, -6.5, 5, 13, 2, '#10202A');
        rr(-9, -6.5, 10, 13, 2.5, 'rgba(255,255,255,.28)');
        rr(17, -7.5, 3, 4, 1, '#FFFFFF');
        rr(17, 3.5, 3, 4, 1, '#FFFFFF');
        rr(-20.5, -7.5, 2.5, 4.5, 1, '#FF3B30');
        rr(-20.5, 3, 2.5, 4.5, 1, '#FF3B30');
        c.restore();
    }
}

/**
 * Starts the hero. While the intro covers the page it waits, so the opening
 * shot (close behind the Front end car) is seen once the intro has gone.
 */
export function initRoadHero(): void {
    const root = document.querySelector<HTMLElement>('.rh');

    if (!root) {
        return;
    }

    if (document.documentElement.classList.contains('fi-lock')) {
        window.addEventListener('intro:done', () => new RoadHero(root), { once: true });
    } else {
        new RoadHero(root);
    }
}
