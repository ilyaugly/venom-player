/** Local ad controls, retaining the original countdown and event semantics. */
interface AdControlEvents {
    once(event: string, handler: () => void): unknown;
    on(event: string, handler: (...args: any[]) => void): unknown;
    off?(event: string, handler: (...args: any[]) => void): unknown;
}
interface AdControlClasses { HM: string; iv: string; cL: string; vu: string }
type CreateButton = (tag: string, style?: object, props?: object) => HTMLButtonElement;
export function createAdControls(createElement: CreateButton, classes: AdControlClasses) {
    function he(container: HTMLElement, remaining: number, onReady: () => void, onSkip: () => void, events: AdControlEvents) {
        const button = createElement('button');
        button.classList.add(classes.HM, classes.iv, classes.cL);
        let closed = false, ready = false;
        const update = (position = 0) => {
            if (closed || ready || !Number.isFinite(position)) return;
            button.innerText = 'Пропустить рекламу через: ' + Math.max(0, Math.ceil(remaining - position));
            if (position >= remaining) {
                ready = true; button.classList.add(classes.vu); button.innerText = 'Пропустить рекламу'; onReady();
                button.onclick = () => { if (!closed) { cleanup(); onSkip(); } };
            }
        };
        const cleanup = () => { closed = true; events.off?.('vast.position', update); button.remove(); button.onclick = null; };
        events.once('AdStarted', () => { if (!closed) { container.appendChild(button); update(0); } });
        events.on('vast.position', update);
        events.once('AdStopped', cleanup);
        events.once('AdError', cleanup);
    }
    function pe(container: HTMLElement) {
        const button = createElement('button', {}, { innerHTML: '&#10005;' });
        button.style.cssText = 'z-index:1;direction:ltr;display:inline-block;width:15px;height:15px;position:absolute;top:1px;right:1px;padding:0;margin:0;font-size:13px;line-height:1;text-align:center;border:0;vertical-align:middle;color:#000;background-color:#fff;cursor:pointer;box-shadow:0 1px 3px 0 rgba(0, 0, 0, 0.8);box-sizing:border-box';
        return new Promise<MouseEvent>(function (resolve) { button.onclick = resolve; container.appendChild(button); });
    }
    return { he, pe };
}

/** A single-slot asynchronous queue. Use the original class helpers at the compatibility boundary. */
interface AdQueue {
    _tasks: Array<() => void>;
    _count: number;
    _run(): void;
    acquire(): Promise<() => void>;
}
interface AdQueueClassHelpers {
    checkClass: any;
    defineClass: any;
    inherit: any;
    getPrototype: any;
    returnDerived: any;
    nativeReflect: () => boolean;
}
export function createAdTaskQueue(helpers: AdQueueClassHelpers) {
    const {checkClass, defineClass, inherit, getPrototype, returnDerived, nativeReflect} = helpers;
    const base = defineClass(function e(this: AdQueue, count: number) {
        checkClass(this, e);
        this._tasks = [];
        this._count = count;
    }, [
        { key: '_run', value: function (this: AdQueue) {
            while (this._count > 0 && this._tasks.length > 0) {
                this._count--;
                this._tasks.shift()!();
            }
        } },
        { key: 'acquire', value: function (this: AdQueue) {
            const queue = this;
            return new Promise<() => void>(function (resolve) {
                queue._tasks.push(function () {
                    let released = false;
                    resolve(function () {
                        if (!released) {
                            released = true;
                            queue._count++;
                            queue._run();
                        }
                    });
                });
                ((window as Window & {setImmediate?: typeof setTimeout}).setImmediate || setTimeout)(queue._run.bind(queue));
            });
        } },
        { key: 'use', value: function <T>(this: AdQueue, task: () => Promise<T>) {
            return this.acquire().then(function (release) {
                return task().then(function (result) { release(); return result; }).catch(function (error) { release(); throw error; });
            });
        } }
    ]);
    function t(this: AdQueue) {
        checkClass(this, t);
        const args = [1];
        const parent = getPrototype(t);
        return returnDerived(this, nativeReflect() ? Reflect.construct(parent, args, getPrototype(this).constructor) : parent.apply(this, args));
    }
    inherit(t, base);
    return defineClass(t);
}
