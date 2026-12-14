import { getDefaultOptions as __venomDirect0 } from "./getDefaultOptions.mjs";
import { getLocalizedLabels as __venomDirect1 } from "../compatibility-modules/getLocalizedLabels.mjs";
import { getThemeContext as __venomDirect2 } from "./getThemeContext.mjs";
function __venomExport_hasOwn(object,key){return Object.prototype.hasOwnProperty.call(object,key);}
function __venomExport_defineExports(exports,getters){for(const key in getters)if(__venomExport_hasOwn(getters,key)&&!__venomExport_hasOwn(exports,key))Object.defineProperty(exports,key,{enumerable:true,get:getters[key]});}
function __venomExport_markModule(exports){if(typeof Symbol!=='undefined'&&Symbol.toStringTag)Object.defineProperty(exports,Symbol.toStringTag,{value:'Module'});Object.defineProperty(exports,'__esModule',{value:true});}
function __venomExport_defaultGetter(value){const getter=value&&value.__esModule?function(){return value.default;}:function(){return value;};__venomExport_defineExports(getter,{a:getter});return getter;}
const contexts = new WeakMap();
export function getThemeLoader(context) {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state = { exports: {} };
    contexts.set(context, state);
    var e = state, t = state.exports, n = context;
    __venomExport_defineExports(t, { A4: function () { return s; }, EQ: function () { return c; }, Kk: function () { return a; }, Mc: function () { return f; } });
    var themeLoaderOps = (function () { var exports = {};
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadTheme = loadTheme;
function loadTheme(requested, normalized, load, getVersion, messages, setIcons, setControls, getStyles, setStyles) {
    var error = function (name) { return Object.assign(new Error(messages[name]), { name: name }); };
    return load('./theme-' + normalized).then(function (theme) {
        var version = theme.version, icons = theme.icons, layout = theme.layout, controls = theme.controls, styles = theme.styles;
        if (getVersion() !== version)
            throw error('themeWrongVersion');
        setIcons(icons);
        setControls(controls);
        var previous = getStyles();
        if (previous != null)
            previous.unuse();
        setStyles(styles);
        styles.use();
        return { name: requested, layout: layout, styles: styles };
    }, function () { throw error('themeLoadFailed'); });
}

return exports; }());
    var themeSelectionOps = (function () { var exports = {};
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeTheme = normalizeTheme;
function normalizeTheme(name) {
    var names = ['modern', 'classic', 'metro', 'simple', 'tuber', 'ruclassic'];
    return names.includes(name) ? name : 'venom';
}

return exports; }());
    var r, i = __venomDirect0(n), o = __venomDirect1(n), a = {}, s = {};
    function c(e) { u = l(e); return themeLoaderOps.loadTheme(e, u, __venomDirect2(n), function () { return i.rE; }, o.Q, function (icons) { a = icons; }, function (controls) { s = controls; }, function () { return r; }, function (styles) { r = styles; }); }
    var u = "venom", l = function (e) { return themeSelectionOps.normalizeTheme(e); }, f = { get modern() { return "modern" === u; }, get venom() { return "venom" === u; }, get classic() { return "classic" === u; }, get metro() { return "metro" === u; }, get simple() { return "simple" === u; }, get tuber() { return "tuber" === u; } };
    return state.exports;
}
