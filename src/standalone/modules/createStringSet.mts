const forEach = Array.prototype.forEach, create = Object.create;
export const createStringSet = [function (value: string): Record<string, boolean> { const result: Record<string, boolean> = create(null); forEach.call(arguments, function (key: string) { result[key] = true; }); return result; }][0] as (value: string, ...rest: string[]) => Record<string, boolean>;
