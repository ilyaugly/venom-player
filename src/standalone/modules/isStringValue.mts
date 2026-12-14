const tag = Object.prototype.toString, stringTag = tag.call("");
export const isStringValue = [function (value: unknown): boolean { return typeof value === "string" || !!value && typeof value === "object" && (value instanceof String || tag.call(value) === stringTag) || false; }][0];
