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
exports.DecorationManager = void 0;
const vscode = __importStar(require("vscode"));
class DecorationManager {
    hiddenDecoration;
    constructor() {
        this.hiddenDecoration = vscode.window.createTextEditorDecorationType({
            color: 'transparent',
            backgroundColor: 'transparent'
        });
    }
    applyHiding(editor, ranges) {
        // Create decorations with dynamic content that replaces the original text
        const decorationOptions = ranges.map(range => {
            const text = editor.document.getText(range);
            const dotsCount = Math.min(Math.max(text.trim().length, 3), 10); // Min 3, max 10 dots
            const dots = '•'.repeat(dotsCount);
            return {
                range,
                renderOptions: {
                    before: {
                        contentText: dots,
                        color: new vscode.ThemeColor('editorLineNumber.foreground'),
                        fontWeight: 'normal'
                    }
                }
            };
        });
        editor.setDecorations(this.hiddenDecoration, decorationOptions);
    }
    clearHiding(editor) {
        editor.setDecorations(this.hiddenDecoration, []);
    }
    dispose() {
        this.hiddenDecoration.dispose();
    }
}
exports.DecorationManager = DecorationManager;
//# sourceMappingURL=decorationManager.js.map