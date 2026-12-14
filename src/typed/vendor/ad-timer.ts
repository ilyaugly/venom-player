/** The original visibility timer preserves its descriptor shape and restart semantics. */
interface AdTimer {
    duration: number;
    listeners: Array<() => void>;
    completed: boolean;
    timer?: number;
    timerComplete(): void;
    endTimer(): void;
}
export function createAdTimer(defineClass: any, checkClass: any) {
    return defineClass(function e(this: AdTimer, duration: number) {
        checkClass(this, e);
        this.duration = duration;
        this.listeners = [];
        this.completed = false;
    }, [
        { key: 'timerComplete', value: function (this: AdTimer) { this.completed = true; this.listeners.forEach(function (listener) { return listener(); }); } },
        { key: 'elapsed', value: function (this: AdTimer, listener: any) { if (typeof listener === 'function') this.listeners.push(listener); } },
        { key: 'start', value: function (this: AdTimer) { this.endTimer(); this.timer = setTimeout(this.timerComplete.bind(this), this.duration); } },
        { key: 'stop', value: function (this: AdTimer) { this.endTimer(); } },
        { key: 'endTimer', value: function (this: AdTimer) { if (this.timer) { clearTimeout(this.timer); this.listeners.length = 0; } } },
        { key: 'dispose', value: function (this: AdTimer) { this.endTimer(); } }
    ]);
}
