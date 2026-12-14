import {createPlaylistLifecycle} from './playlist-lifecycle';
import {addDropdownSearch,addSliderSearch,addSidePlaylistSearch,PLAYLIST_SEARCH_THRESHOLD} from './playlist-search';
import type {TechnicalInfoPanel, InfoRow} from './technical-info';
/** Context-local UI factories. Legacy render/prototype boundaries retain dynamic values. */
export type ItemId = string | number;
export interface Episode { id: ItemId; title: string; episode?: number; blocked?: boolean; }
export interface EpisodeSelection { flat: Episode[]; current: Episode; changeEpisode(episode: Episode): unknown; }
export interface PlaylistLayout { Playlist: {ruclassic?: boolean}; mount(slot: unknown, element: HTMLElement): unknown; }
export interface Dropdown { el: HTMLElement; value: ItemId; mount(parent: HTMLElement): void; select(value: ItemId, notify?: boolean): void; close(): boolean; disposeSearch?(): void; slide(direction: number): void; togglePrevNext(): void; }
export type DropdownConstructor = new (items: ItemId[] | {list: ItemId[]; disabled?: ItemId[]}, selected: ItemId, onChange: (value: ItemId) => unknown, label?: (value: ItemId) => unknown, ruclassic?: boolean, searchLabel?: string, root?: HTMLElement) => Dropdown;
export interface PlaylistController { el?: HTMLElement; show?(): void; hide(): unknown; slide?(direction: number): void; }
export type PlaylistConstructor = new (layout: PlaylistLayout, selection: EpisodeSelection) => PlaylistController;
export interface ContextMenuLayout { ContextMenu: unknown; mount(slot: unknown, element: HTMLElement): unknown; }
export interface ContextMenuActions { copyUrl(withTime: boolean, after: () => unknown): unknown; requestReport?: () => unknown; }
export interface ContextMenu { technicalInfo?: TechnicalInfoPanel; keyboardInfo?: TechnicalInfoPanel; el: HTMLElement; show(event: MouseEvent | TouchEvent): void; hide(): unknown; }
export type ContextMenuConstructor = new (layout: ContextMenuLayout, actions: ContextMenuActions, showBrand?: boolean, info?: {wrapper: HTMLElement; read: () => InfoRow[]; beforeShow: () => void}) => ContextMenu;
type Styles = Record<string, string>;
type ClassTools = { A: (ctor: Function) => any };
type PropertyTools = { A: (object: Record<string, unknown>, key: string, value: unknown) => any };
type CommonStyles = { A: Styles };
type Labels = { Q: Record<string, string> };
type BrowserFlags = { Fr?: boolean; lB?: boolean; mU?: boolean };
type Theme = { A4: Record<string, unknown> };
type Timing = { nF: (callback: (...args: any[]) => unknown, delay: number) => any };
type DomTools = { tT: (tag: unknown, props: Record<string, unknown> | null, ...children: unknown[]) => any; L$: (element: HTMLElement, className: string) => unknown; Yf: (element: HTMLElement, className: string) => unknown; lU: (element: HTMLElement, hidden: boolean) => unknown; VG: (element: HTMLElement) => unknown; WU: (element: HTMLElement) => unknown; SU: (element: HTMLElement, notify?: boolean) => any; };
export {createContextMenuClass} from './context-menu-factory';

/** Ruclassic's native playlist DOM, with the same selection contract as Venom. */
const ruclassicGroups = new WeakMap<HTMLElement, RuclassicDropdown>();
export class RuclassicDropdown implements Dropdown {
  readonly el: HTMLElement;
  readonly title: HTMLButtonElement;
  readonly listEl: HTMLElement;
  private items = new Map<ItemId, HTMLButtonElement>();
  private disabled: ItemId[];
  private search?: ReturnType<typeof addDropdownSearch>;
  constructor(input: ItemId[] | {list: ItemId[]; disabled?: ItemId[]}, public value: ItemId,
    private onChange: (value: ItemId) => unknown, private label: (value: ItemId) => unknown = value => value, searchLabel?: string, root?: HTMLElement) {
    const values = Array.isArray(input) ? input : input.list;
    this.disabled = Array.isArray(input) ? [] : input.disabled || [];
    this.el = document.createElement('div'); this.el.className = 'playlist-group';
    ruclassicGroups.set(this.el, this);
    this.title = document.createElement('button'); this.title.type = 'button'; this.title.className = 'playlist-title';
    this.title.setAttribute('aria-expanded', 'false');
    this.title.setAttribute('aria-haspopup', 'true');
    this.title.textContent = values.indexOf(value) >= 0 ? String(label(value) ?? '') : 'Выбрать';
    this.title.title = this.title.textContent;
    this.title.disabled = !values.length || values.length === 1 && values[0] === value;
    this.listEl = document.createElement('div'); this.listEl.className = 'playlist-dropdown';
    this.listEl.setAttribute('aria-hidden', 'true');
    for (const id of values) {
      const button = document.createElement('button'); button.type = 'button';
      button.textContent = String(label(id) ?? ''); button.title = button.textContent;
      button.disabled = this.disabled.indexOf(id) >= 0;
      button.classList.toggle('is-active', id === value);
      button.setAttribute('aria-pressed', String(id === value));
      button.onclick = event => { event.stopPropagation(); if (!button.disabled && !this.el.closest('.vp-error-lock')) this.select(id); };
      this.items.set(id, button); this.listEl.appendChild(button);
    }
    if(searchLabel)this.search=addDropdownSearch(this.listEl,searchLabel,()=>Array.from(this.items.values()),root);
    this.title.onclick = event => { event.stopPropagation(); if (!this.title.disabled && !this.el.closest('.vp-error-lock')) this.toggle(); };
    this.el.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.close()) { event.preventDefault(); event.stopPropagation(); this.title.focus(); return; }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      if (!this.el.classList.contains('is-open')) {
        if (event.target !== this.title || this.title.disabled || !event.key.startsWith('Arrow')) return;
        this.toggle();
      }
      event.preventDefault(); event.stopPropagation();
      const enabled = Array.from(this.items.values()).filter(button => !button.disabled && !button.classList.contains('vp-search-hidden'));
      if (!enabled.length) return;
      const index = enabled.indexOf(this.el.ownerDocument.activeElement as HTMLButtonElement);
      const selected = enabled.indexOf(this.items.get(this.value)!);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1 : index < 0 ? Math.max(0, selected) : Math.max(0, Math.min(enabled.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
      enabled[next].focus({preventScroll:true}); enabled[next].scrollIntoView({block:'nearest'});
    });
    this.el.appendChild(this.title); this.el.appendChild(this.listEl);
  }
  disposeSearch(): void {this.search?.dispose();this.search=undefined;}
  mount(parent: HTMLElement): void { parent.appendChild(this.el); }
  toggle(): void {
    if (this.close()) return;
    this.el.dispatchEvent(new CustomEvent('venom-ruclassic-dropdown-open', {bubbles:true}));
    const parent = this.el.closest('.vp-ruclassic-playlist') || this.el.parentElement;
    if (parent) Array.from(parent.querySelectorAll<HTMLElement>('.playlist-group.is-open')).forEach(group => ruclassicGroups.get(group)?.close());
    this.el.classList.add('is-open'); this.title.setAttribute('aria-expanded', 'true'); this.listEl.setAttribute('aria-hidden', 'false');
    this.search?.reset();
    this.fitList();
    this.listEl.scrollTop = 0;
    const active = this.items.get(this.value);
    if (active && active.offsetTop + active.offsetHeight > this.listEl.clientHeight) this.listEl.scrollTop = active.offsetTop;
  }
  fitList(): void {
    const root = this.el.closest<HTMLElement>('.vp-theme-ruclassic');
    if (!root) return;
    const bounds = root.getBoundingClientRect(), title = this.title.getBoundingClientRect();
    const bar = root.querySelector('.bottom_dUl')?.getBoundingClientRect();
    const maxBottom = bar && bar.top > title.bottom + 35 ? bar.top - 6 : bounds.bottom - 6;
    this.listEl.style.maxHeight = Math.max(0, maxBottom - title.bottom - 3) + 'px';
    this.listEl.style.maxWidth = Math.max(0, Math.min(330, bounds.width - 12)) + 'px';
    this.listEl.style.left = '0px'; this.listEl.style.right = 'auto';
    const width = this.listEl.getBoundingClientRect().width;
    this.listEl.style.left = Math.min(0, bounds.right - 6 - title.left - width) + 'px';
  }
  close(): boolean {
    const opened = this.el.classList.contains('is-open'); this.el.classList.remove('is-open');
    this.title.setAttribute('aria-expanded', 'false'); this.listEl.setAttribute('aria-hidden', 'true'); return opened;
  }
  select(value: ItemId, notify = true): void {
    if (!notify && this.value === value) return;
    this.close(); if (!this.items.has(value) || this.disabled.indexOf(value) >= 0 || this.value === value) return;
    const old = this.items.get(this.value); old?.classList.remove('is-active'); old?.setAttribute('aria-pressed', 'false');
    this.value = value; const next = this.items.get(value)!; next.classList.add('is-active'); next.setAttribute('aria-pressed', 'true');
    this.title.textContent = String(this.label(value) ?? ''); this.title.title = this.title.textContent; this.title.disabled = this.items.size <= 1;
    if (notify) this.onChange(value);
  }
  slide(direction: number): void { this.listEl.scrollTop += direction * this.listEl.clientHeight; }
  togglePrevNext(): void { /* native scroll area */ }
}

/** Refit only currently open Ruclassic dropdowns, on container resize. */
export function refitRuclassicDropdowns(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('.playlist-group.is-open').forEach(group => ruclassicGroups.get(group)?.fitList());
}

export function createDropdownClass(a: ClassTools, g: DomTools, r: PropertyTools, b: BrowserFlags, vn: Styles, Ee: CommonStyles, ke: Labels, Ae: Theme, it: Styles, gn: (...value: Record<string, unknown>[]) => Record<string, unknown>): DropdownConstructor {
  return function (this: any) { function e(this: any, e: any, t: any, n: any, i: any, ruclassic?: boolean, searchLabel?: string, root?: HTMLElement) { if (ruclassic) return new RuclassicDropdown(e, t, n, i, searchLabel, root); var o = this; void 0 === i && (i = function (e: any) { return e; }), this.onChange = n, this.label = i, this.value = t, this.items = {}; var a = Array.isArray(e) ? e : e.list, s = function (t: any) { return Array.isArray(e.disabled) && e.disabled.includes(t); }; this.nativeSelect=!!b.Fr && !(searchLabel && a.length>=PLAYLIST_SEARCH_THRESHOLD); if (this.nativeSelect) {
        var c = a.every(function (e: any) { return Number.isInteger(e); }) ? Number : function (e: any) { return e; };
        this.el = (0, g.tT)("div", { class: vn.withArrow + " " + Ee.A.hideOnMini }, (0, g.tT)("select", { onChange: function (e: any) { return o.select(c(e.target.value)); } }, (!t || !a.length) && (0, g.tT)("option", null, ke.Q.select), a.map(function (e: any) { return (0, g.tT)("option", { value: e, selected: e === t, disabled: s(e) }, i(e)); })));
    }
    else {
        var u = (0, r.A)((0, r.A)({}, vn.bgFill, Ae.A4.hoverBg), vn.textColor, !Ae.A4.hoverBg);
        this.el = (0, g.tT)("div", { class: [vn.dropdown, Ee.A.hideOnMini, (0, r.A)({}, vn.innerIndent, Ae.A4.innerIndent)] }, (0, g.tT)("div", { class: [vn.head, u], onClick: function () { (0, g.L$)(o.el, vn.opened), b.lB && o.togglePrevNext(); if(o.el.classList.contains(vn.opened))o.search?.reset(); } }, (0, g.tT)("span", { class: vn.headText, ref: function (e: any) { return o.activeEl = e; } }, t ? i(t) : ke.Q.select), (0, g.tT)("div", { class: vn.icon }, "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 14 14\"><path d=\"M13.7 3.3c.4.4.4 1 0 1.4l-6 6c-.4.4-1 .4-1.4 0l-6-6c-.4-.4-.4-1 0-1.4s1-.4 1.4 0L7 8.6l5.3-5.3c.4-.4 1-.4 1.4 0\"/></svg>")), (0, g.tT)("div", { class: vn.dyn }, (0, g.tT)("div", { class: vn.menu, ref: function (e: any) { return o.listEl = e; } }, a.map(function (e: any) { return (0, g.tT)("div", { class: [vn.item, gn((0, r.A)((0, r.A)((0, r.A)({}, vn.active, e === t), vn.blocked, s(e)), vn.underline, Ae.A4.dropdownUnderline), u)], onClick: function () { return !s(e) && o.select(e); }, ref: function (t: any) { return o.items[e] = t; } }, i(e)); })), b.lB && (0, g.tT)("div", { class: vn.tvScroll }, (0, g.tT)("button", { class: [it.button, vn.prev], onClick: function () { return o.slide(-1); }, ref: function (e: any) { return o.prevEl = e; } }, "↑"), (0, g.tT)("button", { class: [it.button, vn.next], onClick: function () { return o.slide(1); }, ref: function (e: any) { return o.nextEl = e; } }, "↓"))));
    if(searchLabel && this.listEl && !b.lB)this.search=addDropdownSearch(this.listEl,searchLabel,()=>Object.values(this.items) as HTMLElement[],root);
    } } var t = e.prototype; return t.disposeSearch = function (this: any) { this.search?.dispose(); this.search=undefined; }, t.mount = function (this: any, e: any) { e.appendChild(this.el); }, t.select = function (this: any, e: any, t: any) { void 0 === t && (t = !0), this.close(), e !== this.value && (this.value = e, this.nativeSelect || (this.activeEl.textContent = this.label(e), (0, g.Yf)(this.items[e], vn.active)), t && this.onChange(e)); }, t.close = function (this: any) { var e = this.el.classList.contains(vn.opened); return this.el.classList.remove(vn.opened), e; }, t.slide = function (this: any, e: any) { var t = this, n = this.listEl; if (n && n.children[1]) {
        var r = n.children[1].offsetTop - n.firstChild.offsetTop, i = Math.floor(n.clientHeight / r);
        n.scrollTop += e * i * r, setTimeout(function () { t.togglePrevNext(); }, 450);
    } }, t.togglePrevNext = function (this: any) { var e = this.listEl, t = this.prevEl, n = this.nextEl; (0, g.lU)(t, e.scrollTop < 9), (0, g.lU)(n, e.scrollTop + 9 > e.scrollHeight - e.clientHeight); }, (0, a.A)(e); }();
}

export function createEpisodeSliderClass(a: ClassTools, g: DomTools, r: PropertyTools, S: Timing, In: Styles, it: Styles, ke: Labels, observeIntersectionOnce: (element: HTMLElement, callback: () => unknown) => unknown): PlaylistConstructor {
  return function (this: any) { function e(this: any, e: any, t: any) { var n = this, i = t.flat, o = t.current, a = t.changeEpisode, s = (0, g.tT)("div", { class: In.slider }, (0, g.tT)("button", { class: [it.button, In.prev], onClick: function () { return n.slide(-1); }, ref: function (e: any) { return n.prevEl = e; } }), (0, g.tT)("div", { class: In.list, ref: function (e: any) { return n.listEl = e; }, onScroll: (0, S.nF)(function () { return n.togglePrevNext(); }, 300) }, i.map(function (e: any, t: any) { return (0, g.tT)("div", { class: [In.item, (0, r.A)({}, In.active, e.id === o.id)], onClick: function () { return a(e); } }, (0, g.tT)("div", { class: In.content }, t + 1, " ", ke.Q.episode)); })), (0, g.tT)("button", { class: [it.button, In.next], onClick: function () { return n.slide(1); }, ref: function (e: any) { return n.nextEl = e; } })); e.mount(e.Playlist, s), this.search=addSliderSearch(this.listEl,()=>Array.from(this.listEl.children).filter((el:any)=>!el.classList.contains("vp-search-empty")) as HTMLElement[],()=>false,"Поиск серии",()=>this.togglePrevNext(),e.wrapper), this.togglePrevNext(); var c = this.listEl.getElementsByClassName(In.active)[0]; c && (this.observer=observeIntersectionOnce(this.listEl, function () { return (0, g.VG)(c); })); } var t = e.prototype; return t.slide = function (this: any, e: any) { var t = this.listEl; const item=t&&Array.from(t.children).find((el:any)=>el.offsetWidth&&!el.classList.contains("vp-search-empty")) as HTMLElement|undefined; if (item) {
        var n = Math.max(1,item.clientWidth + 2 * item.offsetLeft), r = Math.max(1,Math.floor(t.clientWidth / n));
        t.scrollLeft += e * r * n;
    } }, t.togglePrevNext = function (this: any) { var e = this.listEl; (0, g.lU)(this.prevEl, e.scrollLeft < 5), (0, g.lU)(this.nextEl, e.scrollLeft + 10 > e.scrollWidth - e.clientWidth); }, t.dispose = function(this:any){this.search?.dispose();this.observer?.disconnect();}, t.hide = function () { return !1; }, (0, a.A)(e); }();
}

export function createEpisodeListClass(a: ClassTools, g: DomTools, r: PropertyTools, Ye: () => (...classes: unknown[]) => string, Lt: Styles, Ee: CommonStyles, zn: (onClose: () => unknown) => HTMLElement, Hn: Styles, b: BrowserFlags, it: Styles, ke: Labels): PlaylistConstructor {
  return function (this: any) { function e(this: any, e: any, t: any) { var n = this, i = t.flat, o = t.current, a = t.changeEpisode; this.el = (0, g.tT)("div", { class: Ye()(Lt.menu, Lt.right, Ee.A.hidden) }, (0, g.tT)("div", { class: Lt.header }, zn(function () { return n.hide(); })), (0, g.tT)("div", { class: Lt.body }, (0, g.tT)("ul", { class: Hn.seasons, ref: function (e: any) { return n.listElement = e; } }, (0, g.tT)("li", { class: Ye()(Hn.season, Hn.active, Hn.opened, (0, r.A)({}, Hn.tv, b.lB)) }, (0, g.tT)("button", { class: Ye()(it.button, Hn.expand) }, ke.Q.episodes), (0, g.tT)("ul", { class: Hn.episodes }, i.map(function (e: any, t: any) { return (0, g.tT)("li", { class: Ye()(Hn.episode, (0, r.A)({}, Hn.active, e.id === o.id)), onClick: function (t: any) { t.stopPropagation(), n.hide() && a(e); } }, (0, g.tT)("button", { class: Ye()(it.button, (0, r.A)({}, Hn.blocked, e.blocked)) }, e.episode || t + 1)); })))))), e.mount(e.Playlist, this.el); if(!b.lB)this.disposeSearch=addSidePlaylistSearch(this.listElement,Hn.season,Hn.episode,Hn.opened,"Поиск сезона","Поиск серии",e.wrapper); } var t = e.prototype; return t.dispose=function(this:any){this.disposeSearch?.();}, t.show = function (this: any) { var e, t; null == (e = this.beforeShow) || e.call(this), (0, g.WU)(this.el), null == (t = this.listElement.getElementsByTagName("button")[0]) || t.focus(); }, t.hide = function (this: any) { var e, t = (0, g.SU)(this.el, !0); return t && (null == (e = this.onHide) || e.call(this)), t; }, (0, a.A)(e); }();
}

export function createEpisodeDropdownClass(a: ClassTools, bn: DropdownConstructor): PlaylistConstructor {
  return function (this: any) { function e(this: any, e: any, t: any) { this.dropdown = new bn(e.Playlist.ruclassic ? {list:t.flat.map(function (item:any) { return item.id; }),disabled:t.flat.filter(function (item:any) { return item.blocked; }).map(function (item:any) { return item.id; })} : t.flat.map(function (e: any) { return e.id; }), t.current.id, function (e: any) { var n = t.flat.find(function (t: any) { return e === t.id; }); t.changeEpisode(n); }, function (e: any) { return t.flat.find(function (t: any) { return e === t.id; }).title; }, !!e.Playlist.ruclassic, "Поиск серии", e.wrapper), e.mount(e.Playlist, this.dropdown.el); } return e.prototype.dispose=function(this:any){this.dropdown.disposeSearch?.();}, e.prototype.hide = function (this: any) { return this.dropdown.close(); }, (0, a.A)(e); }();
}

/** Recovered playlist presentation helpers; context dependencies are bound in initialization order. */
type RenderTools = Pick<DomTools, "tT">;
type IconTheme = { Kk: Record<string, unknown> };
type ClassNames = () => (...classes: unknown[]) => string;
export interface PreviewEpisode { title: string; mini?: string }
export interface SeasonListItem { disabled?: boolean; select?: (event: unknown) => unknown; back?: boolean; active?: boolean; children?: unknown }
export interface FoldMenuContent { row?: boolean; left?: boolean; children?: unknown }
export interface MenuLayout { Playlist: { kind?: string }; PlaylistBtn: unknown; mount(slot: unknown, element: HTMLElement): unknown }
export interface MenuSelection { seasons?: unknown; open?: boolean }
export interface MenuController { show(): unknown; onHide?: () => unknown }
type MenuConstructor = new (layout: MenuLayout, selection: MenuSelection) => MenuController;
type PreviewLoader = (url: string, success: () => unknown, failure: () => unknown) => unknown;

export function createEpisodeNavigationButton(g: RenderTools, at: unknown, Ee: CommonStyles, $e: unknown, Ze: Styles, ke: Labels, Ae: IconTheme, loadImage: PreviewLoader) {
  return function Sn(e: string, t: PreviewEpisode, n: (episode: PreviewEpisode) => unknown) { var r: HTMLImageElement, i = t.mini, o = (0, g.tT)(at, { onClick: function (e: Event) { e.stopPropagation(); if(!(e.currentTarget as HTMLElement)?.closest("[data-vp-disable-episode-navigation]")) n(t); }, class: ["episode-" + e, Ee.A.hideOnMini] }, (0, g.tT)($e, { position: "top-left" }, (0, g.tT)("span", { class: Ze["preview-container"] }, (0, g.tT)("span", { class: Ze["preview-thumbnail"] }, i && (0, g.tT)("img", { src: i, width: "160", height: "90", ref: function (e: HTMLImageElement) { return r = e; }, alt: "Предпросмотр" })), (0, g.tT)("span", { class: Ze["preview-content"] }, (0, g.tT)("span", { class: Ze["preview-footnote"] }, "next" === e ? ke.Q.next : ke.Q.prev, " ", ke.Q.episode), (0, g.tT)("br", null), (0, g.tT)("span", { class: Ze["preview-title"] }, t.title)))), Ae.Kk[e]); return i && loadImage(i, function () { return r.src = i!; }, function () { return r.parentElement!.removeChild(r); }), o; };
}

export function createSeasonListItem(g: RenderTools, Rn: (event: unknown) => unknown, Ye: ClassNames, In: Styles, r: PropertyTools) {
  return function Dn(e: SeasonListItem) { return (0, g.tT)("div", { onClick: e.disabled ? Rn : e.select, class: Ye()(In.item, (0, r.A)((0, r.A)((0, r.A)({}, In.back, e.back), In.active, e.active), In.blocked, e.disabled)) }, (0, g.tT)("div", { class: In.content }, e.children)); };
}

export function createPlaylistCloseButton(g: RenderTools, it: Styles, tt: unknown) {
  return function zn(e: unknown, t?: string) { return (0, g.tT)("button", { onclick: e, class: [it.button, it.icon, it.close, t] }, tt); };
}

export function createPlaylistControllerFactory(Gn: MenuConstructor, Xn: MenuConstructor, Bn: MenuConstructor, Nn: MenuConstructor, Vn: MenuConstructor, Wn: MenuConstructor, b: BrowserFlags, g: RenderTools, at: unknown, Ee: CommonStyles, $e: unknown, ke: Labels, Ae: IconTheme) {
  return function createPlaylistController(e: MenuLayout, t: MenuSelection) { var n = e.Playlist.kind; if ("dropdown" == n)
        return t.seasons ? new Gn(e, t) : new Xn(e, t); if ("slider" == n)
        return t.seasons ? new Bn(e, t) : new Nn(e, t); var r = t.seasons ? new Vn(e, t) : new Wn(e, t); !b.Fr && t.open && r.show(); var i = (0, g.tT)(at, { class: Ee.A.hideOnMini, onClick: function () { return r.show(); } }, (0, g.tT)($e, { position: "left" }, ke.Q.playlist), Ae.Kk.episodes); return e.mount(e.PlaylistBtn, i), r.onHide = function () { return i.focus(); }, r; };
}

export function createFoldMenuContent(g: RenderTools, Lt: Styles, it: Styles, Ee: CommonStyles, r: PropertyTools) {
  return function er(e: FoldMenuContent) { var t = e.row, n = e.left, i = e.children; return (0, g.tT)("div", { class: [Lt.menu, Lt.dot, it.btnGroup, Ee.A.hidden, (0, r.A)((0, r.A)({}, it.column, !t), Lt.left, n)] }, i); };
}

/** Compose the existing playlist UI once for each player context. The component
 * factories keep their original selection/disabled behavior; only wiring lives here. */
export interface PlaylistUiDependencies {
  createModel: () => Parameters<typeof import('./season-controls').createSeasonSliderClass>[0];
  a: Parameters<typeof import('./season-controls').createSeasonSliderClass>[1] & ClassTools;
  g: Parameters<typeof import('./season-controls').createSeasonListClass>[2] & DomTools;
  r: PropertyTools;
  c: Parameters<typeof import('./season-controls').createSeasonSliderClass>[4];
  s: Parameters<typeof import('./season-controls').createSeasonSliderClass>[5];
  l: Parameters<typeof import('./season-controls').createSeasonSliderClass>[6];
  o: Parameters<typeof import('./season-controls').createSeasonSliderClass>[7];
  probe: () => boolean | undefined;
  createSeasonSliderClass: typeof import('./season-controls').createSeasonSliderClass;
  createSeasonListClass: typeof import('./season-controls').createSeasonListClass;
  createSeasonDropdownClass: typeof import('./season-controls').createSeasonDropdownClass;
  installSliderStyles: () => Styles;
  installListStyles: () => Styles;
  Ee: CommonStyles;
  Ye: ClassNames;
  it: Styles;
  S: Parameters<typeof import('./season-controls').createSeasonSliderClass>[13];
  ke: Labels;
  observeIntersectionOnce: (element: HTMLElement, callback: () => unknown) => unknown;
  Lt: Styles;
  tt: unknown;
  b: BrowserFlags;
  bn: DropdownConstructor;
  vn: Styles;
  at: unknown;
  $e: unknown;
  Ze: Styles;
  Ae: IconTheme;
  loadImage: PreviewLoader;
}
export function createPlaylistUi(deps: PlaylistUiDependencies) {
  const {createModel, a, g, r, c, s, l, o, probe, createSeasonSliderClass, createSeasonListClass, createSeasonDropdownClass, installSliderStyles, installListStyles,
    Ee, Ye, it, S, ke, observeIntersectionOnce, Lt, tt, b, bn, vn, at, $e, Ze, Ae, loadImage} = deps;
  // Match each original lazy Reflect probe independently; exceptions must not cache.
  const lazyProbe = () => {
    let cached: boolean | undefined;
    return () => cached === undefined ? (cached = !!probe()) : cached;
  };
  const navigationButton = createEpisodeNavigationButton(g, at, Ee, $e, Ze, ke, Ae, loadImage);
  const PlaylistModel = createModel();
  const sliderStyles = installSliderStyles();
  const seasonItem = createSeasonListItem(g, event => event, Ye, sliderStyles, r);
  const seasonSlider = createSeasonSliderClass(PlaylistModel, a, g, r, c, s, l, o, lazyProbe(), sliderStyles, Ee, Ye, it, S, seasonItem, ke, observeIntersectionOnce);
  const episodeSlider = createEpisodeSliderClass(a, g, r, S, sliderStyles, it, ke, observeIntersectionOnce);
  const closeButton = createPlaylistCloseButton(g, it, tt);
  const listStyles = installListStyles();
  const seasonList = createSeasonListClass(PlaylistModel, a, g, r, c, s, l, lazyProbe(), Ye, Lt, Ee, closeButton, listStyles, b, it, ke, observeIntersectionOnce);
  const episodeList = createEpisodeListClass(a, g, r, Ye, Lt, Ee, closeButton, listStyles, b, it, ke);
  const seasonDropdown = createSeasonDropdownClass(PlaylistModel, a, g, r, c, s, l, lazyProbe(), bn, ke, vn);
  const episodeDropdown = createEpisodeDropdownClass(a, bn);
  // The legacy router chooses the layout-specific constructor at runtime. Its
  // historical public structural type does not express the six distinct modes.
  const controller = createPlaylistControllerFactory(
    seasonDropdown as unknown as MenuConstructor, episodeDropdown as unknown as MenuConstructor,
    seasonSlider as unknown as MenuConstructor, episodeSlider as unknown as MenuConstructor,
    seasonList as unknown as MenuConstructor, episodeList as unknown as MenuConstructor,
    b, g, at, Ee, $e, ke, Ae);
  return {navigationButton, closeButton, controller:(layout:MenuLayout,selection:MenuSelection)=>createPlaylistLifecycle(layout,selection,controller,PlaylistModel)};
}
