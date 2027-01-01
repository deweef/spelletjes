export function fromBase64(text) {
    return Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));
}
/** Without padding. */
export function toBase64Url(bytes) {
    let text = "";
    for (const byte of bytes)
        text += String.fromCharCode(byte);
    return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function fromBase64Url(text) {
    try {
        return fromBase64(text.replace(/-/g, "+").replace(/_/g, "/"));
    }
    catch {
        return null;
    }
}
