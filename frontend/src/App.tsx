import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CodeEditor from './components/CodeEditor';
import FileExplorer from './components/FileExplorer';
import Terminal from './components/Terminal';
import type { ExecutionResult } from './services/codeExecution';
import './App.css';

interface File {
  name: string;
  size: number;
  modified: Date;
  isDirectory: boolean;
}

function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [terminalVisible, setTerminalVisible] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/files');
      const data = await response.json();
      setFiles(data);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFileContent = async (filename: string) => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/files/${filename}`);
      const data = await response.json();
      setFileContent(data.content);
      setSelectedFile(filename);
    } catch (error) {
      console.error('Error fetching file content:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveFile = async (filename: string, content: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/files/${filename}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });
      
      if (response.ok) {
        console.log('File saved successfully');
      } else {
        console.error('Failed to save file');
      }
    } catch (error) {
      console.error('Error saving file:', error);
    }
  };

  const createFile = async (filename: string, content: string = '') => {
    try {
      const response = await fetch('http://localhost:5000/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filename, content }),
      });
      
      if (response.ok) {
        await fetchFiles();
        return true;
      } else {
        console.error('Failed to create file');
        return false;
      }
    } catch (error) {
      console.error('Error creating file:', error);
      return false;
    }
  };

  const deleteFile = async (filename: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/files/${filename}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        await fetchFiles();
        if (selectedFile === filename) {
          setSelectedFile(null);
          setFileContent('');
        }
      } else {
        console.error('Failed to delete file');
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  };

  const handleExecutionResult = (result: ExecutionResult) => {
    setTerminalVisible(true);
    setExecutionResult(result);
    console.log('Execution result:', result);
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <h1>Online Code Editor</h1>
        </header>
        <div className="app-content">
          <FileExplorer
            files={files}
            selectedFile={selectedFile}
            onFileSelect={fetchFileContent}
            onCreateFile={createFile}
            onDeleteFile={deleteFile}
            onRefresh={fetchFiles}
            loading={loading}
          />
          <div className="editor-section">
            <CodeEditor
              filename={selectedFile}
              content={fileContent}
              onSave={saveFile}
              onChange={setFileContent}
              onExecutionResult={handleExecutionResult}
            />
            <Terminal
              isVisible={terminalVisible}
              onToggle={() => setTerminalVisible(!terminalVisible)}
              executionResult={executionResult || undefined}
            />
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;
