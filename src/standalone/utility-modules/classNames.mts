    var r = {}.hasOwnProperty;
    function i(...values: unknown[]): string { for (var e: (string | number)[] = [], t = 0; t < arguments.length; t++) {
        var n = values[t];
        if (n) {
            var o = typeof n;
            if ("string" === o || "number" === o)
                e.push(n as string | number);
            else if (Array.isArray(n)) {
                if (n.length) {
                    var a = i.apply(null, n);
                    a && e.push(a);
                }
            }
            else if ("object" === o)
                if ((n as object).toString === Object.prototype.toString)
                    for (var s in n as Record<string, unknown>)
                        r.call(n, s) && (n as Record<string, unknown>)[s] && e.push(s);
                else
                    e.push((n as object).toString());
        }
    } return e.join(" "); }
i.default = i;
export { i as classNames };
