import React, { useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import codeExecutionService from '../services/codeExecution';
import type { ExecutionResult } from '../services/codeExecution';

interface CodeEditorProps {
  filename: string | null;
  content: string;
  onSave: (filename: string, content: string) => void;
  onChange: (content: string) => void;
  onExecutionResult?: (result: ExecutionResult) => void;
}

const CodeEditor: React.FC<CodeEditorProps> = ({
  filename,
  content,
  onSave,
  onChange,
  onExecutionResult,
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const handleEditorChange = useCallback((value: string | undefined) => {
    onChange(value || '');
  }, [onChange]);

  const handleSave = useCallback(async () => {
    if (!filename) return;
    
    setIsSaving(true);
    try {
      await onSave(filename, content);
    } finally {
      setIsSaving(false);
    }
  }, [filename, content, onSave]);

  const handleRun = useCallback(async () => {
    if (!filename || !content.trim()) return;
    
    setIsRunning(true);
    try {
      const result = await codeExecutionService.executeCode(filename, content);
      if (onExecutionResult) {
        onExecutionResult(result);
      }
    } catch (error) {
      console.error('Error running code:', error);
      if (onExecutionResult) {
        onExecutionResult({
          success: false,
          output: '',
          error: 'Failed to execute code',
        });
      }
    } finally {
      setIsRunning(false);
    }
  }, [filename, content, onExecutionResult]);

  const getLanguageFromFilename = (filename: string): string => {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js':
      case 'jsx':
        return 'javascript';
      case 'ts':
      case 'tsx':
        return 'typescript';
      case 'html':
        return 'html';
      case 'css':
        return 'css';
      case 'json':
        return 'json';
      case 'py':
        return 'python';
      case 'java':
        return 'java';
      case 'cpp':
      case 'cc':
      case 'cxx':
        return 'cpp';
      case 'c':
        return 'c';
      case 'php':
        return 'php';
      case 'rb':
        return 'ruby';
      case 'go':
        return 'go';
      case 'rs':
        return 'rust';
      case 'sql':
        return 'sql';
      case 'md':
        return 'markdown';
      case 'xml':
        return 'xml';
      case 'yaml':
      case 'yml':
        return 'yaml';
      default:
        return 'plaintext';
    }
  };

  if (!filename) {
    return (
      <div className="code-editor-container">
        <div className="no-file-selected">
          <h3>No file selected</h3>
          <p>Select a file from the file explorer to start editing</p>
        </div>
      </div>
    );
  }

  return (
    <div className="code-editor-container">
      <div className="editor-header">
        <div className="file-info">
          <span className="filename">{filename}</span>
          <span className="language-badge">
            {getLanguageFromFilename(filename)}
          </span>
        </div>
        <div className="editor-actions">
          <button
            className="run-button"
            onClick={handleRun}
            disabled={isRunning || !filename}
            title="Run code"
          >
            {isRunning ? 'Running...' : '▶️ Run'}
          </button>
          <button
            className="save-button"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
      <div className="editor-wrapper">
        <Editor
          height="100%"
          language={getLanguageFromFilename(filename)}
          value={content}
          onChange={handleEditorChange}
          theme="vs-dark"
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            roundedSelection: false,
            readOnly: false,
            cursorStyle: 'line',
            selectOnLineNumbers: true,
            renderWhitespace: 'selection',
            useTabStops: false,
            tabSize: 2,
            insertSpaces: true,
            detectIndentation: true,
            trimAutoWhitespace: true,
            largeFileOptimizations: true,
            suggest: {
              showKeywords: true,
              showSnippets: true,
              showClasses: true,
              showFunctions: true,
              showVariables: true,
              showModules: true,
              showProperties: true,
              showEvents: true,
              showOperators: true,
              showUnits: true,
              showValues: true,
              showConstants: true,
              showEnums: true,
              showEnumMembers: true,
              showColors: true,
              showFiles: true,
              showReferences: true,
              showFolders: true,
              showTypeParameters: true,
              showWords: true,
            },
          }}
        />
      </div>
    </div>
  );
};

export default CodeEditor;
