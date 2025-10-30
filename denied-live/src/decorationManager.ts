import * as vscode from 'vscode';

export class DecorationManager {
  private hiddenDecoration: vscode.TextEditorDecorationType;
  
  constructor() {
    this.hiddenDecoration = vscode.window.createTextEditorDecorationType({
      color: 'transparent',
      backgroundColor: 'transparent'
    });
  }
  
  applyHiding(editor: vscode.TextEditor, ranges: vscode.Range[]): void {
    // Create decorations with dynamic content that replaces the original text
    const decorationOptions: vscode.DecorationOptions[] = ranges.map(range => {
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
  
  clearHiding(editor: vscode.TextEditor): void {
    editor.setDecorations(this.hiddenDecoration, []);
  }
  
  dispose(): void {
    this.hiddenDecoration.dispose();
  }
}
