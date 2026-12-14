import { supportsStringContainsAlternate } from "../modules/supportsStringContainsAlternate.mjs";
import { stringContainsAlternate } from "../modules/stringContainsAlternate.mjs";
export const containsStringAlternate = supportsStringContainsAlternate() ? (String.prototype as String & {contains: typeof stringContainsAlternate}).contains : stringContainsAlternate;
