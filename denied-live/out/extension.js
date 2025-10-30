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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const decorationManager_1 = require("./decorationManager");
const codeLensProvider_1 = require("./codeLensProvider");
const envParser_1 = require("./envParser");
function activate(context) {
    const decorationManager = new decorationManager_1.DecorationManager();
    const codeLensProvider = new codeLensProvider_1.EnvCodeLensProvider();
    // Create status bar item for dynamic toggle
    const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.command = 'denied-live.toggleAll';
    context.subscriptions.push(statusBarItem);
    // Register CodeLens for .env files
    const selector = { pattern: '**/.env*' };
    context.subscriptions.push(vscode.languages.registerCodeLensProvider(selector, codeLensProvider));
    // Toggle command
    context.subscriptions.push(vscode.commands.registerCommand('denied-live.toggle', (lineNumber) => {
        const editor = vscode.window.activeTextEditor;
        if (!editor)
            return;
        codeLensProvider.toggleVisibility(lineNumber);
        updateDecorations(editor, decorationManager, codeLensProvider);
        updateStatusBarItem(statusBarItem, editor, codeLensProvider);
        vscode.commands.executeCommand('vscode.executeCodeLensProvider');
    }));
    // Copy value command
    context.subscriptions.push(vscode.commands.registerCommand('denied-live.copyValue', async (lineNumber) => {
        const editor = vscode.window.activeTextEditor;
        if (!editor)
            return;
        const line = editor.document.lineAt(lineNumber);
        const parsed = (0, envParser_1.parseEnvLine)(line.text);
        if (parsed) {
            await vscode.env.clipboard.writeText(parsed.value);
            vscode.window.showInformationMessage(`Copied value: ${parsed.value.length > 20 ? parsed.value.substring(0, 20) + '...' : parsed.value}`);
        }
    }));
    // Copy key=value command
    context.subscriptions.push(vscode.commands.registerCommand('denied-live.copyKeyValue', async (lineNumber) => {
        const editor = vscode.window.activeTextEditor;
        if (!editor)
            return;
        const line = editor.document.lineAt(lineNumber);
        const parsed = (0, envParser_1.parseEnvLine)(line.text);
        if (parsed) {
            const keyValue = `${parsed.key}=${parsed.value}`;
            await vscode.env.clipboard.writeText(keyValue);
            vscode.window.showInformationMessage(`Copied: ${parsed.key}=${parsed.value.length > 15 ? parsed.value.substring(0, 15) + '...' : parsed.value}`);
        }
    }));
    // Global Show All command
    context.subscriptions.push(vscode.commands.registerCommand('denied-live.showAll', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || !isEnvFile(editor.document))
            return;
        // Show all environment variables in the current file
        const document = editor.document;
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const parsed = (0, envParser_1.parseEnvLine)(line.text);
            if (parsed) {
                // Set visibility to true for this line
                codeLensProvider.setVisibility(i, true);
            }
        }
        // Update decorations and refresh CodeLens
        updateDecorations(editor, decorationManager, codeLensProvider);
        vscode.commands.executeCommand('vscode.executeCodeLensProvider');
        // Show confirmation message
        vscode.window.showInformationMessage('All environment variables are now visible');
    }));
    // Dynamic Toggle All command
    context.subscriptions.push(vscode.commands.registerCommand('denied-live.toggleAll', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || !isEnvFile(editor.document))
            return;
        const document = editor.document;
        const areAllVisible = codeLensProvider.areAllVisible(document);
        // Toggle based on current state
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            const parsed = (0, envParser_1.parseEnvLine)(line.text);
            if (parsed) {
                // If most are visible, hide all. If most are hidden, show all.
                codeLensProvider.setVisibility(i, !areAllVisible);
            }
        }
        // Update decorations, status bar, and refresh CodeLens
        updateDecorations(editor, decorationManager, codeLensProvider);
        updateStatusBarItem(statusBarItem, editor, codeLensProvider);
        vscode.commands.executeCommand('vscode.executeCodeLensProvider');
        // Show confirmation message
        const action = areAllVisible ? 'hidden' : 'visible';
        vscode.window.showInformationMessage(`All environment variables are now ${action}`);
    }));
    // Immediate activation for currently open .env files
    const activeEditor = vscode.window.activeTextEditor;
    if (activeEditor && isEnvFile(activeEditor.document)) {
        // Process immediately without delay
        setImmediate(() => {
            updateDecorations(activeEditor, decorationManager, codeLensProvider);
            updateStatusBarItem(statusBarItem, activeEditor, codeLensProvider);
        });
    }
    else {
        updateStatusBarItem(statusBarItem, activeEditor, codeLensProvider);
    }
    // Auto-hide on file open - immediate processing
    vscode.window.onDidChangeActiveTextEditor(editor => {
        if (editor && isEnvFile(editor.document)) {
            // Process immediately
            setImmediate(() => {
                updateDecorations(editor, decorationManager, codeLensProvider);
                updateStatusBarItem(statusBarItem, editor, codeLensProvider);
            });
        }
        else {
            updateStatusBarItem(statusBarItem, editor, codeLensProvider);
        }
    });
    // Handle document changes for immediate updates
    vscode.workspace.onDidChangeTextDocument(event => {
        const editor = vscode.window.activeTextEditor;
        if (editor && editor.document === event.document && isEnvFile(event.document)) {
            // Debounce updates to avoid excessive processing
            clearTimeout(updateDecorations.timeout);
            updateDecorations.timeout = setTimeout(() => {
                updateDecorations(editor, decorationManager, codeLensProvider);
                updateStatusBarItem(statusBarItem, editor, codeLensProvider);
            }, 100);
        }
    });
}
// Helper function to check if document is an .env file
function isEnvFile(document) {
    return document.fileName.includes('.env') ||
        document.languageId === 'properties' ||
        document.languageId === 'dotenv';
}
// Helper function to update status bar item
function updateStatusBarItem(statusBarItem, editor, codeLensProvider) {
    if (!editor || !isEnvFile(editor.document)) {
        statusBarItem.hide();
        return;
    }
    const areAllVisible = codeLensProvider.areAllVisible(editor.document);
    const icon = areAllVisible ? '$(eye-closed)' : '$(eye)';
    const action = areAllVisible ? 'Hide All' : 'Show All';
    statusBarItem.text = `${icon} ${action}`;
    statusBarItem.tooltip = `Click to ${action.toLowerCase()} environment variables`;
    statusBarItem.show();
}
// ADD THIS FUNCTION OUTSIDE activate()
function updateDecorations(editor, decorationManager, codeLensProvider) {
    const document = editor.document;
    const rangesToHide = [];
    for (let i = 0; i < document.lineCount; i++) {
        const line = document.lineAt(i);
        const parsed = (0, envParser_1.parseEnvLine)(line.text);
        if (parsed) {
            const isVisible = codeLensProvider.isVisible(i);
            if (!isVisible) {
                // Hide the value part
                const valueStart = line.text.indexOf('=') + 1;
                const range = new vscode.Range(i, valueStart, i, line.text.length);
                rangesToHide.push(range);
            }
        }
    }
    // Apply hiding decorations
    if (rangesToHide.length > 0) {
        decorationManager.applyHiding(editor, rangesToHide);
    }
    else {
        decorationManager.clearHiding(editor);
    }
}
function deactivate() { }
//# sourceMappingURL=extension.js.map