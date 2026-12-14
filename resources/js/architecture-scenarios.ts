export type Tier = 'frontend' | 'api' | 'backend' | 'database';
export type Tone = 'neutral' | 'success' | 'error';

export interface Step {
    /** The tier doing the work, or receiving the packet. */
    tier: Tier;
    /** Which item inside the tier lights up. */
    part: string;
    title: string;
    text: string;
    code: string;
    /** When set, a packet travels to `tier` from here, through every tier in between, carrying this label. */
    packet?: { from: Tier; label: string };
    tone?: Tone;
    /** What the simulated browser form shows from this step on. */
    form?: { state: 'idle' | 'sending' | 'success' | 'error'; text: string };
    /** What the simulated users table shows from this step on. */
    row?: string;
}

export interface Scenario {
    form: { title: string; button: string };
    steps: Step[];
}

const sending = { state: 'sending', text: 'Sending…' } as const;

const login = (password: string): Step[] => [
    {
        tier: 'frontend',
        part: 'form',
        title: 'The visitor submits the form',
        text: 'JavaScript stops the normal page load, disables the button and prepares the request.',
        code: "form.addEventListener('submit', (event) => {\n  event.preventDefault();\n  send(new FormData(form));\n});",
        form: sending,
    },
    {
        tier: 'api',
        part: 'routes',
        title: 'An HTTP request reaches the API',
        text: 'Middleware starts the session, checks the CSRF token and limits repeated attempts. Then the router picks the controller.',
        code: `POST /login HTTP/1.1\nAccept: application/json\nX-CSRF-TOKEN: ••••••\n\nemail=abebe@example.com&password=${password}`,
        packet: { from: 'frontend', label: 'POST /login' },
    },
    {
        tier: 'backend',
        part: 'validation',
        title: 'The input is validated',
        text: 'Laravel checks the shape of the data before any business logic runs.',
        code: "$credentials = $request->validate([\n  'email' => ['required', 'email'],\n  'password' => ['required', 'string'],\n]);",
        packet: { from: 'api', label: 'Request' },
    },
    {
        tier: 'database',
        part: 'query',
        title: 'Laravel queries MySQL',
        text: 'The email is sent as a bound parameter, never pasted into the SQL, which prevents SQL injection.',
        code: 'SELECT * FROM users\nWHERE email = ?\nLIMIT 1;',
        packet: { from: 'backend', label: 'SELECT' },
        row: '7 · abebe@example.com · $2y$12$…',
    },
    {
        tier: 'backend',
        part: 'controller',
        title: 'The database returns one row',
        text: 'The row contains a password hash. The real password is never stored.',
        code: "id: 7\nemail: 'abebe@example.com'\npassword: '$2y$12$…'",
        packet: { from: 'database', label: '1 row' },
    },
];

export const scenarios: Record<string, Scenario> = {
    login: {
        form: { title: 'Log in', button: 'Log in' },
        steps: [
            ...login('••••••••'),
            {
                tier: 'backend',
                part: 'auth',
                title: 'The password matches',
                text: 'Laravel compares the submitted password with the stored hash, then gives the visitor a fresh session ID.',
                code: 'Hash::check($password, $user->password); // true\n$request->session()->regenerate();',
                tone: 'success',
            },
            {
                tier: 'frontend',
                part: 'javascript',
                title: 'A success response comes back',
                text: 'JavaScript reads the JSON and opens the dashboard. The browser keeps the session cookie for later requests.',
                code: 'HTTP/1.1 200 OK\nContent-Type: application/json\nSet-Cookie: session=…; HttpOnly\n\n{ "redirect": "/dashboard" }',
                packet: { from: 'backend', label: '200 OK' },
                tone: 'success',
                form: { state: 'success', text: 'Welcome back, Abebe' },
            },
        ],
    },
    'login-error': {
        form: { title: 'Log in', button: 'Log in' },
        steps: [
            ...login('•••••'),
            {
                tier: 'backend',
                part: 'auth',
                title: 'The password does not match',
                text: 'Laravel rejects the attempt. The message does not say whether the email or the password was wrong, so it gives nothing away.',
                code: 'Hash::check($password, $user->password); // false\n\nthrow ValidationException::withMessages([\n  \'email\' => __(\'auth.failed\'),\n]);',
                tone: 'error',
            },
            {
                tier: 'frontend',
                part: 'javascript',
                title: 'An error response comes back',
                text: 'JavaScript shows the message beside the form so the visitor can try again.',
                code: 'HTTP/1.1 422 Unprocessable Content\nContent-Type: application/json\n\n{ "errors": { "email": [\n  "These credentials do not match our records."\n] } }',
                packet: { from: 'backend', label: '422' },
                tone: 'error',
                form: { state: 'error', text: 'Credentials do not match' },
            },
        ],
    },
    register: {
        form: { title: 'Create account', button: 'Register' },
        steps: [
            {
                tier: 'frontend',
                part: 'form',
                title: 'The visitor submits the form',
                text: 'JavaScript collects the name, email and password, and prepares the request.',
                code: "const response = await fetch('/register', {\n  method: 'POST',\n  body: new FormData(form),\n});",
                form: sending,
            },
            {
                tier: 'api',
                part: 'routes',
                title: 'An HTTP request reaches the API',
                text: 'Middleware checks the CSRF token and the router passes the request to the registration controller.',
                code: 'POST /register HTTP/1.1\nAccept: application/json\nX-CSRF-TOKEN: ••••••\n\nname=Sara&email=sara@example.com&password=••••••••',
                packet: { from: 'frontend', label: 'POST /register' },
            },
            {
                tier: 'backend',
                part: 'controller',
                title: 'The controller starts validating',
                text: 'The API hands the request to the registration controller, which checks the required fields, the email format and the password length.',
                code: "$request->validate([\n  'name' => ['required'],\n  'email' => ['required', 'email', 'unique:users'],\n  'password' => ['required', 'min:8'],\n]);",
                packet: { from: 'api', label: 'Request' },
            },
            {
                tier: 'database',
                part: 'query',
                title: 'Validation asks: is this email taken?',
                text: "The 'unique' rule needs the database, so Laravel counts matching users.",
                code: 'SELECT COUNT(*) AS aggregate\nFROM users\nWHERE email = ?;',
                packet: { from: 'backend', label: 'SELECT' },
                row: 'no match for sara@example.com',
            },
            {
                tier: 'backend',
                part: 'validation',
                title: 'The email is available',
                text: 'The count is 0 and every other rule passes, so the request may continue.',
                code: 'aggregate: 0  // validation passes',
                packet: { from: 'database', label: 'count: 0' },
            },
            {
                tier: 'database',
                part: 'storage',
                title: 'The new user is saved',
                text: 'Laravel hashes the password first. Then MySQL writes the row to disk, where it persists.',
                code: "INSERT INTO users (name, email, password)\nVALUES (?, ?, ?);\n-- password is a bcrypt hash",
                packet: { from: 'backend', label: 'INSERT' },
                row: '8 · sara@example.com · $2y$12$…',
            },
            {
                tier: 'backend',
                part: 'auth',
                title: 'MySQL confirms, and the user is signed in',
                text: 'The database returns the new ID and Laravel starts an authenticated session.',
                code: '$user->id; // 8\nAuth::login($user);',
                packet: { from: 'database', label: 'id: 8' },
                tone: 'success',
            },
            {
                tier: 'frontend',
                part: 'javascript',
                title: 'A success response comes back',
                text: '201 means something new was created. JavaScript updates the page.',
                code: 'HTTP/1.1 201 Created\nContent-Type: application/json\n\n{ "id": 8, "name": "Sara" }',
                packet: { from: 'backend', label: '201 Created' },
                tone: 'success',
                form: { state: 'success', text: 'Account created. Hi, Sara!' },
            },
        ],
    },
    'register-error': {
        form: { title: 'Create account', button: 'Register' },
        steps: [
            {
                tier: 'frontend',
                part: 'form',
                title: 'The visitor submits incomplete details',
                text: 'Browser checks can be bypassed, so the server must never rely on them.',
                code: "email: 'sara@'\npassword: '123'",
                form: sending,
            },
            {
                tier: 'api',
                part: 'routes',
                title: 'An HTTP request reaches the API',
                text: 'The request is well formed, so it passes the middleware and reaches validation.',
                code: 'POST /register HTTP/1.1\nAccept: application/json\nX-CSRF-TOKEN: ••••••\n\nname=Sara&email=sara@&password=•••',
                packet: { from: 'frontend', label: 'POST /register' },
            },
            {
                tier: 'backend',
                part: 'validation',
                title: 'Validation stops the request',
                packet: { from: 'api', label: 'Request' },
                text: 'Two rules fail. The controller logic never runs and the database is never contacted.',
                code: "'email' => ['required', 'email', 'unique:users'], // fails\n'password' => ['required', 'min:8'],             // fails",
                tone: 'error',
                row: 'not contacted',
            },
            {
                tier: 'frontend',
                part: 'javascript',
                title: 'An error response comes back',
                text: 'Each message names its field, so JavaScript can show it in the right place.',
                code: 'HTTP/1.1 422 Unprocessable Content\nContent-Type: application/json\n\n{ "errors": {\n  "email": ["The email field must be a valid email address."],\n  "password": ["The password field must be at least 8 characters."]\n} }',
                packet: { from: 'backend', label: '422' },
                tone: 'error',
                form: { state: 'error', text: 'Please fix 2 fields' },
            },
        ],
    },
};
