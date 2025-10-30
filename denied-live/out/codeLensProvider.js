"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnvCodeLensProvider = void 0;
const vscode = __importStar(require("vscode"));
const envParser_1 = require("./envParser");
class EnvCodeLensProvider {
    visibilityState = new Map(); // line -> isVisible
    _onDidChangeCodeLenses = new vscode.EventEmitter();
    onDidChangeCodeLenses = this._onDidChangeCodeLenses.event;
    provideCodeLenses(document) {
        const codeLenses = [];
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const parsed = (0, envParser_1.parseEnvLine)(line.text);
            if (parsed) {
                const isVisible = this.visibilityState.get(i) || false;
                // Position the CodeLens at the end of the line
                const range = new vscode.Range(i, line.text.length, i, line.text.length);
                // Toggle visibility button
                codeLenses.push(new vscode.CodeLens(range, {
                    title: isVisible ? '$(eye-closed) Hide' : '$(eye) Show',
                    command: 'denied-live.toggle',
                    arguments: [i]
                }));
                // Copy value button
                codeLenses.push(new vscode.CodeLens(range, {
                    title: '$(copy) Copy Value',
                    command: 'denied-live.copyValue',
                    arguments: [i]
                }));
                // Copy key=value button
                codeLenses.push(new vscode.CodeLens(range, {
                    title: '$(copy) Copy Key=Value',
                    command: 'denied-live.copyKeyValue',
                    arguments: [i]
                }));
            }
        }
        return codeLenses;
    }
    // ADD THIS METHOD
    toggleVisibility(lineNumber) {
        const currentState = this.visibilityState.get(lineNumber) || false;
        this.visibilityState.set(lineNumber, !currentState);
        this._onDidChangeCodeLenses.fire();
    }
    // ADD THIS METHOD
    isVisible(lineNumber) {
        return this.visibilityState.get(lineNumber) || false;
    }
    // ADD THIS METHOD
    setVisibility(lineNumber, isVisible) {
        this.visibilityState.set(lineNumber, isVisible);
        this._onDidChangeCodeLenses.fire();
    }
    // ADD THIS METHOD
    areAllVisible(document) {
        let envLineCount = 0;
        let visibleCount = 0;
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const parsed = (0, envParser_1.parseEnvLine)(line.text);
            if (parsed) {
                envLineCount++;
                if (this.isVisible(i)) {
                    visibleCount++;
                }
            }
        }
        // Return true if more than half are visible (or all are visible)
        return envLineCount > 0 && visibleCount >= envLineCount / 2;
    }
    // ADD THIS METHOD
    getHiddenLines() {
        const hiddenLines = [];
        this.visibilityState.forEach((isVisible, lineNumber) => {
            if (!isVisible) {
                hiddenLines.push(lineNumber);
            }
        });
        return hiddenLines;
    }
}
exports.EnvCodeLensProvider = EnvCodeLensProvider;
//# sourceMappingURL=codeLensProvider.js.map