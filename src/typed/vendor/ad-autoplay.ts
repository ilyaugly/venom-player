/** Original autoplay probe and media readiness routines. Initialization is split to retain adapter evaluation order. */
interface AutoplayDependencies {
    y: any;
    N: any;
    H: any;
    F: any;
    Ge: any;
    a: any;
    b: any;
    _e: any;
    Ue: boolean;
}
export function createAdAutoplay({ y, N, H, F, Ge, a, b, _e, Ue }: AutoplayDependencies) {
    function He(this: any): any { }
    var qe: any, Ve: any = y(), We: any = tt(), Qe: any = We.play();
    var Ke: string, Je: string;
    function finishInitialization() {
        Qe ? Qe.catch(He) : qe = !0, We = null;
        Ke = "autoplayAllowed_" + window.location.host, Je = "is denied";
    }
    var Ze: any = function (this: any): any {
        return Ze = a(b().mark(function e(this: any): any {
            var t: any, n: any, r: any;
            return b().wrap(function (this: any, e: any): any {
                for (;;)
                    switch (e.prev = e.next) {
                        case 0:
                            if (Ve("check..."), !((window as any)[Ke] || Ue || qe)) {
                                e.next = 1;
                                break;
                            }
                            return e.abrupt("return");
                        case 1: return e.next = 2, F();
                        case 2:
                            if (Ge(t = tt({ opacity: ".1", position: "absolute" })), document.body.appendChild(t), nt(t), e.prev = 3, Ve("try play new"), !(n = t.play())) {
                                e.next = 4;
                                break;
                            }
                            return e.next = 4, _e(n, 999);
                        case 4:
                            e.next = 6;
                            break;
                        case 5: throw e.prev = 5, r = e.catch(3), Ve(Je, r), new Error(r || Je);
                        case 6: return e.prev = 6, document.body.removeChild(t), e.finish(6);
                        case 7:
                        case "end": return e.stop();
                    }
            }, e, null, [[3, 5, 6, 7]]);
        })), Ze.apply(this, arguments);
    };
    function $e(this: any, e: any): any { return et.apply(this, arguments); }
    var et: any = function (this: any): any {
        return et = a(b().mark(function e(this: any, t: any): any {
            var n: any, r: any;
            return b().wrap(function (this: any, e: any): any {
                for (;;)
                    switch (e.prev = e.next) {
                        case 0:
                            if (n = !0, Ge(t), !(r = t.play()) || !r.then) {
                                e.next = 4;
                                break;
                            }
                            return e.prev = 1, e.next = 2, _e(r, 999);
                        case 2:
                            e.next = 4;
                            break;
                        case 3: e.prev = 3, e.catch(1), n = !1, t.muted = !0;
                        case 4:
                            for (; t.firstElementChild;)
                                t.removeChild(t.firstElementChild);
                            return t.src = "", e.abrupt("return", n);
                        case 5:
                        case "end": return e.stop();
                    }
            }, e, null, [[1, 3]]);
        })), et.apply(this, arguments);
    };
    function tt(this: any, e?: any, t?: any): any { return N("video", e, t, { "x-webkit-playsinline": "", "webkit-playsinline": "", playsinline: "" }); }
    function nt(this: any, e: any): any {
        if (!H(HTMLVideoElement.prototype.play)) {
            Ve("WARN! HTMLVideoElement.prototype.play has been override");
            var t: any = N("iframe", { display: "none" });
            document.body.appendChild(t), t.contentWindow.document.open(), t.contentWindow.document.close(), e.play = t.contentWindow.HTMLVideoElement.prototype.play, t.parentNode.removeChild(t), Ve(H(e.play) ? "restored" : "restore was failed");
        }
    }
    return { He, Ve, get Ke() { return Ke; }, Ze: function (this: any, ...args: any[]) { return Ze.apply(this, args); }, $e, tt, nt, finishInitialization };
}
