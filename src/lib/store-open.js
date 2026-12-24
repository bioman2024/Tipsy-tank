// The site is a waitlist page unless it is built with VITE_STORE_OPEN=true.
export const storeOpen = import.meta.env?.VITE_STORE_OPEN === 'true';
