/** Recovered Axios config/URL utilities; legacy payloads retain dynamic types. */
interface LegacyModule { exports: any }
type LegacyRequire = (id: number) => any;
export function initializeAxiosAlias(module: LegacyModule, _exports: unknown, require: LegacyRequire): void { module.exports = require(8015); }
export function initializeQueryString(module: LegacyModule): void {
    function scalar(value: any): any {
        switch (typeof value) { case 'string': return value; case 'boolean': return value ? 'true' : 'false'; case 'number': return isFinite(value) ? value : ''; default: return ''; }
    }
    module.exports = function (value: any, separator: any, equals: any, name: any) {
        separator = separator || '&'; equals = equals || '=';
        if (value === null) value = undefined;
        if (typeof value === 'object') return Object.keys(value).map(function (key) {
            const prefix = encodeURIComponent(scalar(key)) + equals;
            return Array.isArray(value[key]) ? value[key].map(function (item: any) { return prefix + encodeURIComponent(scalar(item)); }).join(separator) : prefix + encodeURIComponent(scalar(value[key]));
        }).filter(Boolean).join(separator);
        return name ? encodeURIComponent(scalar(name)) + equals + encodeURIComponent(scalar(value)) : '';
    };
}
export function initializeBuildUrl(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const utils = require(9516);
    function encode(value: any): string { return encodeURIComponent(value).replace(/%3A/gi, ':').replace(/%24/gi, '$').replace(/%2C/gi, ',').replace(/%20/g, '+').replace(/%5B/gi, '[').replace(/%5D/gi, ']'); }
    module.exports = function (e: any, params: any, serializer: any) {
        if (!params) return e;
        let query: any;
        if (serializer) query = serializer(params);
        else if (utils.isURLSearchParams(params)) query = params.toString();
        else {
            const parts: string[] = [];
            utils.forEach(params, function (value: any, key: any) {
                if (value == null) return;
                if (utils.isArray(value)) key += '[]'; else value = [value];
                utils.forEach(value, function (item: any) {
                    if (utils.isDate(item)) item = item.toISOString(); else if (utils.isObject(item)) item = JSON.stringify(item);
                    parts.push(encode(key) + '=' + encode(item));
                });
            });
            query = parts.join('&');
        }
        if (query) { const hash = e.indexOf('#'); if (hash !== -1) e = e.slice(0, hash); e += (e.indexOf('?') === -1 ? '?' : '&') + query; }
        return e;
    };
}
export function initializeMergeConfig(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const utils = require(9516);
    module.exports = function (e: any, t: any) {
        t = t || {};
        const result: Record<string, any> = {};
        const secondOnly = ['url','method','data'];
        const deep = ['headers','auth','proxy','params'];
        const defaults = ['baseURL','transformRequest','transformResponse','paramsSerializer','timeout','timeoutMessage','withCredentials','adapter','responseType','xsrfCookieName','xsrfHeaderName','onUploadProgress','onDownloadProgress','decompress','maxContentLength','maxBodyLength','maxRedirects','transport','httpAgent','httpsAgent','cancelToken','socketPath','responseEncoding'];
        const direct = ['validateStatus'];
        function clone(first: any, second: any): any {
            if (utils.isPlainObject(first) && utils.isPlainObject(second)) return utils.merge(first, second);
            if (utils.isPlainObject(second)) return utils.merge({}, second);
            return utils.isArray(second) ? second.slice() : second;
        }
        function mergeDeep(key: string) {
            if (utils.isUndefined(t[key])) { if (!utils.isUndefined(e[key])) result[key] = clone(undefined, e[key]); }
            else result[key] = clone(e[key], t[key]);
        }
        utils.forEach(secondOnly, function (key: string) { if (!utils.isUndefined(t[key])) result[key] = clone(undefined, t[key]); });
        utils.forEach(deep, mergeDeep);
        utils.forEach(defaults, function (key: string) { if (utils.isUndefined(t[key])) { if (!utils.isUndefined(e[key])) result[key] = clone(undefined, e[key]); } else result[key] = clone(undefined, t[key]); });
        utils.forEach(direct, function (key: string) { if (key in t) result[key] = clone(e[key], t[key]); else if (key in e) result[key] = clone(undefined, e[key]); });
        const known = secondOnly.concat(deep).concat(defaults).concat(direct);
        utils.forEach(Object.keys(e).concat(Object.keys(t)).filter(function (key) { return known.indexOf(key) === -1; }), mergeDeep);
        return result;
    };
}
