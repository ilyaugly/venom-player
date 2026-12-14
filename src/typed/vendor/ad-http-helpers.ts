/** Embedded HTTP client helpers. Dynamic payload boundaries retain legacy coercion semantics. */
interface LegacyModule { exports: any }
type LegacyRequire = (id: number) => any;
type Callback = (...args: any[]) => any;
interface Utils {
    forEach(value: any, callback: (value: any, key: any) => void): void;
    trim(value: string): string;
}
interface CancelInstance { message: any; __CANCEL__?: boolean }
interface CancelTokenInstance { promise: Promise<any>; reason?: any }
interface InterceptorInstance { handlers: Array<{ fulfilled: any; rejected: any } | null> }

export function initializeCancel(module: LegacyModule): void {
    function t(this: CancelInstance, message: any) { this.message = message; }
    t.prototype.toString = function (this: CancelInstance) { return 'Cancel' + (this.message ? ': ' + this.message : ''); };
    t.prototype.__CANCEL__ = true;
    module.exports = t;
}
export function initializeParseHeaders(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const utils: Utils = require(9516);
    const single = ['age','authorization','content-length','content-type','etag','expires','from','host','if-modified-since','if-unmodified-since','last-modified','location','max-forwards','proxy-authorization','referer','retry-after','user-agent'];
    module.exports = function (raw: any) {
        let key: string, value: string, separator: number;
        const headers: Record<string, any> = {};
        if (raw) utils.forEach(raw.split('\n'), function (line) {
            separator = line.indexOf(':');
            key = utils.trim(line.substr(0, separator)).toLowerCase();
            value = utils.trim(line.substr(separator + 1));
            if (key) {
                if (headers[key] && single.indexOf(key) >= 0) return;
                headers[key] = key === 'set-cookie' ? (headers[key] ? headers[key] : []).concat([value]) : headers[key] ? headers[key] + ', ' + value : value;
            }
        });
        return headers;
    };
}
export function initializeTransformData(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const utils: Utils = require(9516);
    module.exports = function (data: any, headers: any, transforms: any) {
        utils.forEach(transforms, function (transform) { data = transform(data, headers); });
        return data;
    };
}
export function initializeCancelToken(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const Cancel = require(1928);
    function i(this: CancelTokenInstance, executor: any) {
        if (typeof executor !== 'function') throw new TypeError('executor must be a function.');
        let resolve!: (reason: any) => void;
        this.promise = new Promise(function (done) { resolve = done; });
        const token = this;
        executor(function (message: any) { if (!token.reason) { token.reason = new Cancel(message); resolve(token.reason); } });
    }
    i.prototype.throwIfRequested = function (this: CancelTokenInstance) { if (this.reason) throw this.reason; };
    i.source = function () {
        let cancel: Callback | undefined;
        return { token: new (i as unknown as new (executor: Callback) => CancelTokenInstance)(function (callback: Callback) { cancel = callback; }), cancel: cancel };
    };
    module.exports = i;
}
export function initializeInterceptorManager(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const utils: Utils = require(9516);
    function i(this: InterceptorInstance) { this.handlers = []; }
    i.prototype.use = function (this: InterceptorInstance, fulfilled: any, rejected: any) { return this.handlers.push({ fulfilled, rejected }) - 1; };
    i.prototype.eject = function (this: InterceptorInstance, id: number) { if (this.handlers[id]) this.handlers[id] = null; };
    i.prototype.forEach = function (this: InterceptorInstance, callback: Callback) { utils.forEach(this.handlers, function (handler) { if (handler !== null) callback(handler); }); };
    module.exports = i;
}
export function initializeIsCancel(module: LegacyModule): void {
    module.exports = function (value: any) { return !(!value || !value.__CANCEL__); };
}
export function initializeCombineUrls(module: LegacyModule): void {
    // Preserve engine-generated TypeError text for invalid legacy inputs.
    module.exports = function (e: any, t: any) { return t ? e.replace(/\/+$/, '') + '/' + t.replace(/^\/+/, '') : e; };
}
export function initializeIsAxiosError(module: LegacyModule): void {
    // Legacy null handling intentionally throws, rather than adding a guard.
    module.exports = function (value: any) { return typeof value === 'object' && true === value.isAxiosError; };
}
export function initializeEnhanceError(module: LegacyModule): void {
    module.exports = function (error: any, config: any, code: any, request: any, response: any) {
        error.config = config;
        if (code) error.code = code;
        error.request = request; error.response = response; error.isAxiosError = true;
        error.toJSON = function () { return { message: this.message, name: this.name, description: this.description, number: this.number, fileName: this.fileName, lineNumber: this.lineNumber, columnNumber: this.columnNumber, stack: this.stack, config: this.config, code: this.code }; };
        return error;
    };
}
export function initializeNormalizeHeader(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const utils: Utils = require(9516);
    module.exports = function (headers: any, normalizedName: any) {
        utils.forEach(headers, function (value, name) { if (name !== normalizedName && name.toUpperCase() === normalizedName.toUpperCase()) { headers[normalizedName] = value; delete headers[name]; } });
    };
}
export function initializeSettle(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const createError = require(7763);
    module.exports = function (resolve: Callback, reject: Callback, response: any) {
        const validateStatus = response.config.validateStatus;
        if (response.status && validateStatus && !validateStatus(response.status)) reject(createError('Request failed with status code ' + response.status, response.config, null, response.request, response));
        else resolve(response);
    };
}
export function initializeCreateError(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const enhanceError = require(5449);
    module.exports = function (message: any, config: any, code: any, request: any, response: any) {
        const error = new Error(message);
        return enhanceError(error, config, code, request, response);
    };
}
export function initializeSpread(module: LegacyModule): void {
    module.exports = function (callback: Callback) { return function (args: any) { return callback.apply(null, args); }; };
}
export function initializeBind(module: LegacyModule): void {
    module.exports = function (callback: Callback, receiver: any) {
        return function () {
            const args = new Array(arguments.length);
            for (let index = 0; index < args.length; index++) args[index] = arguments[index];
            return callback.apply(receiver, args);
        };
    };
}
export function initializeIsAbsoluteUrl(module: LegacyModule): void {
    module.exports = function (url: any) { return /^([a-z][a-z\d\+\-\.]*:)?\/\//i.test(url); };
}
export function initializeBuildFullPath(module: LegacyModule, _exports: unknown, require: LegacyRequire): void {
    const isAbsolute = require(9137), combine = require(4680);
    module.exports = function (base: any, requested: any) { return base && !isAbsolute(requested) ? combine(base, requested) : requested; };
}
