const indexOf = String.prototype.indexOf;
export const stringContains = [function (this: string, value: string): boolean { return indexOf.call(this, value, arguments[1]) > -1; }][0];
