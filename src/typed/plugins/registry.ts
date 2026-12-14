/** Per-player synchronous extension lifecycle. No remote scripts are loaded. */
export interface PluginScope {
  /** Register ownership immediately, including before setup finishes. */
  defer(cleanup: ()=>void): void;
  /** Automatically owned UI contribution (public player plugins). */
  registerUI(contribution: import('../ui/slot-manager').UIContribution): ()=>void;
  /** DOM subscriptions automatically removed on failure or disposal. */
  listen(target: EventTarget, type: string, listener: EventListenerOrEventListenerObject, options?: boolean|AddEventListenerOptions): void;
}
export interface Plugin<Player> { id: string; setup(player: Player, scope: PluginScope): void | (()=>void) }
export class PluginRegistry<Player> {
  private entries = new Map<string, {cleanups: (()=>void)[]; closed: boolean}>();
  private closed = false;
  constructor(private readonly player: Player) {}
  has(id: string): boolean { return this.entries.has(id); }
  list(): string[] { return Array.from(this.entries.keys()); }
  private drain(entry: {cleanups: (()=>void)[]; closed: boolean}): unknown[] {
    entry.closed = true;
    const errors: unknown[] = [];
    while (entry.cleanups.length) { try { entry.cleanups.pop()!(); } catch (error) { errors.push(error); } }
    return errors;
  }
  use(plugin: Plugin<Player>): void {
    if (this.closed) throw new Error('Plugin registry is closed');
    if (!plugin || typeof plugin.id !== 'string' || !plugin.id.trim() || typeof plugin.setup !== 'function') throw new TypeError('Invalid plugin');
    const id = plugin.id;
    if (this.entries.has(id)) throw new Error('Duplicate plugin: ' + id);
    const entry = {cleanups: [] as (()=>void)[], closed: false};
    this.entries.set(id, entry);
    const defer = (cleanup: ()=>void) => {
      if (typeof cleanup !== 'function') throw new TypeError('Plugin cleanup must be a function');
      if (entry.closed) cleanup(); else entry.cleanups.push(cleanup);
    };
    const scope: PluginScope = {defer, registerUI: (contribution) => {
      if (entry.closed) throw new Error('Plugin scope is closed');
      const ui = (this.player as unknown as {ui?: import('../ui/slot-manager').UIRegistration}).ui;
      if (!ui) throw new Error('UI registry unavailable');
      const cleanup = ui.register(contribution); defer(cleanup); return cleanup;
    }, listen(target, type, listener, options) {
      if (entry.closed) throw new Error('Plugin scope is closed');
      const capture = typeof options === 'boolean' ? options : !!options?.capture;
      target.addEventListener(type, listener, options);
      defer(()=>target.removeEventListener(type, listener, capture));
    }};
    try {
      const cleanup = plugin.setup(this.player, scope);
      if (cleanup !== undefined) defer(cleanup);
    } catch (error) {
      if (this.entries.get(id) === entry) this.entries.delete(id);
      const cleanupErrors = this.drain(entry);
      if (cleanupErrors.length) throw Object.assign(new Error('Plugin setup and rollback failed: '+id), {cause:error, errors:cleanupErrors});
      throw error;
    }
  }
  remove(id: string): boolean {
    const entry = this.entries.get(id); if (!entry) return false;
    this.entries.delete(id); const errors = this.drain(entry);
    if (errors.length===1) throw errors[0];
    if (errors.length>1) throw Object.assign(new Error('Plugin cleanup failed: '+id), {errors});
    return true;
  }
  dispose(): unknown[] {
    if (this.closed) return [];
    this.closed = true; const errors: unknown[] = [];
    const ids = Array.from(this.entries.keys()).reverse();
    for (const id of ids) { const entry = this.entries.get(id); if (entry) { this.entries.delete(id); errors.push(...this.drain(entry)); } }
    return errors;
  }
}
