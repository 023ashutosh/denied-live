"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseEnvLine = parseEnvLine;
function parseEnvLine(line) {
    // Skip comments and empty lines
    if (line.trim().startsWith('#') || line.trim() === '') {
        return null;
    }
    const envRegex = /^([A-Z_][A-Z0-9_]*)=(.*)$/;
    const match = line.match(envRegex);
    if (!match)
        return null;
    const key = match[1];
    const value = match[2].replace(/^["']|["']$/g, ''); // Remove quotes
    const valueStart = line.indexOf('=') + 1;
    const valueEnd = line.length;
    return { key, value, valueRange: [valueStart, valueEnd] };
}
//# sourceMappingURL=envParser.js.map