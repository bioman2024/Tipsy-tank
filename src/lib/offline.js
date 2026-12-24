// True only for `vite --mode offline` (npm run preview:offline / build:offline).
// @ts-ignore -- Vite only substitutes this exact `import.meta.env` form; keep it as is.
export const isOffline = import.meta.env?.MODE === 'offline';
