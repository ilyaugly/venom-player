/** Context-local VAST data model and ordering. The network resolver remains external. */
interface VastModelDependencies {
    normalizeUrl(value: any): any;
    mergeMissing(source: any, target: any): any;
    cloneData(value: any): any;
    parseVast(xml: any, status: any): { version: any; ads: any[] };
}
interface VastModel { version: any; ads: any[]; }
export function createVastModel(deps: VastModelDependencies) {
    const push = Array.prototype.push;
    function mergeWrapper(wrapper: any, ad: any): any {
        wrapper.vastAdTagURI = deps.normalizeUrl(wrapper.vastAdTagURI);
        ad._removeCredentials = !!wrapper._removeCredentials;
        deps.mergeMissing(wrapper.impressions, ad.impressions);
        deps.mergeMissing(wrapper.errors, ad.errors);
        deps.mergeMissing(wrapper.extensions, ad.extensions);
        const groups: Record<string, any[]> = {};
        for (const type of ['linear', 'companions', 'nonLinear']) {
            groups[type] = wrapper.creatives.filter(function (creative: any) { return creative.type === type; });
        }
        ad.creatives.forEach(function (creative: any) { return deps.mergeMissing(groups[creative.type].shift() || {}, creative); });
        if (ad.type === 'wrapper') {
            for (const type of ['linear', 'companions', 'nonLinear']) push.apply(ad.creatives, groups[type]);
        }
        return ad;
    }
    // Keep the callable constructor shape; the adapter assigns its static fetch method.
    function Ft(this: VastModel, ads: any, version: any): void {
        this.version = version;
        this.ads = deps.cloneData(ads);
        this.ads.forEach(function (ad) {
            ad.system = ad.system || {};
            ad.errors = ad.errors || [];
            ad.creatives.forEach(function (creative: any) {
                const type = creative.type;
                if (type == 'linear') creative.trackingEvents = creative.trackingEvents || [];
                else if (type == 'nonLinear') {
                    creative.trackingEvents = creative.trackingEvents || [];
                    creative.ads.forEach(function (item: any) { item.clickTracking = item.clickTracking || []; });
                } else if (type == 'companions') {
                    creative.companions.forEach(function (item: any) { item.trackingEvents = item.trackingEvents || []; });
                }
            });
        });
    }
    function adsFromResponse(response: any): any[] {
        const document = deps.parseVast(response.data, response.status);
        return document.ads.map(function (ad) { ad._version = document.version; return ad; });
    }
    function isStandalone(ad: any): boolean { return !Number.isInteger(Number(ad.sequence)) || Number(ad.sequence) <= 0; }
    function isInline(ad: any): boolean { return ad.type === 'inline'; }
    function standalone(ads: any): any[] { return (ads || []).filter(isStandalone); }
    function sequenced(ads: any): any[] {
        return (ads || []).filter(function (ad: any) { return !isStandalone(ad); }).sort(function (a: any, b: any) { return Number(a.sequence) - Number(b.sequence); });
    }
    return { mergeWrapper, Ft, adsFromResponse, isStandalone, isInline, standalone, sequenced };
}
