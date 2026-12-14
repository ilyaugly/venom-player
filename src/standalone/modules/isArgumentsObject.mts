const tag = Object.prototype.toString, argumentsTag = tag.call(function () { return arguments; }());
export const isArgumentsObject = [function (value: unknown): boolean { return tag.call(value) === argumentsTag; }][0];
