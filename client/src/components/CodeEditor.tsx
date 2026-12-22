import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type { Diagnostic } from '@robolearn/circuit-core';
 
interface Props {
  value: string;
  onChange: (v: string) => void;
  language: 'arduino-cpp' | 'micropython';
  diagnostics?: Diagnostic[];
  readOnly?: boolean;
}
 
/** Monaco editor (the editor inside VS Code) with compiler errors shown as red underlines. */
export default function CodeEditor({
  value,
  onChange,
  language,
  diagnostics = [],
  readOnly,
}: Props) {
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
 
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel();
    if (!editor || !monaco || !model) return;
    monaco.editor.setModelMarkers(
      model,
      'robolearn',
      diagnostics.map((d) => ({
        severity:
          d.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
        message: d.message,
        startLineNumber: Math.max(1, d.line),
        startColumn: Math.max(1, d.column || 1),
        endLineNumber: Math.max(1, d.line),
        endColumn: 1000,
      })),
    );
  }, [diagnostics]);
 
  return (
    <Editor
      height="100%"
      language={language === 'micropython' ? 'python' : 'cpp'}
      value={value}
      theme="vs-dark"
      onChange={(v) => onChange(v ?? '')}
      onMount={(editor, monaco) => {
        editorRef.current = editor;
        monacoRef.current = monaco;
      }}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        scrollBeyondLastLine: false,
        readOnly,
        automaticLayout: true,
        tabSize: 2,
      }}
    />
  );
}
