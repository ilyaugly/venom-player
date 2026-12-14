/** VAST resolution. Request transport and parsing are injected by the existing ad context. */
interface ResolverDependencies {
    request(url: any, timeout: number, retry: boolean, signal?: AbortSignal): Promise<any>;
    normalizeUrl(url: any): any;
    parse(xml: any, status: any): any;
    adsFromResponse(response: any): any[];
    mergeWrapper(wrapper: any, ad: any): any;
    isInline(ad: any): boolean;
    sequenced(ads: any): any[];
    standalone(ads: any): any[];
    spread(value: any): any[];
    iterate(value: any): { s(): void; n(): IteratorResult<any>; e(error: any): void; f(): void };
    createModel(ads: any[], version: any): any;
    reportError?(urls: string[], code: number, mapURL: (url: string) => string): void;
}
interface Resolution { signal?: AbortSignal; lastCode?: number; lastMessage?: string; failures: number; }
function vastError(message: string, vastCode: number): Error { return Object.assign(new Error(message), {vastCode}); }
function checkCancelled(signal?: AbortSignal): void { if (signal?.aborted) throw Object.assign(new Error('VAST request cancelled'), {name:'AbortError'}); }
function detail(error: unknown): string {
    const e=error as {message?:string; response?:{status?:number};code?:string};
    const status=e?.response?.status;
    if(typeof status==='number')return `HTTP ${status}`;
    return typeof e?.message==='string' ? e.message.replace(/https?:\/\/[^\s]+/gi,'[URL]').slice(0,200) : 'unknown error';
}
function requestCode(error: unknown): number { const e = error as {code?: string;message?: string}; return e?.code === 'ECONNABORTED' || e?.code === 'ETIMEDOUT' || /timeout/i.test(e?.message || '') ? 301 : 300; }
export function createVastResolver(deps: ResolverDependencies) {
    function redirectLimit(value: unknown): number {
        return typeof value === 'number' && Number.isFinite(value) ? Math.min(15, Math.max(0, Math.floor(value))) : 5;
    }
    async function resolveSequence(...args: any[]): Promise<any> {
        const redirects = args[1];
        const mapURL = args[2] || deps.normalizeUrl;
        const context: Resolution = args[3] || {failures:0};
        checkCancelled(context.signal);
        const ads: any[] = [];
        const iterator = deps.iterate(args[0] === undefined ? [] : args[0]);
        try {
            iterator.s();
            for (let item = iterator.n(); !item.done; item = iterator.n()) {
                const ad = item.value;
                if (deps.isInline(ad)) {
                    ads.push(ad);
                    continue;
                }
                checkCancelled(context.signal);
                const resolved = await resolveWrapper(ad, redirects, false, mapURL, context);
                if (!resolved.length && ad.fallbackOnNoAd) return undefined;
                ads.push.apply(ads, deps.spread(resolved));
            }
        } catch (error) { iterator.e(error); }
        finally { iterator.f(); }
        return ads.length && ads;
    }
    async function resolveStandalone(...args: any[]): Promise<any> {
        const redirects = args[1];
        const allowMultiple = args[2] === undefined || args[2];
        const mapURL = args[3] || deps.normalizeUrl;
        const context: Resolution = args[4] || {failures:0};
        checkCancelled(context.signal);
        const iterator = deps.iterate(args[0] === undefined ? [] : args[0]);
        try {
            iterator.s();
            for (let item = iterator.n(); !item.done; item = iterator.n()) {
                const ad = item.value;
                if (deps.isInline(ad)) return [ad];
                checkCancelled(context.signal);
                const resolved = await resolveWrapper(ad, redirects, allowMultiple, mapURL, context);
                if (resolved.length) return resolved;
            }
        } catch (error) { iterator.e(error); }
        finally { iterator.f(); }
        return null;
    }
    async function resolveWrapper(wrapper: any, ...args: any[]): Promise<any[]> {
        const redirects = redirectLimit(args[0]);
        const allowMultiple = args[1] === undefined || args[1];
        const mapURL = args[2] || deps.normalizeUrl;
        const context: Resolution = args[3] || {failures:0};
        checkCancelled(context.signal);
        const fail = (code: number, rootErrors: string[] = [], message?:string): any[] => { checkCancelled(context.signal); context.lastCode=code; context.lastMessage=message; context.failures++; try { deps.reportError?.(Array.from(new Set<string>([...(wrapper.errors || []), ...rootErrors])), code, mapURL); } catch (_) {} return []; };
        if (!redirects) return fail(302);
        if (typeof wrapper.vastAdTagURI !== 'string' || !wrapper.vastAdTagURI.trim()) return fail(303);
        let response: any;
        try { response = await deps.request(mapURL(wrapper.vastAdTagURI), 5000, true, context.signal); }
        catch (error) { checkCancelled(context.signal); return fail(requestCode(error), [], detail(error)); }
        checkCancelled(context.signal);
        if (response?.status === 204 || !response?.data) return fail(303);
        let ads: any[];
        try { ads = deps.adsFromResponse(response) || []; }
        catch (error) { const failure = error as {vastCode?:number;rootErrors?:string[]}; return fail(failure?.vastCode ?? 303, failure?.rootErrors, detail(error)); }
        if (!ads.length) return fail(303);
        ads.forEach(function (ad: any) { return deps.mergeWrapper(wrapper, ad); });
        let sequence = deps.sequenced(ads);
        let standalone = deps.standalone(ads);
        const multiple = allowMultiple && wrapper.allowMultipleAds === true;
        if (sequence.length === 1 && (multiple || !standalone.length)) standalone = [sequence.pop()].concat(deps.spread(standalone));
        if ((wrapper.followAdditionalWrappers ?? wrapper.followAdditonalWrappers ?? true) === false) {
            standalone = standalone.filter(deps.isInline);
            const fallback = sequence.find(function (ad) { return !deps.isInline(ad) && ad.fallbackOnNoAd; });
            sequence = fallback ? [] : sequence.filter(deps.isInline);
        }
        if (!multiple) { sequence = []; standalone = standalone.slice(0, 1); }
        const before = context.failures;
        const resolved = (await resolveSequence(sequence, redirects - 1, mapURL, context) || await resolveStandalone(standalone, redirects - 1, multiple, mapURL, context)) || [];
        checkCancelled(context.signal);
        // Descendant wrappers already carry inherited Error URLs; avoid re-reporting them.
        return resolved.length || context.failures !== before ? resolved : fail(303);
    }
    async function fetch(url: any, config: any, mapURL = deps.normalizeUrl, signal?: AbortSignal): Promise<any> {
        const context: Resolution = {signal, failures:0};
        checkCancelled(signal);
        const redirects = redirectLimit(config?.maxRedirects);
        const inline = config?.inlineXml;
        if (inline !== undefined && (typeof inline !== 'string' || inline.length>1024*1024 || /<!DOCTYPE|<!ENTITY/i.test(inline))) throw new Error('Invalid embedded VAST');
        let response: any;
        try { response = inline === undefined ? await deps.request(deps.normalizeUrl(url), 5000, true, signal) : {data:inline,status:200}; }
        catch(error) { checkCancelled(signal); throw vastError('VAST request failed: '+detail(error), requestCode(error)); }
        checkCancelled(signal);
        let document: any;
        try { document = deps.parse(response.data, response.status); }
        catch(error) {
            checkCancelled(signal);
            const failure = error as {vastCode?:number;rootErrors?:string[]};
            const code = failure?.vastCode ?? 303;
            if (failure?.rootErrors?.length) { try { deps.reportError?.(Array.from(new Set(failure.rootErrors)), code, mapURL); } catch (_) {} }
            throw vastError('VAST parse failed: '+detail(error), code);
        }
        const sequence = deps.sequenced(document.ads);
        const standalone = sequence.length === 1 ? [sequence.pop()].concat(deps.spread(deps.standalone(document.ads))) : deps.standalone(document.ads);
        const resolved = (await resolveSequence(sequence, redirects, mapURL, context) || await resolveStandalone(standalone, redirects, true, mapURL, context)) || [];
        checkCancelled(signal);
        if (!resolved.length) throw vastError('no resolved ads'+(context.lastMessage?': '+context.lastMessage:''), context.lastCode ?? 303);
        const maxAds = config?.maxAds;
        return deps.createModel(typeof maxAds==='number' && Number.isFinite(maxAds) && maxAds>=1 ? resolved.slice(0,Math.floor(maxAds)) : resolved, document.version);
    }
    return { resolveSequence, resolveStandalone, resolveWrapper, fetch };
}
