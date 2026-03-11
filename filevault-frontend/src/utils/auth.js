
export const setToken = (t) => sessionStorage.setItem("token", t);
export const getToken = () => sessionStorage.getItem("token");
export const clearToken = () => sessionStorage.removeItem("token");


export function decodeJwt(token) {
    try {
        const [, payload] = token.split('.');
        if (!payload) return null;
        const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
        return JSON.parse(decodeURIComponent(escape(json)));
    } catch {
        return null;
    }
}

export function isTokenValid(token) {
    if (!token) return false;
    const p = decodeJwt(token);
    if (!p || !p.exp) return false;
    const now = Date.now() / 1000;
    return p.exp > now;
}

export function currentPathWithQuery() {
    return window.location.pathname + window.location.search;
}
