/** Context-local VAST XML parsing and data helpers. No fetching or DOM insertion. */
interface VastNode {
    tag?: string;
    value?: any;
    attributes: Record<string, any>;
    single(selector: string): VastNode & { map<T>(callback: (node: VastNode) => T): T };
    find(selector: string): VastNode[];
    children: () => VastNode[];
}
interface VastParserDependencies {
    typeOf(value: any): string;
    normalizeUrl(value: any): any;
    duration(value: any): any;
}
export function createVastParser(deps: VastParserDependencies) {
    function parseBoolean(value: any): boolean | undefined {
        switch (String(value ?? '').trim().toLowerCase()) {
            case 'true': case '1': return true;
            case 'false': case '0': return false;
        }
    }
    function parseNumber(value: any): number | undefined {
        if (/string|number|boolean/.test(deps.typeOf(value))) {
            if (typeof value === 'string' && !value.trim()) return undefined;
            const number = +value;
            return Number.isFinite(number) ? number : undefined;
        }
    }
    const parser = new DOMParser();
    const reduce = Array.prototype.reduce;
    function wrapNodes(nodes: ArrayLike<Element>): VastNode[] { return Array.prototype.map.call(nodes, wrapNode) as VastNode[]; }
    // XML names may carry namespace prefixes. Match local names, not CSS qualified names.
    function matching(node: Element, selector: string): Element[] {
        const tags = selector.split(',');
        const result: Element[] = [];
        function visit(parent: Element) {
            Array.prototype.forEach.call(parent.childNodes, (child: Node) => {
                if (!(child instanceof Element)) return;
                if (tags.indexOf(child.localName || child.tagName) >= 0) result.push(child);
                visit(child);
            });
        }
        visit(node); return result;
    }
    function wrapNode(node: Element): VastNode {
        return {
            tag: node.localName || node.tagName,
            value: node.childElementCount > 0 ? null : node.textContent,
            attributes: reduce.call(node.attributes, function (result: any, attr: Attr) { result[attr.name] = attr.value; return result; }, {}) as Record<string, any>,
            single: function (selector: string) {
                const selected = matching(node, selector)[0];
                const result: any = selected ? wrapNode(selected) : { attributes: {} };
                result.map = function (callback: any) { return callback(result); };
                return result;
            },
            find: function (selector: string) { return wrapNodes(matching(node, selector)); },
            children: function () { return Array.prototype.filter.call(node.childNodes, function (child: any) { return child instanceof Element; }).map(wrapNode); }
        };
    }
    function isObject(value: any): boolean { return Object(value) === value; }
    function isArray(value: any): boolean { return value instanceof Array; }
    function mergeMissing(source: any, target: any): any {
        if (isArray(source) && isArray(target)) {
            source.filter(function (value: any) { return target.indexOf(value) < 0; }).forEach(function (value: any) { target.push(value); });
            return target;
        }
        return Object.keys(source).reduce(function (result, key) {
            if (isObject(source[key]) && isObject(result[key])) mergeMissing(source[key], result[key]);
            if (!(key in result)) result[key] = source[key];
            return result;
        }, target || {});
    }
    function cloneData(value: any): any {
        if (isArray(value)) return value.map(cloneData);
        if (!isObject(value)) return value;
        const result: any = {};
        Object.keys(value).forEach(function (key) { result[key] = cloneData(value[key]); });
        return result;
    }
    function cleanData(value: any, recursive?: boolean): any {
        if (Object(value) !== value) return value;
        const result: any = {};
        Object.keys(value).forEach(function (key) {
            if (recursive && value[key] instanceof Array) result[key] = value[key].filter(function (item: any) { return item !== undefined; }).map(function (item: any) { return cleanData(item, true); });
            else if (recursive && value[key] instanceof Object) result[key] = cleanData(value[key], true);
            else if (value[key] !== undefined) result[key] = value[key];
        });
        return result;
    }
    const errorPrefix = 'VAST tag ';
    function trimText(value: any): string { return typeof value !== 'string' ? '' : value.trim(); }
    function readWrapper(node: VastNode) { return { type: 'wrapper', vastAdTagURI: trimText(node.single('VASTAdTagURI').value) }; }
    function readInline(node: VastNode) { return { type: 'inline', title: trimText(node.single('AdTitle').value), description: trimText(node.single('Description').value), survey: node.single('Survey').value }; }
    function materializeExtension(node: VastNode): any { return (node as any).children = node.children().map(materializeExtension), node; }
    function readFlag(): any {
        const value = (arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : '') || '';
        const fallback = arguments.length > 1 ? arguments[1] : undefined;
        const trimmed = value.trim();
        return trimmed.length ? (parseBoolean(trimmed) ?? fallback) : fallback;
    }
    function readResources(node: VastNode) {
        return node.find('StaticResource,IFrameResource,HTMLResource').map(function (resource) {
            return { type: resource.tag!.replace(/Resource$/, '').toLowerCase(), creativeType: resource.attributes.creativeType, data: trimText(resource.value) };
        });
    }
    const creativeReaders: Record<string, (node: VastNode) => any> = {
        Linear: function (node) {
            const clicks = node.find('VideoClicks')[0];
            const duration = deps.duration(node.single('Duration').value) || undefined;
            const rawOffset = trimText(node.attributes.skipoffset);
            const percent = /^(\d+(?:\.\d+)?)%$/.exec(rawOffset);
            const seconds = percent ? (duration === undefined ? undefined : duration * Number(percent[1]) / 100) : rawOffset ? deps.duration(rawOffset) : undefined;
            const offset = typeof seconds === 'number' && Number.isFinite(seconds) && seconds >= 0 && (duration === undefined || seconds <= duration) ? seconds : undefined;
            let parameters = node.single('AdParameters').value;
            if (typeof parameters === 'string') parameters = parameters.trim();
            return { type: 'linear', duration, skipOffset: offset, parameters,
                trackingEvents: node.find('Tracking').map(function (item) { return { event: item.attributes.event, uri: trimText(item.value), offset: item.attributes.offset }; }),
                videoClicks: clicks && { clickThrough: trimText(clicks.single('ClickThrough').value), clickTrackings: clicks.find('ClickTracking').map(function (item) { return deps.normalizeUrl(item.value); }), customClicks: clicks.find('CustomClick').map(function (item) { return { id: item.attributes.id, uri: deps.normalizeUrl(item.value) }; }) },
                interactiveCreativeFiles: node.find('InteractiveCreativeFile').map(item => ({uri: trimText(item.value), type: item.attributes.type, apiFramework: item.attributes.apiFramework, variableDuration: parseBoolean(item.attributes.variableDuration)})).filter(item => item.uri),
                mediaFiles: node.find('MediaFile').map(function (item) { const attr = item.attributes; return { id: attr.id, delivery: attr.delivery, type: attr.type, codec: attr.codec, uri: deps.normalizeUrl(item.value), bitrate: parseNumber(attr.bitrate), width: parseNumber(attr.width), height: parseNumber(attr.height), scalable: parseBoolean(attr.scalable), maintainAspectRatio: parseBoolean(attr.maintainAspectRatio), apiFramework: attr.apiFramework }; }) };
        },
        CompanionAds: function (node) { return { type: 'companions', companions: node.find('Companion').map(function (item) { const attr = item.attributes; return { id: attr.id, width: parseNumber(attr.width), height: parseNumber(attr.height), expandedWidth: parseNumber(attr.expandedWidth), expandedHeight: parseNumber(attr.expandedHeight), apiFramework: attr.apiFramework, resources: readResources(item), trackingEvents: item.find('Tracking').map(function (tracking) { return { event: tracking.attributes.event, uri: deps.normalizeUrl(tracking.value) }; }), clickThrough: trimText(item.single('CompanionClickThrough').value), altText: item.single('AltText').value, parameters: item.single('AdParameters').value }; }) }; },
        NonLinearAds: function (node) { return { type: 'nonLinear', ads: node.find('NonLinear').map(function (item) { const attr = item.attributes; return { id: attr.id, width: parseNumber(attr.width), height: parseNumber(attr.height), expandedWidth: parseNumber(attr.expandedWidth), expandedHeight: parseNumber(attr.expandedHeight), scalable: parseBoolean(attr.scalable), maintainAspectRatio: parseBoolean(attr.maintainAspectRatio), minSuggestedDuration: deps.duration(attr.minSuggestedDuration) || undefined, apiFramework: attr.apiFramework, resources: readResources(item), clickThrough: trimText(item.single('NonLinearClickThrough').value), clickTracking: item.find('NonLinearClickTracking').map(function (tracking) { return deps.normalizeUrl(tracking.value); }), parameters: item.single('AdParameters').value }; }), trackingEvents: node.find('Tracking').map(function (item) { return { event: item.attributes.event, uri: trimText(item.value), offset: item.attributes.offset }; }) }; }
    };
    function readCreative(node: VastNode): any {
        const selected = node.single('Linear,CompanionAds,NonLinearAds');
        const reader = creativeReaders[selected.tag!];
        if (reader) return Object.assign({ id: node.attributes.id, sequence: parseNumber(node.attributes.sequence), adID: node.attributes.adId ?? node.attributes.AdID, universalAdIds: node.find('UniversalAdId').map(item => ({ idRegistry: item.attributes.idRegistry, value: trimText(item.value) })).filter(item => item.value) }, reader(selected));
    }
    function parseVast(xml: any, status: any): any {
        if (status == 204 || !xml || typeof xml === 'string' && !xml.trim()) throw Object.assign(new Error(status == 204 ? 'VAST: HTTP 204 (no content)' : 'VAST: empty response body'), {vastCode:303});
        const document = parser.parseFromString(xml, 'application/xml');
        const root = document.documentElement?.localName === 'VAST' ? wrapNode(document.documentElement) : undefined;
        if (document.querySelector('parsererror') || !root) throw Object.assign(new Error(errorPrefix + 'not found'), {vastCode:100});
        const rawAds = root.children().filter(node => node.tag === 'Ad');
        const ads = rawAds.map(function (node) {
            const content = node.single('Wrapper,InLine');
            if (!content.tag) return undefined;
            const wrapper = content.tag === 'Wrapper';
            if (wrapper && !trimText(content.single('VASTAdTagURI').value)) return undefined;
            const attr = wrapper ? content.attributes : {};
            const readContent = wrapper ? readWrapper : readInline;
            return Object.assign({ id: node.attributes.id, sequence: parseNumber(node.attributes.sequence), system: node.single('AdSystem').map(function (system) { return { name: system.value, version: system.attributes.version }; }), errors: node.find('Error').map(function (error) { return deps.normalizeUrl(error.value); }), impressions: node.find('Impression').map(function (impression) { return { uri: deps.normalizeUrl(impression.value), id: impression.attributes.id }; }), extensions: node.find('Extension').map(materializeExtension), creatives: node.find('Creative').map(readCreative).filter(Boolean), fallbackOnNoAd: (readFlag as any)(attr.fallbackOnNoAd, false), allowMultipleAds: (readFlag as any)(attr.allowMultipleAds, false), followAdditionalWrappers: (readFlag as any)(attr.followAdditionalWrappers ?? attr.followAdditonalWrappers, true) }, readContent(content));
        }).filter(Boolean);
        if (!ads.length) {
            // Root Error belongs to the no-ad response, not an individual creative.
            const rootErrors = root.children().filter(node => node.tag === 'Error').map(node => deps.normalizeUrl(node.value)).filter(uri => typeof uri === 'string' && uri.trim());
            throw Object.assign(new Error(rawAds.length ? `VAST has ${rawAds.length} Ad element(s) but no valid InLine/Wrapper` : 'VAST contains no ads (empty ad-server response)'), {vastCode:rawAds.length ? 101 : 303, rootErrors});
        }
        return cleanData({ ads, version: root.attributes.version }, true);
    }
    return { parseVast, mergeMissing, cloneData, cleanData };
}
