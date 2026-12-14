/** UI-only adapters. Preserve the legacy constructor and prototype descriptors via the existing class helper. */
type ClassHelper = (ctor: Function, descriptors?: (PropertyDescriptor & { key: PropertyKey })[]) => unknown;
type Styles = Record<string, string>;
type Render = (tag: string | ((props: any) => HTMLElement), props: Record<string, unknown> | null, ...children: unknown[]) => HTMLElement;
type ElementAction = (element: HTMLElement) => unknown;
export interface Modal {
  el?: HTMLElement;
  dom?: { el: HTMLElement };
  parentModal?: Modal;
  beforeShow?: () => boolean;
  hide(): unknown;
}
interface ModalManager { _modals: Modal[]; add(modal: Modal | null | undefined, independent?: boolean): void; hide(except?: Modal): boolean; readonly visible: boolean; }
export function createModalManagerClass(defineClass: ClassHelper, isHidden: (el: HTMLElement) => unknown) {
  function e(this: ModalManager) { this._modals = []; }
  const proto = e.prototype;
  proto.add = function (this: ModalManager, modal: Modal | null | undefined, independent?: boolean) {
    const manager = this;
    if (modal) { this._modals.push(modal); if (!independent) modal.beforeShow = function () { return manager.hide(modal.parentModal); }; }
  };
  proto.hide = function (this: ModalManager, except?: Modal) {
    return this._modals.filter(modal => modal !== except).map(modal => modal.hide()).some(Boolean);
  };
  return defineClass(e, [{ key: 'visible', get: function (this: ModalManager) {
    return this._modals.some(modal => (modal.el || modal.dom) && !isHidden(modal.el || modal.dom!.el));
  } }]) as new () => ModalManager;
}
interface ConfirmationProps { title: unknown; children: unknown; ok: () => unknown; decline: () => unknown; }
interface MessageDialog { el: HTMLElement; textEl: HTMLElement; show(html: string): void; confirm(title: unknown, content: unknown, onConfirm: () => unknown): void; resume(text: string, onChoice: (restart: boolean) => void, onDismiss: () => void): void; resumeDismiss?: () => void; hide(): unknown; }
export function createMessageDialogClass(defineClass: ClassHelper, render: Render, show: ElementAction, hide: ElementAction,
  closeButton: (onClose: () => unknown) => HTMLElement, layout: Styles, common: Styles, buttons: Styles, labels: Styles) {
  function e(this: MessageDialog, parent: HTMLElement) {
    const dialog = this;
    this.el = render('div', { class: [layout.menu, layout.center, common.hidden] },
      render('div', { class: [layout.inner, layout.message] }, closeButton(function () { return dialog.hide(); }),
        render('div', { ref: function (element: HTMLElement) { return dialog.textEl = element; } })));
    parent.appendChild(this.el);
  }
  const proto = e.prototype;
  proto.show = function (this: MessageDialog, html: string) { if (this.resumeDismiss) this.hide(); this.textEl.innerHTML = html; show(this.el); };
  proto.confirm = function (this: MessageDialog, title: unknown, content: unknown, onConfirm: () => unknown) {
    const dialog = this;
    if (this.resumeDismiss) this.hide();
    this.textEl.innerHTML = '';
    this.textEl.appendChild(render(nr, { title, decline: function () { return dialog.hide(); }, ok: function () { dialog.hide(); onConfirm(); } }, content));
    show(this.el);
  };
  // Use the original dialog and its native theme-aware buttons, not a second overlay.
  proto.resume = function (this: MessageDialog, text: string, onChoice: (restart: boolean) => void, onDismiss: () => void) {
    if (this.resumeDismiss) this.hide();
    const dialog = this;
    dialog.resumeDismiss = onDismiss;
    const choose = (restart: boolean) => {
      if (!dialog.resumeDismiss) return;
      dialog.resumeDismiss = undefined;
      dialog.hide();
      onChoice(restart);
    };
    dialog.el.classList.add('vp-resume-dialog');
    dialog.el.setAttribute('role', 'dialog');
    dialog.el.setAttribute('aria-label', 'Продолжить просмотр');
    dialog.textEl.innerHTML = '';
    const line = render('div', { class: [common.gutterBottom, common.footnote] });
    line.textContent = text;
    dialog.textEl.appendChild(line);
    dialog.textEl.appendChild(render('div', { class: [buttons.btnGroup, 'vp-resume-actions'] },
      render('button', { type: 'button', class: [buttons.button, buttons.primary], onClick: () => choose(false) }, 'Продолжить просмотр'),
      render('button', { type: 'button', class: [buttons.button, buttons.default], onClick: () => choose(true) }, 'Начать сначала')));
    show(dialog.el);
  };
  proto.hide = function (this: MessageDialog) {
    const dismiss = this.resumeDismiss;
    this.resumeDismiss = undefined;
    if (this.el.classList.contains('vp-resume-dialog')) {
      this.el.classList.remove('vp-resume-dialog');
      this.el.removeAttribute('role'); this.el.removeAttribute('aria-label');
    }
    const result = hide(this.el);
    dismiss?.();
    return result;
  };
  const Dialog = defineClass(e) as new (parent: HTMLElement) => MessageDialog;
  const nr = function (props: ConfirmationProps) {
    const {title, children, ok, decline} = props;
    return render('div', null, render('div', { class: [common.gutterBottom, common.title] }, title),
      render('div', { class: [common.gutterBottom, common.footnote] }, children),
      render('div', { class: [buttons.btnGroup, buttons.twoButtons] },
        render('button', { class: [buttons.button, buttons.default], onClick: decline }, labels.decline),
        render('button', { class: [buttons.button, buttons.primary], onClick: ok }, labels.proceed)));
  };
  return { Dialog, confirmationContent: nr };
}
interface LoadingOptions { up?: unknown; sm?: unknown; kind: string; }
interface LoadingLayout { Loading: LoadingOptions | HTMLElement; }
interface LoadingIndicator { el: HTMLElement; show(): void; hide(): void; }
export function createLoadingIndicatorClass(defineClass: ClassHelper, render: Render,
  defineProperty: (target: object, key: PropertyKey, value: unknown) => unknown,
  show: ElementAction, hide: ElementAction, styles: Styles, icons: Record<string, unknown>) {
  function e(this: LoadingIndicator, layout: LoadingLayout) {
    const options = () => layout.Loading as LoadingOptions;
    this.el = layout.Loading = render('div', { class: [styles.wrap, defineProperty({}, styles.up, options().up)] },
      render('div', { class: [styles.loader, defineProperty({}, styles.sm, options().sm)] }, icons[options().kind] || icons.blobs));
  }
  const proto = e.prototype;
  proto.show = function (this: LoadingIndicator) { show(this.el); };
  proto.hide = function (this: LoadingIndicator) { hide(this.el); };
  return defineClass(e) as new (layout: LoadingLayout) => LoadingIndicator;
}
export {createTapAnimationClass} from './notification-factory';
