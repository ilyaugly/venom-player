/** CSS loader primitives recovered from the embedded advertising bundle. */
interface LegacyModule { exports: any }
interface StyleOptions {
    attributes: unknown;
    options: unknown;
    setAttributes(element: HTMLStyleElement, attributes: unknown): void;
    insert(element: HTMLStyleElement, options: unknown): void;
}
interface LegacyStyle extends HTMLStyleElement { styleSheet?: { cssText: string } }
interface NonceRequire { nc?: string }

export function initializeStyleElement(module: LegacyModule): void {
    module.exports = function (options: StyleOptions) {
        const style = document.createElement('style');
        options.setAttributes(style, options.attributes);
        options.insert(style, options.options);
        return style;
    };
}
export function initializeStyleText(module: LegacyModule): void {
    module.exports = function (css: string, style: LegacyStyle) {
        if (style.styleSheet) style.styleSheet.cssText = css;
        else {
            while (style.firstChild) style.removeChild(style.firstChild);
            style.appendChild(document.createTextNode(css));
        }
    };
}
export function initializeCssTuple(module: LegacyModule): void {
    module.exports = function (tuple: any) { return tuple[1]; };
}
export function initializeStyleNonce(module: LegacyModule, _exports: unknown, require: NonceRequire): void {
    module.exports = function (style: HTMLStyleElement) {
        const nonce = require.nc;
        if (nonce) style.setAttribute('nonce', nonce);
    };
}
