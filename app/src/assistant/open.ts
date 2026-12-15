/** Opens Sahayak from anywhere, optionally asking a question straight away. */
export const openSahayak = (prompt?: string) => window.dispatchEvent(new CustomEvent('sahayak:open', { detail: prompt }));
