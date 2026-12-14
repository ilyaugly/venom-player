export type Subscriber<T> = (value: T) => unknown;
export interface ReadableValue<T> {
  readonly value: T;
  subscribe(listener: Subscriber<T>): number;
}
export interface ReactiveValue<T> extends ReadableValue<T> {
  value: T;
  watch(listener: Subscriber<T>): number;
  observe(listener: Subscriber<T>): () => void;
  dispose(): Subscriber<T>[];
  map<U>(transform: (value: T) => U): ReadableValue<U>;
}
/** Retains original synchronous ordering and single pending reentrant update. */
export function createReactiveValue<T = undefined>(initial?: T): ReactiveValue<T | undefined> {
  type Value = T | undefined;
  let current = initial;
  let notifying = false;
  const listeners: Subscriber<Value>[] = [];
  const pending: Value[] = [];
  const observers = new Set<{listener:Subscriber<Value>}>();
  const subscribe = (listener: Subscriber<Value>) => listeners.push(listener);
  return {
    get value() { return current; },
    set value(next: Value) {
      if (current === next) return;
      if (notifying) {
        if (pending.length) console.warn('to many changes in reactive subs');
        else pending.push(next);
        return;
      }
      notifying = true;
      current = next;
      listeners.forEach(listener => listener(next));
      for(const observer of Array.from(observers))if(observers.has(observer))observer.listener(next);
      notifying = false;
      if (pending.length) this.value = pending.pop();
    },
    dispose: () => { observers.clear(); return listeners.splice(0); },
    observe(listener) { const observer={listener}; observers.add(observer); return ()=>{observers.delete(observer);}; },
    watch: subscribe,
    subscribe,
    map<U>(transform: (value: Value) => U): ReadableValue<U> {
      const parent = this;
      return { get value() { return transform(current); }, subscribe: listener => parent.subscribe(value => listener(transform(value))) };
    }
  };
}
