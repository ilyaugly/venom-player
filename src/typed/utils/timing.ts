type Args = unknown[];
export type Cancellable<T extends Args> = ((...args: T) => void) & { cancel(): void };
/** The legacy throttle includes a debounced trailing invocation. */
export function debounce<T extends Args>(callback: (...args: T) => unknown, delay: number): Cancellable<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wrapped = (...args: T): void => {
    clearTimeout(timer);
    timer = setTimeout(callback, delay, ...args);
  };
  wrapped.cancel = () => { clearTimeout(timer); };
  return wrapped;
}
export function throttle<T extends Args>(callback: (...args: T) => unknown, delay: number): Cancellable<T> {
  let last = 0;
  const trailing = debounce(invoke, delay);
  function invoke(...args: T): void {
    const now = Date.now();
    if (last + delay < now) { last = now; callback.apply(undefined, args); }
    else trailing.apply(undefined, args);
  }
  invoke.cancel = trailing.cancel;
  return invoke;
}
export function noop(): void {}
