import { supportsStringContains } from "../modules/supportsStringContains.mjs";
import { stringContains } from "../modules/stringContains.mjs";
export const containsString = supportsStringContains() ? (String.prototype as String & {contains: typeof stringContains}).contains : stringContains;
