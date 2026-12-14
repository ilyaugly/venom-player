/** Existing advertising transport. Network clients and DOM creation are injected by the host. */
interface TransportResponse { status: number; data?: unknown; }
interface TransportError { response?: unknown; code?: string; message?: string; }
interface AdNetworkDependencies {
    Ot: { isReady(): unknown; request(kind: string, url: string): Promise<TransportResponse> };
    Tt: () => { get(url: string, options: { withCredentials: boolean; timeout: number; cancelToken?: unknown }): Promise<any>; CancelToken?: {source(): {token: unknown; cancel(message?: string): void}} };
    ve: (delay: number) => Promise<unknown>;
    N: (tag: string, style: Record<string, unknown>, props: Record<string, unknown>) => any;
}
export function createAdNetworkTransport({ Ot, Tt, ve, N }: AdNetworkDependencies) {
    function St(e: string, t: number, n: boolean, signal?: AbortSignal): Promise<any> {
        const budget = Number.isFinite(t) && t > 0 ? t : 5000;
        const timeout = Object.assign(new Error('VAST request timeout'), {code:'ETIMEDOUT'});
        const cancelled = () => Object.assign(new Error('VAST request cancelled'), {name:'AbortError'});
        return new Promise((resolve, reject) => {
            if (signal?.aborted) { reject(cancelled()); return; }
            const controller = new AbortController();
            let settled = false;
            const finish = (ok: boolean, value?: unknown) => {
                if (settled) return;
                settled = true; clearTimeout(timer); signal?.removeEventListener('abort', abort);
                if (ok) resolve(value); else reject(value);
            };
            const abort = () => { finish(false,cancelled()); controller.abort(); };
            const timer = setTimeout(() => { finish(false,timeout); controller.abort(); }, budget);
            signal?.addEventListener('abort', abort, {once:true});
            Promise.resolve().then(() => {
                if (controller.signal.aborted) throw cancelled();
                return Ot.isReady() && e.startsWith('http') ? Pt(e,budget) : It(e,budget,n,controller.signal);
            }).then(value=>finish(true,value),error=>finish(false,error));
        });
    }
    const Pt = function (e: string, _t: number) { return Ot.request("txt", e); };
    function Ct(e: string, t?: (event: Event) => unknown, n?: (error?: any) => unknown): void {
        const r = new Image();
        if (t) r.onload = t;
        const onError = n || function () {};
        r.onerror = function () {
            if (!Ot.isReady()) return onError();
            Ot.request("bin", e).then(function (response) {
                const status = response.status;
                if (!(199 < status && status < 300)) throw 0;
            }).catch(onError);
        };
        r.src = e;
    }
    const jt = "https://cdn.jsdelivr.net";
    const Lt = function (e: unknown, t: unknown) { return N("script", {}, { onload: e, onerror: t }); };
    const It = function (e: string, t: number, n: boolean, signal?: AbortSignal): Promise<any> {
        const deadline = Date.now() + t;
        const get = (credentials: boolean) => {
            const remaining = deadline - Date.now();
            if (remaining <= 0) return Promise.reject(Object.assign(new Error('VAST request timeout'), {code:'ETIMEDOUT'}));
            if (signal?.aborted) return Promise.reject(Object.assign(new Error('VAST request cancelled'), {name:'AbortError'}));
            const client = Tt();
            const token = client.CancelToken?.source();
            const abort = () => token?.cancel('VAST request cancelled');
            signal?.addEventListener('abort', abort, {once:true});
            return Promise.resolve().then(() => {
                if (signal?.aborted) throw Object.assign(new Error('VAST request cancelled'), {name:'AbortError'});
                return client.get(e, {withCredentials:credentials, timeout:remaining, ...(token ? {cancelToken:token.token}: {})});
            }).then(value => { signal?.removeEventListener('abort',abort); return value; }, error => { signal?.removeEventListener('abort',abort); throw error; });
        };
        const fallback = (r: TransportError) => !signal?.aborted && n && Rt(r) ? get(false) : Promise.reject(r);
        return get(true).catch((r: TransportError) => !signal?.aborted && Mt(r) ? ve(25).then(() => get(true)).catch(fallback) : fallback(r));
    };
    const Mt = function (e: TransportError) { return !e.response && Boolean(e.code) && "ECONNABORTED" !== e.code && "ETIMEDOUT" !== e.code; };
    const Rt = function (e: TransportError) { return !Mt(e) && "Network Error" === e.message; };
    return { St, Pt, Ct, jt, Lt, It, Mt, Rt };
}
