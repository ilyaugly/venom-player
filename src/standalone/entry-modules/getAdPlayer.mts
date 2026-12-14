/* AD_TYPED_IMPORTS_START */
import { initializeStyleElement, initializeStyleText, initializeCssTuple, initializeStyleNonce } from '../../typed/vendor/ad-style-helpers.ts';
import { initializeCancel, initializeParseHeaders, initializeTransformData, initializeCancelToken, initializeInterceptorManager, initializeIsCancel, initializeCombineUrls, initializeIsAxiosError, initializeEnhanceError, initializeNormalizeHeader, initializeSettle, initializeCreateError, initializeSpread, initializeBind, initializeIsAbsoluteUrl, initializeBuildFullPath } from '../../typed/vendor/ad-http-helpers.ts';
import { initializeSkipButtonStyles, initializeStyleInjection, initializeCssList, initializeStyleTarget, initializeStyleDomAPI, initializeAdAspectStyles } from '../../typed/vendor/ad-css-runtime.ts';
import { initializeAxiosAlias, initializeMergeConfig, initializeQueryString, initializeBuildUrl } from '../../typed/vendor/ad-request-config.ts';
import { initializeObjectKeysIterator, initializeAwaitValue, initializeAdEvents } from '../../typed/vendor/ad-runtime-primitives.ts';
import { initializeCookies, initializeSameOrigin, initializeDispatchRequest, initializeAxiosConstructor, initializeXhrAdapter, initializeAxiosDefaults, initializeAxiosInstance, initializeAxiosUtilities } from '../../typed/vendor/ad-axios-runtime.ts';
import { initializeIteratorValues, initializeAsyncGenerator, initializeAsyncIterator, initializeTypeOf, initializeRegeneratorFacade, initializeRegeneratorGlobal, initializeGeneratorDefine, initializeAsyncResult, initializeGeneratorRuntime } from '../../typed/vendor/ad-regenerator-runtime.ts';
import { initializeEventEmitter } from '../../typed/vendor/ad-event-emitter.ts';
import { createVastParser } from '../../typed/vendor/ad-vast-parser.ts';
import { createVastModel } from '../../typed/vendor/ad-vast-model.ts';
import { createCreativeSelector } from '../../typed/vendor/ad-creative-selection.ts';
import { waitForAdEvent, withAdTimeout, forwardAdEvents } from '../../typed/vendor/ad-lifecycle-helpers.ts';
import { createVastResolver } from '../../typed/vendor/ad-vast-resolver.ts';
import { createAdTimer } from '../../typed/vendor/ad-timer.ts';
import { createAdControls, createAdTaskQueue } from '../../typed/vendor/ad-controls-queue.ts';
import { createViewMetrics, createAdViewability } from '../../typed/vendor/ad-viewability.ts';
import { createAdDomHelpers, createAdMediaProgress } from '../../typed/vendor/ad-dom-media.ts';
import { createAdVideoCreative, createAdStaticCreative } from '../../typed/vendor/ad-playback-creatives.ts';
import { createAdStaticFormats } from '../../typed/vendor/ad-static-formats.ts';
import { createVpaidController } from '../../typed/vendor/ad-vpaid-controller.ts';
import { createAdPlayerCore } from '../../typed/vendor/ad-player-core.ts';
import { createViewabilityFacade, createMediaSampleAppender } from '../../typed/vendor/ad-viewability-facade.ts';
import { Dt as iterateAdValues, createCreativeTracking, expandTrackingMacros } from '../../typed/vendor/ad-iteration-tracking.ts';
import { createAdBabelHelpers, createAdBasicTimeHelpers } from '../../typed/vendor/ad-babel-helpers.ts';
import { createAdClassHelpers } from '../../typed/vendor/ad-class-helpers.ts';
import { createAdAutoplay } from '../../typed/vendor/ad-autoplay.ts';
import { createAdUrlNormalizer, createAdDocumentEnvironment } from '../../typed/vendor/ad-environment.ts';
import { createAdNetworkTransport } from '../../typed/vendor/ad-network-transport.ts';
import { createAdReflectProbe, initializeAdStyles } from '../../typed/vendor/ad-initialization-helpers.ts';
import { createAdDebugShim, createAdPageContext, readAdDeviceProfile, createAdReporter } from '../../typed/vendor/ad-entry-helpers.ts';
import { createAdModuleLoader, initializeAdNamespace } from '../../typed/vendor/ad-module-loader.ts';
/* AD_TYPED_IMPORTS_END */

const contexts = new WeakMap<object, { exports: any }>();
export function getAdPlayer(context: object): any {
    if (contexts.has(context)) return contexts.get(context)!.exports;
    const state: { exports: any } = { exports: {} };
    contexts.set(context, state);
    var e = state;
    void self; e.exports = function () { /* AD_EMPTY_TABLE_REMOVED */ var n = createAdModuleLoader(function (r, o, n) { /* AD_TYPED_DISPATCH_START */ switch (r) {
        case "540": case 540: initializeStyleElement(o); break;
        case "1113": case 1113: initializeStyleText(o); break;
        case "1601": case 1601: initializeCssTuple(o); break;
        case "1928": case 1928: initializeCancel(o); break;
        case "2012": case 2012: initializeParseHeaders(o, o.exports, n); break;
        case "2881": case 2881: initializeTransformData(o, o.exports, n); break;
        case "3191": case 3191: initializeCancelToken(o, o.exports, n); break;
        case "3471": case 3471: initializeInterceptorManager(o, o.exports, n); break;
        case "3864": case 3864: initializeIsCancel(o); break;
        case "4680": case 4680: initializeCombineUrls(o); break;
        case "5019": case 5019: initializeIsAxiosError(o); break;
        case "5056": case 5056: initializeStyleNonce(o, o.exports, n); break;
        case "5449": case 5449: initializeEnhanceError(o); break;
        case "7018": case 7018: initializeNormalizeHeader(o, o.exports, n); break;
        case "7522": case 7522: initializeSettle(o, o.exports, n); break;
        case "7763": case 7763: initializeCreateError(o, o.exports, n); break;
        case "7980": case 7980: initializeSpread(o); break;
        case "9012": case 9012: initializeBind(o); break;
        case "9137": case 9137: initializeIsAbsoluteUrl(o); break;
        case "9615": case 9615: initializeBuildFullPath(o, o.exports, n); break;
        case "2143": case 2143: initializeSkipButtonStyles(o as any, o.exports, n); break;
        case "5072": case 5072: initializeStyleInjection(o as any); break;
        case "6314": case 6314: initializeCssList(o as any); break;
        case "7659": case 7659: initializeStyleTarget(o as any); break;
        case "7825": case 7825: initializeStyleDomAPI(o as any); break;
        case "9796": case 9796: initializeAdAspectStyles(o as any, o.exports, n); break;
        case "2505": case 2505: initializeAxiosAlias(o, o.exports, n); break;
        case "5343": case 5343: initializeMergeConfig(o, o.exports, n); break;
        case "6725": case 6725: initializeQueryString(o); break;
        case "9106": case 9106: initializeBuildUrl(o, o.exports, n); break;
        case "4373": case 4373: initializeObjectKeysIterator(o); break;
        case "5172": case 5172: initializeAwaitValue(o); break;
        case "7067": case 7067: initializeAdEvents(o, o.exports); break;
        case "3948": case 3948: initializeCookies(o, o.exports, n); break;
        case "4202": case 4202: initializeSameOrigin(o, o.exports, n); break;
        case "4490": case 4490: initializeDispatchRequest(o, o.exports, n); break;
        case "5155": case 5155: initializeAxiosConstructor(o, o.exports, n); break;
        case "5592": case 5592: initializeXhrAdapter(o, o.exports, n); break;
        case "6987": case 6987: initializeAxiosDefaults(o, o.exports, n); break;
        case "8015": case 8015: initializeAxiosInstance(o, o.exports, n); break;
        case "9516": case 9516: initializeAxiosUtilities(o, o.exports, n); break;
        case "579": case 579: initializeIteratorValues(o, o.exports, n); break;
        case "887": case 887: initializeAsyncGenerator(o, o.exports, n); break;
        case "1791": case 1791: initializeAsyncIterator(o, o.exports, n); break;
        case "3738": case 3738: initializeTypeOf(o, o.exports, n); break;
        case "4633": case 4633: initializeRegeneratorFacade(o, o.exports, n); break;
        case "4756": case 4756: initializeRegeneratorGlobal(o, o.exports, n); break;
        case "5546": case 5546: initializeGeneratorDefine(o, o.exports, n); break;
        case "5869": case 5869: initializeAsyncResult(o, o.exports, n); break;
        case "6993": case 6993: initializeGeneratorRuntime(o, o.exports, n); break;
        case "7007": case 7007: initializeEventEmitter(o, o.exports, n); break;
        default: throw new TypeError("e[r] is not a function");
    } return o.exports; /* AD_TYPED_DISPATCH_END */ }); /* AD_LOADER_READY */ var r = {}; return function () {
    "use strict";
    /* AD_BABEL_COLLECTION_ASYNC_START */
    var babelHelpers = createAdBabelHelpers(), e = babelHelpers.e, t = babelHelpers.t, i = babelHelpers.i, o = babelHelpers.o, a = babelHelpers.a;
    /* AD_BABEL_COLLECTION_ASYNC_END */
    /* AD_BABEL_CLASS_HELPERS_START */
    var classHelpers = createAdClassHelpers((name, value) => { if (name === "s") s = value; else if (name === "p") p = value; else if (name === "v") v = value; }), s = classHelpers.s, c = classHelpers.c, u = classHelpers.u, l = classHelpers.l, f = classHelpers.f, d = classHelpers.d, h = classHelpers.h, p = classHelpers.p, v = classHelpers.v, m = classHelpers.m;
    /* AD_BABEL_CLASS_HELPERS_END */
    initializeAdNamespace(n, r, function () { return an(); }, function () { return Nn; });
    var g = n(4756), b = n.n(g);
    /* AD_DEBUG_SHIM_START */
    var y = createAdDebugShim();
    /* AD_DEBUG_SHIM_END */
    var w = n(7007), A = n.n(w);
    /* AD_BABEL_SPREAD_START */
    var k = babelHelpers.k;
    /* AD_BABEL_SPREAD_END */
    /* AD_PAGE_LOGGER_START */
    var T = y();
    /* AD_PAGE_LOGGER_END */
    /* AD_URL_NORMALIZATION_START */
    var O = createAdUrlNormalizer(T);
    /* AD_URL_NORMALIZATION_END */
    /* AD_PAGE_MACROS_START */
    var pageContext = createAdPageContext(), E = pageContext.E, S = pageContext.S, P = pageContext.P, j = pageContext.j;
    /* AD_PAGE_MACROS_END */
    var L = y(), I = !!window.addEventListener;
    /* AD_DOM_HELPERS_START */
    var adDom = createAdDomHelpers(I), M = adDom.M, R = adDom.R, D = adDom.D, B = adDom.B, N = adDom.N;
    /* AD_DOM_HELPERS_END */
    /* AD_DOCUMENT_ENVIRONMENT_START */
    var environment = createAdDocumentEnvironment({ L, I, D, M, E }), F = environment.F, H = environment.H, V = environment.V, Q = environment.Q;
    environment.initialize();
    /* AD_DOCUMENT_ENVIRONMENT_END */
    /* AD_VIEW_METRICS_START */
    var W = createViewMetrics(V, Q);
    /* AD_VIEW_METRICS_END */
    /* AD_DOCUMENT_FOCUS_START */
    /* Focus helper is created with the document environment. */
    /* AD_DOCUMENT_FOCUS_END */
    var G = /application\/(x-)?javascript/, X = /image\/(jpeg|gif|png)/, Y = n(5072), K = n.n(Y), J = n(7825), Z = n.n(J), $ = n(7659), ee = n.n($), te = n(5056), ne = n.n(te), re = n(540), ie = n.n(re), oe = n(1113), ae = n.n(oe), se = n(2143), ce = {};
    /* AD_SKIP_STYLES_START */
    initializeAdStyles(ce, se, { ae, ne, ee, Z, ie, K });
    /* AD_SKIP_STYLES_END */
    /* AD_CREATIVE_SELECTION_START */
    var de = createCreativeSelector({ video: N("video"), trim: P, scriptType: G, imageType: X, spread: k, destructure: i });
    /* AD_CREATIVE_SELECTION_END */
    /* AD_AD_CONTROLS_START */
    var adControls = createAdControls(N, se), he = adControls.he, pe = adControls.pe;
    /* AD_AD_CONTROLS_END */
    /* AD_BASIC_TIME_HELPERS_START */
    var basicTime = createAdBasicTimeHelpers(), ve = basicTime.ve, me = basicTime.me, ge = basicTime.ge, be = basicTime.be;
    /* AD_BASIC_TIME_HELPERS_END */
    /* AD_LIFECYCLE_HELPERS_START */
    var ye = waitForAdEvent, _e = withAdTimeout, we = forwardAdEvents;
    /* AD_LIFECYCLE_HELPERS_END */
    /* AD_VISIBILITY_TIMER_START */
    var Ae = "change", ke = "complete", xe = "unmeasureable", Te = "inview", Oe = "outview", Ee = createAdTimer(d, l);
    /* AD_VISIBILITY_TIMER_END */
    /* AD_VIEWABILITY_START */
    var adViewability = createAdViewability({ l, d, m, p, h, Ee, W, Ae, ke, xe, Te, Oe }), Ce = adViewability.observerTechnique, je = adViewability.strategy, Le = adViewability.controller;
    /* AD_VIEWABILITY_END */
    /* AD_VIEWABILITY_FACADE_START */
    var Re = createViewabilityFacade({ A, y, l, p: (value: any) => p(value), h, m, d, Le, a, b });
    /* AD_DEVICE_PROFILE_START */
    var deviceProfile = readAdDeviceProfile(), Ne = deviceProfile.Ne, ze = deviceProfile.ze, Fe = deviceProfile.Fe, Ue = deviceProfile.Ue;
    /* AD_DEVICE_PROFILE_END */
    /* AD_VIEWABILITY_FACADE_END */
    /* AD_AUTOPLAY_STARTUP_START */
    var autoplay = createAdAutoplay({ y, N, H, F, Ge: (value: any) => Ge(value), a, b, _e, Ue }), He = autoplay.He, Ve = autoplay.Ve, tt = autoplay.tt;
    /* AD_AUTOPLAY_STARTUP_END */
    /* AD_MEDIA_SAMPLES_START */
    var Ge = createMediaSampleAppender(N, Ne, ze);
    /* AD_MEDIA_SAMPLES_END */
    /* AD_AUTOPLAY_CONTROLLER_START */
    autoplay.finishInitialization();
    var Ke = autoplay.Ke, Ze = autoplay.Ze, $e = autoplay.$e;
    /* AD_AUTOPLAY_CONTROLLER_END */
    /* AD_VAST_PARSER_START */
    var vastParser = createVastParser({ typeOf: function(value: any) { return s(value); }, normalizeUrl: O, duration: ge });
    var ft = vastParser.mergeMissing, dt = vastParser.cloneData, ht = vastParser.cleanData, vt = vastParser.parseVast;
    /* AD_VAST_PARSER_END */
    var xt = n(2505), Tt = n.n(xt), Ot: any = { isReady: function () { } }, Et = Ot;
    /* AD_NETWORK_TRANSPORT_START */
    var networkTransport = createAdNetworkTransport({ Ot, Tt, ve, N }), St = networkTransport.St, Pt = networkTransport.Pt, Ct = networkTransport.Ct, jt = networkTransport.jt, Lt = networkTransport.Lt, It = networkTransport.It, Mt = networkTransport.Mt, Rt = networkTransport.Rt;
    /* AD_NETWORK_TRANSPORT_END */
    /* AD_ITERATION_HELPERS_START */
    var Dt = iterateAdValues;
    /* AD_ITERATION_HELPERS_END */
    /* AD_VAST_MODEL_START */
    var vastModel = createVastModel({ normalizeUrl: O, mergeMissing: ft, cloneData: dt, parseVast: vt });
    var zt = vastModel.mergeWrapper, Ft: any = vastModel.Ft;
    /* AD_VAST_MODEL_END */
    /* AD_VAST_RESOLVER_START */
    const reportVastError = function(urls: string[], code: number, mapURL: (url: string)=>string) { for(const uri of urls) { try { if (typeof uri === "string" && uri.trim()) Ct(O(mapURL(expandTrackingMacros(uri, code)))); } catch (_) {} } };
    var vastResolver = createVastResolver({ request: St, normalizeUrl: O, parse: vt, adsFromResponse: vastModel.adsFromResponse, mergeWrapper: zt, isInline: vastModel.isInline, sequenced: vastModel.sequenced, standalone: vastModel.standalone, spread: k, iterate: Dt as any, reportError: reportVastError, createModel: function(ads: any, version: any) { return new Ft(ads, version); } });
    var Ut = vastResolver.resolveSequence, qt = vastResolver.resolveStandalone, Wt = vastResolver.resolveWrapper;
    /* AD_VAST_RESOLVER_END */
    /* AD_VAST_ORDER_START */
    var Gt = vastModel.adsFromResponse, Xt = vastModel.isStandalone, Yt = vastModel.isInline, Kt = vastModel.standalone, Jt = vastModel.sequenced;
    /* AD_VAST_ORDER_END */
    /* AD_REFLECT_ZT_START */
    var Zt = createAdReflectProbe();
    /* AD_REFLECT_ZT_END */
    /* AD_VAST_FETCH_START */
    Ft.fetch = vastResolver.fetch;
    /* AD_VAST_FETCH_END */
    /* AD_TASK_QUEUE_START */
    var $t = createAdTaskQueue({checkClass:l, defineClass:d, inherit:m, getPrototype:p, returnDerived:h, nativeReflect:function(){return Zt();}}), en = n(6725), tn = n.n(en), nn = y();
    /* AD_TASK_QUEUE_END */
    /* AD_REPORTER_START */
    var rn = createAdReporter({ nn, ht, S, Ct, i, s: (value: any) => s(value), tn });
    /* AD_REPORTER_END */
    var on = n(7067), an = n.n(on), sn = "unmute", cn = "mute";
    /* AD_CREATIVE_TRACKING_START */
    var un = createCreativeTracking({ Ct, O, on, cn, sn });
    /* AD_CREATIVE_TRACKING_END */
    var ln = "playerType", fn = window.localStorage;
    /* AD_VPAID_START */
    var pn = createVpaidController({ l, p: (value: any) => p(value), h, Fe, A, on, we, an, m, d, a, b, jt, N, $e, tt, D, fn, O, Lt, Ot, Et, ye, ve, M, R, getFrameStyle: () => bn });
    /* AD_VPAID_END */
    /* AD_MEDIA_PROGRESS_START */
    var adMediaProgress = createAdMediaProgress(d, l, M, on), bn = adMediaProgress.frameStyle, yn = adMediaProgress.mediaEvents, _n = adMediaProgress.Progress, wn = n(9796), An = {};
    /* AD_MEDIA_PROGRESS_END */
    /* AD_REFLECT_KN_START */
    var kn = createAdReflectProbe();
    /* AD_REFLECT_KN_END */
    /* AD_ASPECT_STYLES_START */
    initializeAdStyles(An, wn, { ae, ne, ee, Z, ie, K });
    /* AD_ASPECT_STYLES_END */
    /* AD_VIDEO_CREATIVE_START */
    var adVideoCreative = createAdVideoCreative({ l, m, d, p: (value: any) => p(value), h, kn: () => kn(), he, an, on, rn, a, b, N, tt, Ot, D, M, _n, wn, He, A }), xn = adVideoCreative.VideoCreative, Tn = adVideoCreative.videoStyle, On = adVideoCreative.videoDefaults;
    /* AD_VIDEO_CREATIVE_END */
    /* AD_REFLECT_EN_START */
    var En = createAdReflectProbe();
    /* AD_REFLECT_EN_END */
    /* AD_STATIC_CREATIVE_START */
    var Sn = createAdStaticCreative({ l, m, d, p: (value: any) => p(value), h, En: () => En(), on, N, A });
    /* AD_STATIC_CREATIVE_END */
    /* AD_STATIC_FORMATS_START */
    var adStaticFormats = createAdStaticFormats({ l, m, d, p: (value: any) => p(value), h, a, b, P, N, on, Sn }), Cn = adStaticFormats.HtmlCreative, Ln = adStaticFormats.IframeCreative, Mn = adStaticFormats.ImageCreative;
    /* AD_STATIC_FORMATS_END */
    /* AD_CORE_START */
    var Nn = createAdPlayerCore({ $t, A, B, Cn, Ft, G, Ke, Ln, Mn, N, O, P, Re, Ve, X, Ze: function (this: any) { return Ze.apply(this, arguments as any); }, _e, a, an, b, be, d, de, h, i, j, l, ln, m, me: me, on, p: (value: any) => p(value), pe, pn, rn, reportVastError, u, un, ve, we, wn, xn, y, ye });
    /* AD_CORE_END */
}(), r; }();
    return state.exports;
}
