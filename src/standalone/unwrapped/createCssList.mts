export interface CssSourceMap { sources: string[]; sourceRoot?: string; [key: string]: unknown }
export type CssEntry = [id: number | string | null, css: string, media?: string, sourceMap?: CssSourceMap];
export interface CssList extends Array<CssEntry> {
  locals?: Record<string, string>;
  i(entries: string | CssEntry[], media?: string, deduplicate?: boolean): void;
}
export const createCssList = [function (sourceMaps: boolean): CssList {
  const list = [] as unknown as CssList;
  list.toString = function () {
    return this.map(function (entry) {
      const css = entry[1] || "", map = entry[3];
      let text = css;
      if (map && sourceMaps && typeof btoa === "function") {
        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(map))));
        const marker = "/*# sourceMappingURL=data:application/json;charset=utf-8;base64,".concat(encoded, " */");
        const urls = map.sources.map(function (source) { return "/*# sourceURL=".concat(map.sourceRoot || "").concat(source, " */"); });
        text = [css].concat(urls).concat([marker]).join("\n");
      }
      return entry[2] ? "@media ".concat(entry[2], " {").concat(text, "}") : text;
    }).join("");
  };
  list.i = function (entries, media, deduplicate) {
    if (typeof entries === "string") entries = [[null, entries, ""]];
    const seen: Record<string, boolean> = {};
    if (deduplicate) for (let index = 0; index < this.length; index++) {
      const id = this[index][0];
      if (id != null) seen[id] = true;
    }
    for (let index = 0; index < entries.length; index++) {
      const entry = ([] as unknown[]).concat(entries[index]) as CssEntry;
      if (deduplicate && seen[entry[0] as string]) continue;
      if (media) entry[2] = entry[2] ? "".concat(media, " and ").concat(entry[2]) : media;
      list.push(entry);
    }
  };
  return list;
}][0];
