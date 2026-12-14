import { parseVmap, bindVmap } from "../../typed/vendor/ad-vmap.ts";
import { createBasePlayerClass, preparePlayerSurface } from "../../typed/ui/player-actions.ts";
import { attachAmbientSetting } from "../../typed/ui/settings-panel.ts";
import { attachBuiltInFeatures } from "../../typed/plugins/built-in-features.ts";
import { installSingletonStyle } from "../../typed/themes/theme-loader.ts";
import { detectMsePlaybackSupport, probePlaybackCapabilities } from "../../typed/ui/browser-controls.ts";
import { createChromecastControl, createPlaybackCapabilityLabels } from "../../typed/ui/browser-controls.ts";
import { playerUiActivityClasses, assemblePlayerUi, createLoadingUi, createProgressUi, createBugReportDialogClass, createUIControllerClass, createLoadingArtwork } from "../../typed/ui/player-presentation.ts";
import { createPlaybackTimeLabel, createCommunicationClass, createUIMakeBugReport } from "../../typed/ui/player-presentation.ts";
import { createPlayerSurfaceUi, createPlayerInfrastructureUi, createAdPresentation, createAdVisualBase, createAdCountdownVisual, createAdProgressVisual, createAdRemainingVisual, createAdLongWaitVisual, createAdControlsVisual } from "../../typed/ui/player-controls.ts";
import { createOutlinedFieldLabel, createUISubscribeToPlaying, createUIBuild2, createUIError, createUINotify, createUIShowAction, createUITemporaryShow, createUIHide, createUIMakeLoading, createUIMakeContextMenu, createUIMakeAutoNext, createUIMakeRadialMenu, createProgressTrackerClass, createRecommendationsClass } from "../../typed/ui/player-presentation.ts";
import { createErrorOverlayClass, createPlayerSurfaceClass, createBufferDisplayClass, createCornerImageClass, createFullscreenButtonClass, createPictureInPictureClass, createAboutPanelClass, createAudioSettingsClass, createControlPanelClass } from "../../typed/ui/player-controls.ts";
import { createCleanupManagerClass, createFoldMenuClass, createSettingsPanelClass } from "../../typed/ui/settings-panel.ts";
import { createTimeDisplayClass, createSliderClass, createVolumeSliderClass, createVolumeDisplayClass, createTimelineClass, createQualityBadgeClass } from "../../typed/ui/playback-controls.ts";
import { createSeasonSliderClass, createSeasonListClass, createSeasonDropdownClass, createLiveIndicatorClass, createActionNotifierClass } from "../../typed/ui/season-controls.ts";
import { createPlaylistUi, createFoldMenuContent, createDropdownClass, createContextMenuClass } from "../../typed/ui/playlist-controls.ts";
import { createModalManagerClass, createMessageDialogClass, createLoadingIndicatorClass, createTapAnimationClass } from "../../typed/ui/modal-controls.ts";
import { createFullscreenControls, observeIntersectionOnce, createClipboardControl, loadImage, droppedFrameCount } from "../../typed/ui/browser-controls.ts";
import { createReactiveValueForContext } from "../../typed/state/reactive-value.ts";
import { createPlaylistModelClass } from "../../typed/playlist/playlist-model.ts";
import * as typed_playbackOps from "../../typed/playback/controller.ts";
import { createPluginRegistryClass } from "../../typed/plugins/registry.ts";
import * as typed_publicApiOps from "../../typed/api/public-api.ts";
import * as typed_lifecycleOps from "../../typed/media/engine-lifecycle.ts";
import * as typed_audioOps from "../../typed/media/audio-tracks.ts";
import * as typed_fileOps from "../../typed/media/file-engine.ts";
import * as typed_engineOps from "../../typed/media/engine-state.ts";
import * as typed_playbackTimeModule from "../../typed/utils/playback-time.ts";
import * as typed_timeDisplayOps from "../../typed/ui/time-display.ts";
import * as typed_sliderOps from "../../typed/ui/slider.ts";
import * as typed_volumeDisplayOps from "../../typed/ui/volume-display.ts";
import * as typed_seekPreviewOps from "../../typed/ui/seek-preview.ts";
import * as typed_trackMenuOps from "../../typed/ui/track-menu.ts";
import * as typed_settingsMenuOps from "../../typed/ui/settings-menu.ts";
import { markModule as __venomExport_markModule, defineExports as __venomExport_defineExports, defaultGetter as __venomExport_defaultGetter, toNamespace as __venomExport_toNamespace } from "../module-exports.mts";
import { definePropertyHelper as __venomDirect0 } from "../helper-modules/definePropertyHelper.mjs";
import { getCssVariables as __venomDirect1 } from "../browser-modules/getCssVariables.mjs";
import { toConsumableArrayHelper as __venomDirect2 } from "../helper-modules/toConsumableArrayHelper.mjs";
import { createClassHelper as __venomDirect3 } from "../helper-modules/createClassHelper.mjs";
import { possibleConstructorReturnHelper as __venomDirect4 } from "../helper-modules/possibleConstructorReturnHelper.mjs";
import { getPrototypeOfHelper as __venomDirect5 } from "../helper-modules/getPrototypeOfHelper.mjs";
import { superGetHelper as __venomDirect6 } from "../helper-modules/superGetHelper.mjs";
import { inheritsHelper as __venomDirect7 } from "../helper-modules/inheritsHelper.mjs";
import { slicedToArrayHelper as __venomDirect8 } from "../helper-modules/slicedToArrayHelper.mjs";
import { getStyleLoader as __venomDirect9 } from "../collection-fixes/getStyleLoader.mjs";
import { stylesBaseThemeCss as __venomDirect10 } from "../css-modules/stylesBaseThemeCss.mjs";
import { getDomHelpers as __venomDirect11 } from "../theme-modules/getDomHelpers.mjs";
import { getBrowserDetection as __venomDirect12 } from "../browser-modules/getBrowserDetection.mjs";
import { playerTiming as __venomDirect13 } from "../core-utility-modules/playerTiming.mjs";
import { arrayWithoutHolesHelper as __venomDirect14 } from "../model-modules/arrayWithoutHolesHelper.mjs";
import { iterableToArrayHelper as __venomDirect15 } from "../model-modules/iterableToArrayHelper.mjs";
import { unsupportedIterableToArrayHelper as __venomDirect16 } from "../helper-modules/unsupportedIterableToArrayHelper.mjs";
import { nonIterableRestHelper as __venomDirect17 } from "../helper-modules/nonIterableRestHelper.mjs";
import { getReportingHelpers as __venomDirect18 } from "../theme-modules/getReportingHelpers.mjs";
import { getFrameLocation as __venomDirect19 } from "../browser-modules/getFrameLocation.mjs";
import { getDefaultOptions as __venomDirect20 } from "../theme-modules/getDefaultOptions.mjs";
import { getPlaybackPreferences as __venomDirect22 } from "../theme-modules/getPlaybackPreferences.mjs";
import { getArrayHelpers as __venomDirect23 } from "../compatibility-modules/getArrayHelpers.mjs";
import { getEventHelpers as __venomDirect24 } from "../theme-modules/getEventHelpers.mjs";
import { getPlaylistParser as __venomDirect25 } from "../theme-modules/getPlaylistParser.mjs";
import { segmentMetadataHelpers as __venomDirect26 } from "../core-utility-modules/segmentMetadataHelpers.mjs";
import { urlHelpers as __venomDirect27 } from "../core-utility-modules/urlHelpers.mjs";
import { getSourceSelection as __venomDirect28 } from "../theme-modules/getSourceSelection.mjs";
import { getThemeLoader as __venomDirect29 } from "../theme-modules/getThemeLoader.mjs";
import { getLocalizedLabels as __venomDirect30 } from "../compatibility-modules/getLocalizedLabels.mjs";
import { stylesErrorOverlayCss as __venomDirect31 } from "../css-modules/stylesErrorOverlayCss.mjs";
import { installUtilityStyles as __venomDirect32 } from "../collection-modules/installUtilityStyles.mjs";
import { getLayoutSlots as __venomDirect33 } from "../theme-modules/getLayoutSlots.mjs";
import { stylesCenterWrapCss as __venomDirect34 } from "../css-modules/stylesCenterWrapCss.mjs";
import { classNames as __venomDirect35 } from "../utility-modules/classNames.mjs";
import { stylesTooltipCss as __venomDirect36 } from "../css-modules/stylesTooltipCss.mjs";
import { objectWithoutPropertiesHelper as __venomDirect37 } from "../helper-modules/objectWithoutPropertiesHelper.mjs";
import { stylesButtonGroupCss as __venomDirect38 } from "../css-modules/stylesButtonGroupCss.mjs";
import { stylesOverlayCss as __venomDirect39 } from "../css-modules/stylesOverlayCss.mjs";
import { stylesControlsLayoutCss as __venomDirect40 } from "../css-modules/stylesControlsLayoutCss.mjs";
import { stylesCenterMenuCss as __venomDirect41 } from "../css-modules/stylesCenterMenuCss.mjs";
import { playerNumericHelpers as __venomDirect42 } from "../core-utility-modules/playerNumericHelpers.mjs";
import { stylesMenuCss as __venomDirect43 } from "../css-modules/stylesMenuCss.mjs";
import { stylesMenuIconCss as __venomDirect44 } from "../css-modules/stylesMenuIconCss.mjs";
import { stylesBlinkCss as __venomDirect45 } from "../css-modules/stylesBlinkCss.mjs";
import { stylesCenterOverlayCss as __venomDirect46 } from "../css-modules/stylesCenterOverlayCss.mjs";
import { stylesMainButtonCss as __venomDirect47 } from "../css-modules/stylesMainButtonCss.mjs";
import { stylesSliderCss as __venomDirect48 } from "../css-modules/stylesSliderCss.mjs";
import { stylesSelectionListCss as __venomDirect49 } from "../css-modules/stylesSelectionListCss.mjs";
import { stylesEpisodeSliderCss as __venomDirect50 } from "../css-modules/stylesEpisodeSliderCss.mjs";
import { stylesSeasonListCss as __venomDirect51 } from "../css-modules/stylesSeasonListCss.mjs";
import { stylesSubmenuCss as __venomDirect52 } from "../css-modules/stylesSubmenuCss.mjs";
import { stylesPopupCss as __venomDirect53 } from "../css-modules/stylesPopupCss.mjs";
import { stylesAlertCss as __venomDirect54 } from "../css-modules/stylesAlertCss.mjs";
import { objectCleanupHelpers as __venomDirect55 } from "../model-modules/objectCleanupHelpers.mjs";
import { stylesControlPanelCss as __venomDirect56 } from "../css-modules/stylesControlPanelCss.mjs";
import { stylesRecommendationsCss as __venomDirect57 } from "../css-modules/stylesRecommendationsCss.mjs";
import { getTrackPreference as __venomDirect58 } from "../theme-modules/getTrackPreference.mjs";
import { getAdPlayer as __venomDirect59 } from "../entry-modules/getAdPlayer.mts";
import { stylesRemainingTimeCss as __venomDirect60 } from "../css-modules/stylesRemainingTimeCss.mjs";
import { counterAndOnceHelpers as __venomDirect61 } from "../core-utility-modules/counterAndOnceHelpers.mjs";
import { stylesPanelCss as __venomDirect62 } from "../css-modules/stylesPanelCss.mjs";
const contexts = new WeakMap();
export function getVenomPublicApi(context) {
    if (contexts.has(context)) return contexts.get(context).exports;
    const state = { exports: {} };
    contexts.set(context, state);
    var e = state, t = state.exports, n = context;
    __venomExport_markModule(t), __venomExport_defineExports(t, { cssVars: function () { return i.A; }, isMobile: function () { return b.Fr; }, make: function () { return createPlayer; }, stats: function () { return R.M1; }, version: function () { return V.rE; } });
    var r = __venomDirect0, i = __venomDirect1(n), o = __venomDirect2, a = __venomDirect3, s = __venomDirect4, c = __venomDirect5, u = __venomDirect6, l = __venomDirect7, f = __venomDirect8, d = __venomDirect9(n), h = __venomExport_defaultGetter(d), p = __venomDirect10, v = __venomExport_defaultGetter(p), m = installSingletonStyle(h, v), g = __venomDirect11(n), b = __venomDirect12(n), y = "px";
    var browserFullscreen = createFullscreenControls(document, function () { return document; });
    var getFullscreenElement = browserFullscreen.getFullscreenElement, requestElementFullscreen = browserFullscreen.requestElementFullscreen, canRequestFullscreen = browserFullscreen.canRequestFullscreen, subscribeFullscreenChange = browserFullscreen.subscribeFullscreenChange;
    function exitDocumentFullscreen() { return (0, browserFullscreen.exitDocumentFullscreen)(); }
    var S = __venomDirect13, P = __venomDirect14, C = __venomDirect15, j = __venomDirect16, L = __venomDirect17, I = document.createElement("textarea");
    var copyTextToClipboard = createClipboardControl(I);
    var R = __venomDirect18(n), playbackTimeModule = typed_playbackTimeModule;
    var formatPlaybackTime = playbackTimeModule.formatPlaybackTime;
    var sumTimeRanges = playbackTimeModule.sumTimeRanges;
    var H = droppedFrameCount, q = __venomDirect19(n), V = __venomDirect20(n), Q = __venomDirect22(n), G = __venomDirect23(n), X = __venomDirect24(n), Y = __venomDirect25(n), K = __venomDirect26, J = __venomDirect27, Z = __venomDirect28(n);
    function $(e) { return typed_publicApiOps.wrapLegacyPromise(e); }
    function ee(e, t) { return typed_publicApiOps.legacyOwnKeys(e, t); }
    function te(e) { return typed_publicApiOps.legacySpread(e, arguments, ee, r); }
    function ne(e, t, n) { return typed_publicApiOps.continueLegacyValue(e, t, n); }
    var re = typed_publicApiOps.createCachedReflectProbe();
    var lifecycleOps = typed_lifecycleOps;
var audioOps = typed_audioOps, fileOps = typed_fileOps, engineOps = typed_engineOps;
var {managed: ue, opus: le, av1: fe, mse: de, nativeHls: he} = probePlaybackCapabilities(window, document, detectMsePlaybackSupport), pe = engineOps.createSourceEngineClass(X.EU, { classTools: a, prototypeHelper: c, constructorReturn: s, inherits: l, reflectProbe: re, audioOps, fileOps, lifecycleOps, engineOps, get sequence() { return G.y1; }, get selectFile() { return Z.S; }, get describeQuality() { return Z.fn; }, get selectQuality() { return Z.m8; }, nativeHls: he, createStream: n.streamFactory, allowDasha: function () { return fe !== false; }, autoStartLoad: function () { return true; }, report: function (payload) { return (0, R.M1)(payload); } });
    "alert" == q.U$.get("debug_player") && addEventListener("error", function (e) { return ye(e.message + "\n\n" + (e.error || e).stack); });
    var ve, ge = {};
    function be(e, t) { return typed_publicApiOps.readLegacyPath(e, t); }
    function ye(e) { if (b.lB)
        try {
            (0, g.Hs)(document.body, (0, g.y4)(null, e));
        }
        catch (e) { } alert(e); }
    var _e = createPlaybackTimeLabel(formatPlaybackTime, sumTimeRanges, Q), we = createPlaybackCapabilityLabels(fe, le, de, he, function () { return typeof RTCPeerConnection !== "undefined"; });
    var {icons: Ae, locale: ke, sharedStyles: Ee, errorStyles: Oe, ErrorOverlay: Se, PlayerSurface: Pe} = createPlayerSurfaceUi({loadIcons: () => __venomDirect29(n), loadLocale: () => __venomDirect30(n), loadSharedStyles: () => __venomDirect32(n), styleModule: __venomDirect31, buttonStyles: __venomDirect38.locals, defaultGetter: __venomExport_defaultGetter, installStyle: installSingletonStyle, h, g, r, o, timeLabel: _e, capabilities: we, R, q, G, a, m, b, S, y, f, observeIntersectionOnce, subscribeFullscreenChange, createErrorOverlayClass, createPlayerSurfaceClass});
    var Ce = typed_publicApiOps.createNativeMediaEvents(), je = ["AdLoaded", "AdStarted", "AdStopped", "AdSkipped", "AdSkippableStateChange", "AdSizeChange", "AdLinearChange", "AdDurationChange", "AdExpandedChange", "AdRemainingTimeChange", "AdVolumeChange", "AdImpression", "AdVideoStart", "AdVideoFirstQuartile", "AdVideoMidpoint", "AdVideoThirdQuartile", "AdVideoComplete", "AdClickThru", "AdInteraction", "AdUserAcceptInvitation", "AdUserMinimize", "AdUserClose", "AdPaused", "AdPlaying", "AdLog", "AdError"];
    var createReactiveValue = createReactiveValueForContext();
    var {CleanupManager: Re, Communication: Be, ModalManager: Ne, layout: ze} = createPlayerInfrastructureUi({a, g, copyTextToClipboard, J, q, V, ke, loadLayout: () => __venomDirect33(n), createCleanupManagerClass, createCommunicationClass, createModalManagerClass});
    var Ve = createLoadingUi({a, g, r, h, styleModule: __venomDirect34, defaultGetter: __venomExport_defaultGetter, installStyle: installSingletonStyle, createLoadingArtwork, createLoadingIndicatorClass});
    var timeDisplayOps = typed_timeDisplayOps, sliderOps = typed_sliderOps, volumeDisplayOps = typed_volumeDisplayOps;
    var We = typed_publicApiOps.createLegacyAssign();
    var seekPreviewOps = typed_seekPreviewOps;
    function dn(e) { parent.postMessage({ event: e }, "*"); }
    function mn(e, t) { return typed_publicApiOps.legacyOwnKeys(e, t); }
    function gn(e) { return typed_publicApiOps.legacySpread(e, arguments, mn, r); }
    function _n(e, t) { t ? open(e, "_blank") : location.href = e, (0, R.M1)({ cat: "download", hit: "try" }); }
    var uiAssembly = assemblePlayerUi({
        controlModules: {tooltipAnchor: __venomDirect35, tooltip: __venomDirect36, iconRenderer: __venomDirect37, buttons: __venomDirect38, surface: __venomDirect39, time: __venomDirect40, radial: __venomDirect41, numeric: __venomDirect42, contextItems: __venomDirect43, panels: __venomDirect44, tap: __venomDirect45, notifier: __venomDirect46, live: __venomDirect47, slider: __venomDirect48},
        defaultGetter: __venomExport_defaultGetter, installStyle: installSingletonStyle, h, g, r, Ee, b, Ae, We, Q, V, a, c, s, l, u,
        S, ke, createReactiveValue, formatPlaybackTime, timeDisplayOps, sliderOps, volumeDisplayOps,
        createCachedReflectProbe: typed_publicApiOps.createCachedReflectProbe, createContextMenuClass, createTapAnimationClass,
        createActionNotifierClass, createTimeDisplayClass, createLiveIndicatorClass, createSliderClass, createVolumeSliderClass,
        createVolumeDisplayClass, loadImage, observeIntersectionOnce, seekPreviewOps, legacyHelpers: typed_publicApiOps,
        createTimelineClass, createBufferDisplayClass, createCornerImageClass, getFullscreenElement, notifyFullscreen: dn,
        subscribeFullscreenChange, exitDocumentFullscreen, requestElementFullscreen, spread: gn, o, Y, download: _n, R,
        getCast: function () { return chrome.cast; }, f, browserStyle: __venomDirect49, createFullscreenButtonClass,
        createDropdownClass, createChromecastControl, createPictureInPictureClass, createModel: createPlaylistModelClass,
        probe: typed_publicApiOps.probeReflectConstruct, createSeasonSliderClass, createSeasonListClass, createSeasonDropdownClass,
        installSliderStyles: function () { return installSingletonStyle(h, __venomExport_defaultGetter(__venomDirect50)); },
        installListStyles: function () { return installSingletonStyle(h, __venomExport_defaultGetter(__venomDirect51)); }, q, Z,
        createAboutPanelClass, createFoldMenuClass, createFoldMenuContent, createMessageDialogClass, createQualityBadgeClass,
        createSettingsPanelClass, createAudioSettingsClass, createControlPanelClass, trackMenuOps: typed_trackMenuOps,
        settingsMenuOps: typed_settingsMenuOps,
        panelModules: {submenu: __venomDirect52, autoNext: __venomDirect53, notify: __venomDirect54, reportHelper: __venomDirect55, report: __venomDirect56},
        createPlaylistUi
    });
    var {tooltipAnchor: Ye, tooltipStyles: Ze, Tooltip: $e, closeIcon: tt, buttonStyles: it, IconButton: at, CloseButton: st, surfaceStyles: lt, timeStyles: ht, numericHelpers: bt, RadialMenu: wt, panelStyles: Lt, ContextMenu: Mt, TapAnimation: Nt, ActionNotifier: Ht, TimeDisplay: Vt, LiveIndicator: Xt, Slider: Yt, sliderStyles: Zt, VolumeDisplay: tn} = uiAssembly.controls;
    var {Timeline: cn, BufferDisplay: un, CornerImage: ln} = uiAssembly.timeline;
    var {Fullscreen: fn, dropdownStyles: vn, Dropdown: bn, Download: yn, Chromecast: kn, PictureInPicture: En} = uiAssembly.browser;
    var {AboutPanel: Kn, SharePanel: Zn, MessageDialog: tr, confirmationContent: nr, SettingsPanel: ur, AudioSettings: fr, ControlPanel: dr, submenuStyles: ar, autoNextStyles: vr, notifyStyles: br, reportHelper: yr, reportStyles: Ar} = uiAssembly.panels;
    var Sn = uiAssembly.playlist.navigationButton, zn = uiAssembly.playlist.closeButton, createPlaylistController = uiAssembly.playlist.controller;
    function kr(e, t) { return typed_publicApiOps.legacyOwnKeys(e, t); }
    var xr = createBugReportDialogClass(g, Lt, Ee, ke, zn, Ar, r, it, createOutlinedFieldLabel, b, _e, H, de, yr, a, q, kr, V, R, we);
    var Pr = playerUiActivityClasses.active, Cr = playerUiActivityClasses.loading;
    var Sr = createUIControllerClass(Ne, ze, b, createReactiveValue, createUISubscribeToPlaying, createUIBuild2, g, lt, r, ht, it, Ae, $e, ke, Nt, Ht, Se, createUIError, createUINotify, br, createUIShowAction, createUITemporaryShow, Pr, V, createUIHide, createUIMakeLoading, Ve, Cr, createUIMakeBugReport, xr, createUIMakeContextMenu, Mt, createUIMakeAutoNext, vr, createUIMakeRadialMenu, wt, a, function (e, t, n, kind, host) { var r = new ze.P(e, t.layout); var overlay = new Se(r.wrapper, undefined, host); overlay.add({kind:kind,code:kind === 'geo' ? 'GEO_BLOCKED' : kind === 'unavailable' ? 'PLAYER_UNAVAILABLE' : 'CONTENT_BLOCKED'}).show(); if(n?.seasons && n.current?.episode != null){dr.makePanel(r);createPlaylistController(r,n);} return [r.destroy, r]; }, function () { return Pr; });
    var {ProgressTracker: Mr, Recommendations: Nr} = createProgressUi({V, c, s, q, Q, l, bt, a, X, g, r, b, zn, h, styleModule: __venomDirect57, defaultGetter: __venomExport_defaultGetter, installStyle: installSingletonStyle, createCachedReflectProbe: typed_publicApiOps.createCachedReflectProbe, createProgressTrackerClass, createRecommendationsClass}), zr = __venomDirect58(n);
    function Fr(e, t, n) { return typed_publicApiOps.continueLegacyValue(e, t, n); }
    function Ur(e, t) { return typed_publicApiOps.legacyOwnKeys(e, t); }
    function Hr(e) { return typed_publicApiOps.legacySpread(e, arguments, Ur, r); }
    var qr = typed_publicApiOps.createCachedReflectProbe();
    var playbackOps = typed_playbackOps;
    var Vr = createBasePlayerClass(X.EU, function t(e) { var n, r, i, o; r = this, i = t, o = ["pl"], i = (0, c.A)(i), (n = (0, s.A)(r, qr() ? Reflect.construct(i, o || [], (0, c.A)(r).constructor) : i.apply(r, o)))._finalizer = new Re; var prepared = preparePlayerSurface(n, e, { Pe, ke, V, Z, Hr, b, ge, m, Ae }); var a = prepared.surface; return prepared.ready.then(function (t) { if (n.theme = t, n.cssVars = e.cssVars, n._uiReady = !0, !e.blocked && e.availability !== "geo" && e.availability !== "unavailable")
        return n.init(e, e.playlist); n.use = Sr.makeBlockedPanel(n.wrapper, t, e.playlist, e.availability === "geo" ? "geo" : e.availability === "unavailable" ? "unavailable" : "blocked", n); }).catch(function (e) { console.log(e.stack), n.stats("error", { cat: "init", label: e.name || e.code || e }), a.showInitError(e, n._uiReady, n); }), n; }, { a, l, Sr, Be, b, Q, R, Fr, pe, bt, g, V, Ce, createReactiveValue, m, loadImage, f, dr, playbackOps, kn, zr, requestElementFullscreen, Mr, sumTimeRanges, Hr, Nr }, {
        initSource: (0, function (e, t, n, r) { var i = this, o = e.dasha, a = e.dash, s = e.hls, c = e.file, u = e.audio; if (!(o || a || s || c))
        throw 'no source provided (option "source")'; var l = Q.A.get(".quality") || n || 0; return this.source = new pe(this._finalizer.fork, this.videoElement, { dasha: o, dash: a, hls: s, file: c, time: t, quality: l, cc: e.cc, live: this.config?.live, preferredSubtitle: Q.A.get(".cc"), subtitleOffLabel: ke.Q.off }, null == u ? void 0 : u.names, null == u ? void 0 : u.order, function () { var e; return null == (e = i.cp) ? void 0 : e.settings.currentQuality; }, r), this.use = function () { var e; return null == (e = i.source) ? void 0 : e.destroy(!0); }, this.source.trackStats(), this.source.streamAdPreferences = lifecycleOps.consumeRenewPreferences(this), this.deferSourceInit ? Promise.resolve() : this.source.init(); }),
        handleError: (0, function () { var e = this.videoElement, t = e.error, n = e.src; if (4 == (null == t ? void 0 : t.code) && this._tryIfSrcNotSupported && n.startsWith("data:"))
        return this.videoElement.src = this._tryIfSrcNotSupported, this._tryIfSrcNotSupported = null, this.config.recovered = Date.now(), void console.warn("try original m3u8"); if (this.ui.error(t), this.cp) {
        var r, i = this.cp.settings.lowerQualityOnTV();
        i && (null == (r = this.ui.radialMenu) || r.updateQuality(i));
    } console.warn("recover"), this.recover(); }),
        seek: (0, function (e, t) { if (typeof t === "number")
        return this.time = t; var n = this.videoElement; if ("string" != typeof e) {
        return playbackOps.seekFraction(this, n, e, function () { return V.Ay.preview.interval; }, function (time, interval, duration) { return (0, bt.PM)(time, interval, duration); });
    }
    else {
        if (function (e) { if (!e)
            return !1; var t, n = (t = e.split(" "), (0, P.A)(t) || (0, C.A)(t) || (0, j.A)(t) || (0, L.A)()), r = n[0], i = function (e, t) { (null == t || t > e.length) && (t = e.length); for (var n = 0, r = Array(t); n < t; n++)
            r[n] = e[n]; return r; }(n).slice(1); if ("vast" == r)
            return ve = window[i[0]], !0; if ("ls" == r) {
            var o = be(ge, i) || {}, a = Object.keys(o).join("\n");
            return a && ye(a), !0;
        } var s = be(ge, i); if ("log" == r)
            return console.log(s), !0; var c = JSON.stringify(s, null, 2); if ("cp" == r)
            return copyTextToClipboard(c), ye(c), !0; if ("w" == r) {
            var u = open("data:application/json", "_blank");
            return u.document.write("<pre>" + c + "</pre>"), u.document.close(), !0;
        } }(e))
            return;
        playbackOps.seekPlaybackClock(this, n, e);
    } })
    }, function () { return Wr; }, function (host) { attachBuiltInFeatures(host, function (owner) { return new PluginRegistry(owner); }, function (owner, enabled, change) { return attachAmbientSetting(owner.cp.settings, enabled, change, g, ar, r, Ae, ke); }); }), Wr = function () { }, Qr = __venomDirect59(n), Gr = __venomExport_defaultGetter(Qr), ui = createAdPresentation({a, c, s, g, r, b, h, ke, l, u, V, Ee, Ye, ze, canRequestFullscreen, fn, tn, bt, styleModule: __venomDirect60, defaultGetter: __venomExport_defaultGetter, installStyle: installSingletonStyle, createCachedReflectProbe: typed_publicApiOps.createCachedReflectProbe, createAdVisualBase, createAdCountdownVisual, createAdProgressVisual, createAdRemainingVisual, createAdLongWaitVisual, createAdControlsVisual}), li = __venomDirect61, fi = "[ad]", di = console, hi = V.bR.debug ? { log: di.log.bind(di, fi), warn: di.warn.bind(di, fi) } : { log: pi, warn: pi };
    function pi() { }
    var vi = __venomDirect62, mi = __venomExport_defaultGetter(vi), gi = installSingletonStyle(h, mi);
    function bi(e, t) { return typed_publicApiOps.legacyOwnKeys(e, t); }
    function yi(e) { return typed_publicApiOps.legacySpread(e, arguments, bi, r); }
    var _i = typed_publicApiOps.createCachedReflectProbe();
    var wi = typed_publicApiOps.createLegacySuperAccess(c.A, u.A);
    var Ai = function (e) { function t(e) { var n, r, i, o; if (r = this, i = t, o = [e], i = (0, c.A)(i), (n = (0, s.A)(r, _i() ? Reflect.construct(i, o || [], (0, c.A)(r).constructor) : i.apply(r, o))).isPlayAllowed = !0, n.counters = { impression: 0, middleRoll: 1, nonLinear: 1 }, e.blocked || e.availability === "geo" || e.availability === "unavailable" || !e.ads || V.bR.disable || b.lB && !e.ads.tv)
        return n.once("ready", function () { return n._start(e.autoplay, "no-ads"); }), (0, s.A)(n); b.lB && (n.deferSourceInit = !0), n.ads = yi({}, e.ads), n.lastAd = 0, parent.postMessage({ event: "confirmAd" }, "*"); var a = new Promise(function (t) { var r; if (null == (r = e.ads.confirmOn) || !r.includes(q.OI))
        return t(); V.bR.debug && console.time("confirmAd"); var i = setTimeout(t, n.ads.confirmTimeout || 1e3); addEventListener("message", n.confirmAdListener = function (r) { if (!n.adDestroyed && "adFree" === r.data.event) {
        if (V.bR.debug && console.timeEnd("confirmAd"), !r.data.free)
            return t();
        clearTimeout(i), e.autoplay && n.play();
    } }); }); return n.once("ready", function () { return a.then(function () { if (n.adDestroyed) return; n._start(!1, "ok"), n._initAds(e.autoplay, e.live), e.autoplay && n.play(); }); }), n; } (0, l.A)(t, e); var n = t.prototype; return n._start = function (e, t) { var n = this; e && this.play(); var r = function () { (0, R.M1)({ hit: "start", video_id: n.config.id, label: t }), n.emit("start"); }; this.videoElement.paused ? this.onPlay = (0, li.nq)(r) : r(); }, n._initAds = function (e, t) { if (this.adDestroyed || this.adElement) return; var n, r = this; if (hi.log("init, v" + V.rE), this.ads.labelCounters = {}, this.adElement = this.wrapper.appendChild((0, g.y4)([gi.panel, gi.hidden])), this.configureForNativeFullScreen(), this.ads.vmap && !b.lB && !t) { try { const breaks = parseVmap(this.ads.vmap); this.emit("vmap.schedule", { count: breaks.length }); if (!breaks.length) throw new Error("VMAP: no supported linear ad breaks"); this.vmapScheduler = bindVmap(this, breaks); } catch (error) { hi.warn("VMAP", error); this.emit("vmap.error", error); } return; } if (this.ads.seeds ? this.playAd(ki, e) : this.schedulePre(this.ads.unreliablePre ? xi : Ti, e), this.ads.download && null != (n = this.cp) && n.download && (this.cp.download.onConfirmed = function () { return r.playDownloadRoll(); }), !b.lB)
        if (this.initNonLinearAndMid(), t) {
            if (b.lB || b.Fr)
                return;
            var i = (this.ads.fly || {}).offset, o = void 0 === i ? V.bR.flyOffset : i;
            this.scheduleFlyRoll(o);
        }
        else {
            var a = function () { r.videoElement.duration && (r.makePostRoll(), r.off("durationchange", a)); };
            this.on("durationchange", a);
        } }, n.configureForNativeFullScreen = function () { var e, t = this; if (!canRequestFullscreen(this.wrapper)) {
        var n = this.cp.fullscreen;
        n.toggle = function () { !t.isAds || n.external ? t.wasPlay || n.external ? n.constructor.prototype.toggle.call(n) : t.play() : t.ui.notify(ke.Q.fullscreenVsAd); };
        var r = this.ads.pre;
        if (r && r.doubleOnNativeFullScreen && (r.maxImpressions < 2 && (r.maxImpressions = 2), 1 === (null == (e = r.urls) ? void 0 : e.length))) {
            var i = r.urls[0];
            i.includes("maximp=") && !i.includes("maximp=1") || (r.urls = [i, i]);
        }
    } }, n.suppressAd = function (e) { if (this.errorScreenActive) return true; var t, n; return !(null == (t = this.cp) || null == (t = t.pip) || !t.inPicture) || (getFullscreenElement() == this.videoElement ? null == (n = this.ads[e]) || !n.exitFullscreenVideo || void exitDocumentFullscreen() : void 0); }, n.prepareRoll = function (e) { this.ads.rolls = e === ki ? { urls: [this.ads.seeds], isSeeds: !0 } : Ci(yi({ type: e }, this.ads[e])); }, n.initNonLinearAndMid = function () { var e = this, t = this.ads; t.nonLinear || (t.nonLinear = {}); var n = t.midThenNonLinear && t.middle ? function () { return e.scheduleMiddleRoll(); } : function () { return e.scheduleNonLinear(); }; this.once("playing", n); }, n.schedulePre = function (e, t) { var n = this; this.adOnPlay = function () { n.adOnPlay = null, n.playAd(e, t); }; }, n.play = function () { if (this.resumePending || this.errorScreenActive) return; if (!this.isAds || Si != this.ads.rolls.type) {
        this.wasPlay = !0;
        var e = this.onPlay, n = this.adOnPlay;
        null == e || e(), n && (n(), this.lastAd = Date.now(), b.lB && !1 !== this.config.fullPlayTV && requestElementFullscreen(this.wrapper.parentElement)), this.isPlayAllowed && wi(t, "play", this, 3)([]);
    } }, n.adEnd = function (e, t, n) { var r, i = this; hi.warn("end", t); var o = 0 === this.counters.impression; if (this.resumeAfterAd(), this.vmapScheduler && this.vmapScheduler.finish(t)) { if (!this.adDestroyed && !this.isAds) this.cp?.pip?.enable(); return; } if (e && o)
        return this.schedulePre(Ti, n); var source = this.source; var resumed = b.lB && (source.streamDisposal || source.streamOwnsSubtitles || source.sourceGeneration !== undefined); var a = b.lB ? source.deferredInit() : Promise.resolve(); if (resumed) { a = Promise.resolve(a).then(function () { if (i.source === source && !i.isAds && (i.isPlayedBeforeAds || n)) return i.play(); }).catch(function (error) { hi.warn("content resume err", error); }); } if ((!resumed && (this.isPlayedBeforeAds || n)) && a.then(function () { return i.play(); }), null == (r = this.cp.pip) || r.enable(), Oi == t && o && this._fallbackMiddleToNonLiner(), Si === t) {
        var s, c = function (e) { return i.cp.message.show(e); };
        this._leastOnceAdParsed ? this.cp.download.startLoad(c, (null == (s = this.config.source.audio) ? void 0 : s.names) || []) : c(ke.Q.disableAdBlock);
    } }, n.playAd = function (e, t) { if (this.adDestroyed) return; var n, r, i = this; e && this.prepareRoll(e), (r = this.ads.rolls).getUrls && (r.urls = r.getUrls(), r.getUrls = null, Ci(r)); var o = this.ads.rolls, a = o.urls, s = o.label, c = o.isSeeds, u = o.type, l = o.maxImpressions, f = o.vast, d = a.shift(); if (!d && xi == u && 0 === this.counters.impression)
        return hi.log("fallback unreliablePre to pre"), void this.playAd(Ti, t); if (!d || this.counters.impression >= l)
        this.adEnd(c, u, t);
    else {
        var h;
        this.isAds = !0, this.lastAd = Date.now(), null == (n = this.cp) || null == (n = n.pip) || n.disable();
        var p = yi(yi({ skipHandler: function (e, t, n, r) { return h = { time: t, ready: n, skip: r }; }, disableVolumeCheck: !0 }, f || this.ads.vast), {}, { maxImp: l });
        hi.log("new vast", this.adElement, p);
        var v = "function" == typeof ve ? new ve(this.adElement, p) : new (Gr())(this.adElement, p), m = this.addLabel(d, s), g = this._finalizer.fork;
        this.setAdListeners(v, "linear", m);
        this.activeLinearAd = v;
        var y, _ = !this.videoElement.paused || c || u === Ti || this.vmapScheduler ? this.ads.volume || 1 : .02;
        var controls; var clearControls = function () { if (controls) { controls.dispose(); controls = undefined; } };
        g.use = clearControls;
        var clearCreative = function () { clearControls(); h = undefined; };
        v.on("AdCreativeLoading", clearCreative);
        g.use = function () { v.off("AdCreativeLoading", clearCreative); };
        var showControls = function () { if (i.adDestroyed || i.activeLinearAd !== v) return; b.lB || i.adMode(u); try {
            clearControls(); controls = new ui(i.adElement, v, v.adVolume ?? _, i.wrapper, function (e) { return i.emit(e); }, h, i.ads.toLongSkip, i.counters.impression + 1, l);
        } catch (e) { hi.warn("controls build err", e); } };
        if (!c) { v.on("AdImpression", showControls); g.use = function () { v.off("AdImpression", showControls); }; }
        xi == u && (y = setTimeout(function () { hi.warn("break too long unreliablePre selection"), i.prepareRoll(Ti), v.stopAd(); }, 1e3 * V.bR.unreliablePreTimout));
        var owner = this.source; var w = (0, li.nq)(function (e) { hi.warn("end vast", e); clearTimeout(y); Promise.resolve().then(function () { return v.stopAd(); }).catch(function (error) { hi.warn("ad cleanup err", error); }).then(function () { g.f; if (i.adDestroyed || i.activeLinearAd !== v || i.source !== owner || !i.isAds) return; i.activeLinearAd = undefined; i.adElement.classList.remove(gi.impression); i.playAd(null, t); }); });
        v.once("AdError", function (error, code) { if (!i.adDestroyed && i.activeLinearAd === v && i.isAds && i.ads.rolls === o) i.vmapScheduler?.fail(typeof code === "number" ? code : 900); w(error); }), v.once("AdStopped", w), v.on("AdCreativeError", function (error, code) { if (!i.adDestroyed && i.activeLinearAd === v) i.vmapScheduler?.fail(code); }), v.on("AdImpression", function () { if (i.adDestroyed || i.activeLinearAd !== v) return; var e = window, t = "__imps"; e[t] = e[t] + 1 || 1, i.counters.impression++, i.adElement.classList.add(gi.impression), clearTimeout(y); }), this.loadVAST(v, m, _, u, c, function (error) { if (!i.adDestroyed && i.activeLinearAd === v && i.isAds && i.ads.rolls === o) i.vmapScheduler?.fail(); w(error); });
    } }, n.loadVAST = function (e, t, n, r, i, onFailure) { var o = this; this.isPlayAllowed && (this.isPlayedBeforeAds = !this.videoElement.paused), b.lB && (this.isPlayedBeforeAds = !0, lifecycleOps.rememberOwnedAdPosition(this.source), this.source.destroy(), this.ui.badNews.hide()); var a = this._makeRollName(r); this._linearStats(e, a, t); var s = Date.now(); var source = this.source, sourceGeneration = source.sourceGeneration, sharedDisposal = b.lB && (source.streamDisposal || source.streamOwnsSubtitles || sourceGeneration !== undefined); var current = function () { return !o.adDestroyed && o.source === source && source.sourceGeneration === sourceGeneration && o.isAds; }; var fail = function (error) { if (current() && onFailure) { try { Promise.resolve(e.stopAd()).catch(ji); } catch (_) {} onFailure(error); } }; Pi("request", a, { url: t }), (sharedDisposal ? Promise.resolve().then(function () { if (!current()) throw new Error("Источник отменён"); return lifecycleOps.afterSourceDisposal(source, function () { if (!current()) throw new Error("Источник отменён"); return e.load(t); }); }) : e.load(t)).then(function () { if (!current()) { try { Promise.resolve(e.stopAd()).catch(ji); } catch (_) {} return; } Pi("response", a, { url: t, time: Date.now() - s }), hi.log("load ok"), e.adVolume = n, o.isPlayAllowed && ((i || b.lB) && o.adMode(), (i || b.lB && (r === Ti || xi === r)) && (o.isPlayedBeforeAds = !0), b.lB && o.videoElement.removeAttribute("poster")), e.startAd().then(function () { return hi.log("startAd ok"); }).catch(function (e) { hi.warn("startAd err", e); fail(e); }); }).catch(function (e) { hi.warn("load err", e); fail(e); }); }, n._makeRollName = function (e) { if (e)
        return e !== Oi ? e : this.videoElement.paused ? "pauseMiddle" : Oi + this.counters.middleRoll++; }, n._linearStats = function (e, t, n) { var r, i, o, a = this; e.once("AdParsed", function () { r = a._leastOnceAdParsed = !0, Pi("parsed", t, { url: n }); }).once("preload", function () { o = Date.now(), Pi("jsLoad", t, { url: n }); }).once("JSLoaded", function () { i = !0, Pi("jsLoaded", t, { url: n, time: Date.now() - o }); }).once("AdError", function (e) { var o, s, c, u; r ? i || Pi("noJsErr", t, { url: n, label: e }) : (Pi("reqErr", t, { url: n, label: e }), Ti == t && a.emit("vast.reqErr"), Ti == t && (c = function (e) { var t = e.data; t && "playlist hooker is here" == t.response && o(t.blocked); }, u = new Promise(function (e, t) { o = e, addEventListener("message", c), s = setTimeout(t, 555); }).finally(function () { removeEventListener("message", c), clearTimeout(s); }), top.postMessage("is playlist hooker here?", "*"), u).then(function (e) { Pi("bb", t, { url: n, label: e }); }).catch(ji)); }).once("AdImpression", function () { Pi("impression", t, { url: n, label: a.adElement.isConnected }); }); }, n.addLabel = function (e, t) { if (!e || !t)
        return e; var n = this.ads.labelCounters; n[t.val] || (n[t.val] = 1); var r = t.counter ? n[t.val]++ : "", i = new URL(e); return i.searchParams.set(t.name, t.val + r), i.href; }, n.adMode = function (e) { this.isPlayAllowed && (b.lB || (this.isPlayedBeforeAds = !this.videoElement.paused), "fly" !== e && this.pause(), this.adElement.classList.remove(gi.hidden), this.isPlayAllowed = !1); }, n.resumeAfterAd = function () { this.isAds = !1, this.adElement.classList.add(gi.hidden), this.isPlayAllowed = !0, this.counters.impression = 0; }, n.setAdListeners = function (e, t, n) { var r = this; je.concat(["AdRequest", "AdParsed", "AdCreativeError"]).forEach(function (i) { return e.on(i, function (value, code) { hi.log(t, i, value || "-"); var payload = { type: t, url: n }; if (i === "AdError" || i === "AdCreativeError") { payload.message = typeof value === "string" ? value : value?.message || "Advertising error"; if (typeof code === "number") payload.code = code; } r.emit(i, payload); }); }); }, n.playDownloadRoll = function () { this.isAds || this.suppressAd(Si) || (hi.log("downloadRoll"), this.playAd(Si)); }, n.scheduleMiddleRoll = function () { var e = this, t = (this.ads.middle || {}).offset, n = void 0 === t ? V.bR.middleOffset : t; this.nextMiddleTimer = setTimeout(function () { return e.playMiddleRoll(); }, 1e3 * n); }, n.playMiddleRoll = function () { if (this.scheduleNonLinear(), !this.suppressAd(Oi)) {
        var e = this.ads.middle || {}, t = e.pop, n = e.total;
        return n && this.counters.middleRoll > n ? (hi.warn("prevent by middle.total", n), this._fallbackMiddleToNonLiner()) : !t && this.videoElement.paused ? hi.warn("prevent mid on pause") : void (this.isAds || (hi.log("middleRoll"), this.emit("middleRoll"), this.playAdsAgain(Oi)));
    } }, n._fallbackMiddleToNonLiner = function () { var e; null != (e = this.ads.middle) && e.nonLinearFallback && (hi.log("fallback mid to non linear"), this.nonLinear(!0)); }, n.makePostRoll = function () { var e = this, t = this.videoElement.duration; if (t && !(t < V.bR.postMinDuration)) {
        var n = (this.ads.post || {}).offset, r = void 0 === n ? V.bR.postOffset : n;
        this.afterTimeUntil(t - r(t), function () { if (!e.isAds && !e.suppressAd(Ei))
            return hi.log("postRoll"), e.playAdsAgain(Ei), !0; });
    } }, n.scheduleFlyRoll = function (e) { var t = this; this.afterTimeUntil(e, function () { if (!t.isAds && !t.suppressAd()) {
        t.adElement.classList.add(gi.fly), t.playAdsAgain("fly");
        var e = (t.ads.fly || {}).offset, n = void 0 === e ? V.bR.flyOffset : e;
        return t.scheduleFlyRoll(t.videoElement.currentTime + n), !0;
    } }); }, n.afterTimeUntil = function (e, t) { var n = this, r = function () { var i = n.videoElement, o = i.paused, a = i.currentTime; !o && a > e && t() && n.off("timeupdate", r); }; this.on("timeupdate", r); }, n.playAdsAgain = function (e) { var t; Date.now() > this.lastAd + 1e3 * V.bR.coolDown || null != (t = this.ads.post) && t.skipCD && "post" == e ? this.playAd(e) : hi.warn("prevent by cool down"); }, n.scheduleNonLinear = function () { var e = this, t = this.ads.nonLinear.offset, n = void 0 === t ? V.bR.nonLinearOffset : t; this.nextNonLinearTimer = setTimeout(function () { return e.nonLinear(); }, 1e3 * n); }, n.nonLinear = function (e) { var t = this; if ((e || (this.scheduleMiddleRoll(), !this.ads.nonLinear.fallbackOnly)) && !this.isAds && this.ads.nonLinear.url && !this.suppressAd()) {
        var n = this.ads.nonLinear.total;
        if (n && this.counters.nonLinear > n)
            return hi.warn("prevent by nonLinear.total", n);
        this.isAds = !0;
        var r = (0, g.y4)(gi.nonLinear);
        this.wrapper.appendChild(r);
        var i = new (Gr())(r), o = function (e) { t.isAds = !1, r.parentElement === t.wrapper && (0, g.TF)(r), hi.warn(e); };
        i.once("AdError", o), i.once("AdStopped", function () { r.parentElement === t.wrapper && (0, g.TF)(r), t.resumeAfterAd(), t.isPlayedBeforeAds && t.play(); }), this.setAdListeners(i, "non linear", this.ads.nonLinear.url);
        var a = this.addLabel(this.ads.nonLinear.url, this.ads.nonLinear.label);
        i.load(a).then(function () { i.startAd(), t.counters.nonLinear++, Pi("response", "overlay"); }).catch(o), Pi("request", "overlay"), i.on("AdImpression", function () { Pi("impression", "overlay"); }), this.isPlayedBeforeAds = !1, i.on("AdLinearChange", function () { i.adLinear && (r.classList.add(gi.changedToLinear), t.adMode()); });
    } }, n.destroy = function () { this.adDestroyed = true; this.adOnPlay = null; this.vmapScheduler?.destroy(); this.isAds = false; var activeAd = this.activeLinearAd; this.activeLinearAd = undefined; if (activeAd) { try { Promise.resolve(activeAd.stopAd()).catch(ji); } catch (_) {} } removeEventListener("message", this.confirmAdListener), clearTimeout(this.nextNonLinearTimer), clearTimeout(this.nextMiddleTimer), wi(t, "destroy", this, 3)([]); }, (0, a.A)(t); }(Vr), ki = "seeds", xi = "unreliablePre", Ti = "pre", Oi = "middle", Ei = "post", Si = "download";
    function Pi(e, t, n) { (0, R.M1)(yi({ cat: "ad", hit: e, sub: t }, n)); }
    function Ci(e) { var t = e.urls; return e.urls = t ? (0, o.A)(t) : [], e; }
    function ji() { }
    function Li(e, t) { return typed_publicApiOps.legacyOwnKeys(e, t); }
    function Ii(e) { return typed_publicApiOps.legacySpread(e, arguments, Li, r); }
    var PluginRegistry = createPluginRegistryClass();
    var publicApiOps = typed_publicApiOps;
    function createPlayer(e) { return publicApiOps.createPublicPlayer(new Ai(e), function (player) { return new PluginRegistry(player); }, Ri, function (error) { console.error("Venom plugin cleanup failed", error); }, e.features); }
    var Ri = publicApiOps.createSettingsProjection(Ii);
    return state.exports;
}
