/** Original VAST creative selection, with a context-local video capability probe. */
interface CreativeSelectionDependencies {
    video: Pick<HTMLVideoElement, 'canPlayType'>;
    trim(value: any): string;
    scriptType: RegExp;
    imageType: RegExp;
    spread(value: any): any[];
    destructure(value: any, count: number): any[];
}
export function createCreativeSelector(deps: CreativeSelectionDependencies) {
    const score = 'playability';
    function descending(key: string) { return function (a: any, b: any) { return b[key] - a[key]; }; }
    function selectMedia(files: any[] = [], bounds: any): any {
        files = Array.isArray(files) ? files.filter(file => file && typeof file === "object") : [];
        const positive = (value: any): number => typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
        const width = positive(bounds?.width) || 640;
        const height = positive(bounds?.height) || 360;
        const ranked = files.map(file => {
            const type = deps.trim(file.type).toLowerCase();
            const framework = deps.trim(file.apiFramework).toUpperCase();
            const delivery = deps.trim(file.delivery).toLowerCase();
            const uri = deps.trim(file.uri);
            let playability = 0;
            if (uri && !/^(?:javascript|data|blob|file):/i.test(uri)) {
                if (framework === 'VPAID' && deps.scriptType.test(type)) playability = 1;
                else if (!framework && type.startsWith('video/') && (!delivery || delivery === 'progressive' || delivery === 'streaming')) {
                    // IAB samples use descriptive codec labels rather than RFC 6381 strings.
                    const declaredCodec = deps.trim(file.codec);
                    const codec = /^(?:h\.?26[45]|hevc|avc|aac)$/i.test(declaredCodec) ? '' : declaredCodec;
                    const mime = codec && !/[;"\\]/.test(codec) && !/codecs\s*=/i.test(type) ? `${type}; codecs="${codec}"` : type;
                    try { const result = deps.video.canPlayType(mime); if (result === 'probably' || result === 'maybe') playability = 2; } catch (_) { /* unsupported MIME */ }
                }
            }
            const w = positive(file.width), h = positive(file.height);
            const distance = w && h ? Math.abs(Math.log(w / width)) + Math.abs(Math.log(h / height)) : w ? Math.abs(Math.log(w / width)) + 1 : Number.POSITIVE_INFINITY;
            return {...file, [score]:playability, uri, type, apiFramework:framework || undefined, distance, rate:positive(file.bitrate)};
        }).filter(file => file[score]);
        ranked.sort((a,b) => b[score]-a[score] || a.distance-b.distance || b.rate-a.rate);
        // Do not downgrade a failed ordinary video to executable VPAID.
        const best = ranked[0]?.[score];
        const seen = new Set<string>();
        return ranked.filter(file => file[score] === best && !seen.has(file.uri) && (seen.add(file.uri), true)).map(({distance, rate, ...file}) => file);
    }

    function resourceScore(resource: any): number {
        const type = deps.trim(resource.type);
        if (type == 'iframe' || type == 'html') return 2;
        if (type == 'static') {
            if (!resource.creativeType && /\.jpe?g\s*$/.test(resource.data || '')) resource.creativeType = 'image/jpeg';
            const creativeType = deps.trim(resource.creativeType);
            if (deps.imageType.test(creativeType) || creativeType == 'video/mp4') return 3;
            if (deps.scriptType.test(creativeType)) return 1;
            console.warn('no "creativeType" attr on static resource');
        }
        return 0;
    }
    function selectNonLinear(items: any[] = [], bounds: any): any[] {
        return items.filter(function (item) {
            if (!item.scalable && (bounds.width < item.width || bounds.height < item.height)) return false;
            item.resources = (item.resources || []).filter(function (resource: any) {
                resource[score] = resourceScore(resource);
                resource.data = deps.trim(resource.data);
                return resource[score] && resource.data;
            }).sort(descending(score));
            if (item.resources.length) item[score] = item.resources[0][score];
            return item.resources.length;
        }).sort(descending(score));
    }
    function forContainer(container: Pick<Element, 'getBoundingClientRect'>) {
        const bounds = container.getBoundingClientRect();
        return function (ad: any): number {
            ad.creatives = (ad.creatives || []).filter(function (creative: any) { return ['nonLinear', 'linear'].includes(creative.type); }).map(function (creative: any) {
                let selected: any;
                if (creative.type == 'linear') {
                    creative.mediaFiles = selectMedia(creative.mediaFiles, bounds);
                    selected = creative.mediaFiles[0];
                } else {
                    selected = deps.destructure(selectNonLinear(creative.ads, bounds), 1)[0];
                    creative.ads = [selected];
                }
                creative[score] = (selected == null ? undefined : selected[score]) || 0;
                return creative;
            }).filter(function (creative: any) { return creative[score]; }).sort(descending(score));
            ad[score] = (ad.creatives[0] == null ? undefined : ad.creatives[0][score]) || 0;
            return ad[score];
        };
    }
    return forContainer;
}
