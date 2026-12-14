/** Promise/event lifecycle helpers. Preserve the original timeout and listener semantics. */
interface Emitter {
    once(event: string, callback: any): any;
    on(event: string, callback: any): any;
    off(event: string, callback: any): any;
    listeners(event: string): any[];
    emit(event: string, ...args: any[]): any;
}
export function waitForAdEvent(emitter: Emitter, events: string[]): Promise<any> {
    let listener: any;
    const promise = new Promise(function (resolve) {
        listener = resolve;
        events.forEach(function (event) { emitter.once(event, listener); });
    });
    // Promise.finally is already required by the original runtime; keep the ES2017 lib setting.
    return (promise as Promise<any> & { finally(callback: () => void): Promise<any> }).finally(function () { events.forEach(function (event) { emitter.off(event, listener); }); });
}
export function withAdTimeout(promise: PromiseLike<any>, timeout: number, reason?: any): Promise<any> {
    return new Promise(function (resolve, reject) {
        const error = reason || 't_out_' + timeout;
        const timer = setTimeout(function () { reject(error); }, timeout);
        Promise.resolve(promise).then(value => { clearTimeout(timer); resolve(value); }, failure => { clearTimeout(timer); reject(failure); });
    });
}
export function forwardAdEvents(source: Emitter, target: Emitter, events: string[], exclude?: string[]): void {
    if (exclude) events = events.filter(function (event) { return !exclude.includes(event); });
    const pending = events.filter(function (event) {
        if (!target.listeners(event).length) return true;
        source.on(event, target.emit.bind(target, event));
        return false;
    });
    if (pending.length) target.on('newListener', function (event: string) {
        if (pending.includes(event) && !target.listeners(event).length) source.on(event, target.emit.bind(target, event));
    });
}
