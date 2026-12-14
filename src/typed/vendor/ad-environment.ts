/** Browser environment helpers. All browser access remains deferred until the adapter initializes. */
export function createAdUrlNormalizer(T: (...args: any[]) => void) {
    function O(e: unknown): string {
        if (!e || typeof e !== "string") return "";
        e = e.trim();
        const url = e as string;
        const protocol = ["https:", "about:"].includes(location.protocol) ? "https:" : "http:";
        if (protocol === "https:" && url.startsWith("http:")) {
            const updated = "https:" + url.substring(5);
            T("protocol force updated for: %s", updated);
            return updated;
        }
        return url.startsWith("//") ? protocol + url : url;
    }
    return O;
}
interface AdDocumentDependencies {
    L: (...args: any[]) => void;
    I: boolean;
    D: (target: Document, event: string, callback: () => void) => void;
    M: (target: Document, event: string, callback: () => void) => void;
    E: () => unknown;
}
type FrameContext = "on page" | "same domain iframe" | "cross domain iframe";
export function createAdDocumentEnvironment({ L, I, D, M, E }: AdDocumentDependencies) {
    let z: FrameContext | undefined;
    const F = function (): Promise<void> {
        return new Promise<void>(function (e) {
            if (U()) return e();
            L("wait doc ready");
            if (I) D(document, "DOMContentLoaded", e);
            else M(document, "readystatechange", function () { if (U()) e(); });
        });
    };
    const U = function (): boolean { return ["complete", "interactive"].includes(document.readyState); };
    const H = function (e: unknown): boolean { return typeof e === "function" && /\[native code]/.test(e.toString()); };
    const q = "cross domain iframe";
    function V(): FrameContext {
        if (z) return z;
        try {
            if (window.top === window) return z = "on page";
            let e: Window = window, t = 0;
            while (e.parent !== e && t < 1000) {
                if (e.parent.document.domain !== e.document.domain) return z = q;
                e = e.parent;
                t++;
            }
            return z = "same domain iframe";
        } catch (_error) { return z = q; }
    }
    function Q(): boolean {
        return true !== document.hidden && (V() === q || !document.hasFocus || top!.document.hasFocus());
    }
    function initialize(): void {
        L("iFrame ctx: %s", V());
        L("In focus: %s", Q());
        L("ancestor: %o", E());
        F().then(function () { L("doc ready"); });
    }
    return { F, U, H, V, Q, initialize };
}
