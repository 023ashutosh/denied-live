import * as vscode from 'vscode';
import { parseEnvLine } from './envParser';

export class EnvCodeLensProvider implements vscode.CodeLensProvider {
  private visibilityState = new Map<number, boolean>(); // line -> isVisible
  private _onDidChangeCodeLenses = new vscode.EventEmitter<void>();
  public readonly onDidChangeCodeLenses = this._onDidChangeCodeLenses.event;
  
  provideCodeLenses(document: vscode.TextDocument): vscode.CodeLens[] {
    const codeLenses: vscode.CodeLens[] = [];
    
    for (let i = 0; i < document.lineCount; i++) {
      const line = document.lineAt(i);
      const parsed = parseEnvLine(line.text);
      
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
  toggleVisibility(lineNumber: number): void {
    const currentState = this.visibilityState.get(lineNumber) || false;
    this.visibilityState.set(lineNumber, !currentState);
    this._onDidChangeCodeLenses.fire();
  }
  
  // ADD THIS METHOD
  isVisible(lineNumber: number): boolean {
    return this.visibilityState.get(lineNumber) || false;
  }
  
  // ADD THIS METHOD
  setVisibility(lineNumber: number, isVisible: boolean): void {
    this.visibilityState.set(lineNumber, isVisible);
    this._onDidChangeCodeLenses.fire();
  }
  
  // ADD THIS METHOD
  areAllVisible(document: vscode.TextDocument): boolean {
    let envLineCount = 0;
    let visibleCount = 0;
    
    for (let i = 0; i < document.lineCount; i++) {
      const line = document.lineAt(i);
      const parsed = parseEnvLine(line.text);
      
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
  getHiddenLines(): number[] {
    const hiddenLines: number[] = [];
    this.visibilityState.forEach((isVisible, lineNumber) => {
      if (!isVisible) {
        hiddenLines.push(lineNumber);
      }
    });
    return hiddenLines;
  }
}
