/** Recovered CSS list, DOM adapters and style lifecycle. Each initializer owns its original module-local state. */
interface LegacyModule { id: number; exports: any }
interface LegacyRequire { (id: number): any; d(target: any, getters: Record<string, () => any>): void; n(value: any): () => any }
type CssTuple = any[];
interface CssList extends Array<CssTuple> { i(source: CssTuple[] | string, media?: any, deduplicate?: boolean, supports?: any, layer?: any): void }
interface StyleRecord { css: any; media: any; sourceMap: any; supports: any; layer: any }
interface StyleAPI { update(record: StyleRecord): void; remove(): void }
interface StyleOptions { base?: any; byIndex?: number; domAPI(options: StyleOptions): StyleAPI }

export function initializeCssList(module: LegacyModule): void {
    module.exports = function (render: (tuple: CssTuple) => string) {
        const list = [] as unknown as CssList;
        list.toString = function (this: CssList) {
            return this.map(function (tuple) {
                let css = '';
                const layered = tuple[5] !== undefined;
                if (tuple[4]) css += '@supports ('.concat(tuple[4], ') {');
                if (tuple[2]) css += '@media '.concat(tuple[2], ' {');
                if (layered) css += '@layer'.concat(tuple[5].length > 0 ? ' '.concat(tuple[5]) : '', ' {');
                css += render(tuple);
                if (layered) css += '}';
                if (tuple[2]) css += '}';
                if (tuple[4]) css += '}';
                return css;
            }).join('');
        };
        list.i = function (this: CssList, source, media, deduplicate, supports, layer) {
            if (typeof source === 'string') source = [[null, source, undefined]];
            const seen: Record<string, boolean> = {};
            if (deduplicate) for (let index = 0; index < this.length; index++) {
                const id = this[index][0];
                if (id != null) seen[id] = true;
            }
            for (let index = 0; index < source.length; index++) {
                const tuple = ([] as any[]).concat(source[index]);
                if (deduplicate && seen[tuple[0]]) continue;
                if (layer !== undefined) {
                    if (tuple[5] !== undefined) tuple[1] = '@layer'.concat(tuple[5].length > 0 ? ' '.concat(tuple[5]) : '', ' {').concat(tuple[1], '}');
                    tuple[5] = layer;
                }
                if (media) {
                    if (tuple[2]) tuple[1] = '@media '.concat(tuple[2], ' {').concat(tuple[1], '}');
                    tuple[2] = media;
                }
                if (supports) {
                    if (tuple[4]) { tuple[1] = '@supports ('.concat(tuple[4], ') {').concat(tuple[1], '}'); tuple[4] = supports; }
                    else tuple[4] = ''.concat(supports);
                }
                list.push(tuple);
            }
        };
        return list;
    };
}

export function initializeStyleTarget(module: LegacyModule): void {
    const targets: Record<string, any> = {};
    module.exports = function (selector: string, element: HTMLElement) {
        if (targets[selector] === undefined) {
            let target: any = document.querySelector(selector);
            if (window.HTMLIFrameElement && target instanceof window.HTMLIFrameElement) {
                try { target = target.contentDocument!.head; } catch (_) { target = null; }
            }
            targets[selector] = target;
        }
        const target = targets[selector];
        if (!target) throw new Error("Couldn't find a style target. This probably means that the value for the 'insert' parameter is invalid.");
        target.appendChild(element);
    };
}

export function initializeStyleDomAPI(module: LegacyModule): void {
    module.exports = function (options: any): StyleAPI {
        if (typeof document === 'undefined') return { update: function () {}, remove: function () {} };
        const style = options.insertStyleElement(options);
        return {
            update: function (record: StyleRecord) {
                let css = '';
                if (record.supports) css += '@supports ('.concat(record.supports, ') {');
                if (record.media) css += '@media '.concat(record.media, ' {');
                const layered = record.layer !== undefined;
                if (layered) css += '@layer'.concat(record.layer.length > 0 ? ' '.concat(record.layer) : '', ' {');
                css += record.css;
                if (layered) css += '}';
                if (record.media) css += '}';
                if (record.supports) css += '}';
                if (record.sourceMap && typeof btoa !== 'undefined') css += '\n/*# sourceMappingURL=data:application/json;base64,'.concat(btoa(unescape(encodeURIComponent(JSON.stringify(record.sourceMap)))), ' */');
                options.styleTagTransform(css, style, options.options);
            },
            remove: function () { if (style.parentNode !== null) style.parentNode.removeChild(style); }
        };
    };
}

export function initializeStyleInjection(module: LegacyModule): void {
    const styles: {identifier: string; updater: (record?: StyleRecord) => void; references: number}[] = [];
    function find(identifier: string): number {
        for (let index = 0; index < styles.length; index++) if (styles[index].identifier === identifier) return index;
        return -1;
    }
    function install(record: StyleRecord, options: StyleOptions) {
        const dom = options.domAPI(options);
        dom.update(record);
        return function (next?: StyleRecord) {
            if (!next) { dom.remove(); return; }
            if (next.css === record.css && next.media === record.media && next.sourceMap === record.sourceMap && next.supports === record.supports && next.layer === record.layer) return;
            dom.update(record = next);
        };
    }
    function add(list: CssTuple[], options: StyleOptions): string[] {
        const counts: Record<string, number> = {}, identifiers: string[] = [];
        for (let index = 0; index < list.length; index++) {
            const tuple = list[index], id = options.base ? tuple[0] + options.base : tuple[0];
            const count = counts[id] || 0, identifier = ''.concat(id, ' ').concat(String(count));
            counts[id] = count + 1;
            const existing = find(identifier);
            const record = { css: tuple[1], media: tuple[2], sourceMap: tuple[3], supports: tuple[4], layer: tuple[5] };
            if (existing !== -1) { styles[existing].references++; styles[existing].updater(record); }
            else { const updater = install(record, options); options.byIndex = index; styles.splice(index, 0, {identifier, updater, references: 1}); }
            identifiers.push(identifier);
        }
        return identifiers;
    }
    module.exports = function (list: CssTuple[], options: StyleOptions) {
        let identifiers = add(list = list || [], options = options || {} as StyleOptions);
        return function (next: CssTuple[]) {
            next = next || [];
            for (let index = 0; index < identifiers.length; index++) styles[find(identifiers[index])].references--;
            const updated = add(next, options);
            for (let index = 0; index < identifiers.length; index++) {
                const position = find(identifiers[index]);
                if (styles[position].references === 0) { styles[position].updater(); styles.splice(position, 1); }
            }
            identifiers = updated;
        };
    };
}

export function initializeSkipButtonStyles(module: LegacyModule, exports: any, require: LegacyRequire): void {
    require.d(exports, { HM: function () { return "skipBtn__btn"; }, cL: function () { return "skipBtn__reset"; }, iv: function () { return "skipBtn__skip"; }, vu: function () { return "skipBtn__active"; } });
    const tuple = require.n(require(1601));
    const list = require.n(require(6314))()(tuple());
    list.push([module.id, ".skipBtn__reset{background-color:transparent;border:0;color:inherit;direction:ltr;float:none;font-family:Arial,Tahoma,sans-serif;font-size:1em;font-stretch:inherit;font-variant:inherit;line-height:1em;list-style:none;margin:0;padding:0;text-align:left;text-transform:none;vertical-align:baseline;-webkit-tap-highlight-color:rgba(255,255,255,0);box-sizing:border-box}.skipBtn__btn{display:inline-block;font-size:12px;outline:none;padding:10px}.skipBtn__skip{background-color:rgba(33,33,33,.6);bottom:18%;color:#fff;cursor:default;float:left;pointer-events:none;position:absolute}.skipBtn__skip.skipBtn__active{background:#fff 0!important;box-shadow:0 2px 8px 0 rgba(0,0,0,.8);color:#000;cursor:pointer;pointer-events:all}.skipBtn__skip.skipBtn__active:hover{box-shadow:none}", '']);
    exports.Ay = list;
}

export function initializeAdAspectStyles(module: LegacyModule, exports: any, require: LegacyRequire): void {
    require.d(exports, { Lw: function () { return "index__overlay"; }, di: function () { return "index__aspect"; }, vk: function () { return "index__clickable"; } });
    const tuple = require.n(require(1601));
    const list = require.n(require(6314))()(tuple());
    list.push([module.id, ".index__aspect{max-height:100%;overflow:hidden;position:relative;width:100%}.index__aspect:before{content:\"\";display:block;padding-bottom:56.25%}.index__aspect .index__clickable,.index__aspect iframe:not(.index__overlay),.index__aspect video{height:100%!important;left:0!important;position:absolute!important;top:0!important;width:100%!important}", '']);
    exports.Ay = list;
}
