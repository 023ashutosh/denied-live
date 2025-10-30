"use strict";
// stateManager.ts
// # Commands, config, CodeLens contrib
Object.defineProperty(exports, "__esModule", { value: true });
exports.StateManager = void 0;
class StateManager {
    visibilityState = new Map();
    // Key: document URI, Value: Map of line number -> isVisible
    /**
     * Toggle visibility for a specific line in a document
     */
    toggleVisibility(documentUri, lineNumber) {
        if (!this.visibilityState.has(documentUri)) {
            this.visibilityState.set(documentUri, new Map());
        }
        const docState = this.visibilityState.get(documentUri);
        const currentState = docState.get(lineNumber) || false;
        docState.set(lineNumber, !currentState);
    }
    /**
     * Check if a line is currently visible
     */
    isVisible(documentUri, lineNumber) {
        const docState = this.visibilityState.get(documentUri);
        return docState?.get(lineNumber) || false;
    }
    /**
     * Hide all lines in a document
     */
    hideAll(documentUri, lineNumbers) {
        if (!this.visibilityState.has(documentUri)) {
            this.visibilityState.set(documentUri, new Map());
        }
        const docState = this.visibilityState.get(documentUri);
        lineNumbers.forEach(line => docState.set(line, false));
    }
    /**
     * Show all lines in a document
     */
    showAll(documentUri, lineNumbers) {
        if (!this.visibilityState.has(documentUri)) {
            this.visibilityState.set(documentUri, new Map());
        }
        const docState = this.visibilityState.get(documentUri);
        lineNumbers.forEach(line => docState.set(line, true));
    }
    /**
     * Get all hidden line numbers for a document
     */
    getHiddenLines(documentUri) {
        const docState = this.visibilityState.get(documentUri);
        if (!docState)
            return [];
        const hiddenLines = [];
        docState.forEach((isVisible, lineNumber) => {
            if (!isVisible) {
                hiddenLines.push(lineNumber);
            }
        });
        return hiddenLines;
    }
    /**
     * Clear state for a specific document (when closed)
     */
    clearDocument(documentUri) {
        this.visibilityState.delete(documentUri);
    }
    /**
     * Clear all state
     */
    clearAll() {
        this.visibilityState.clear();
    }
    /**
     * Get visibility stats for a document
     */
    getStats(documentUri) {
        const docState = this.visibilityState.get(documentUri);
        if (!docState)
            return { total: 0, hidden: 0, visible: 0 };
        let hidden = 0;
        let visible = 0;
        docState.forEach((isVisible) => {
            if (isVisible)
                visible++;
            else
                hidden++;
        });
        return { total: hidden + visible, hidden, visible };
    }
}
exports.StateManager = StateManager;
//# sourceMappingURL=%20stateManager.js.map