import React, { useState } from 'react';

interface File {
  name: string;
  size: number;
  modified: Date;
  isDirectory: boolean;
}

interface FileExplorerProps {
  files: File[];
  selectedFile: string | null;
  onFileSelect: (filename: string) => void;
  onCreateFile: (filename: string, content?: string) => Promise<boolean>;
  onDeleteFile: (filename: string) => void;
  onRefresh: () => void;
  loading: boolean;
}

const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  selectedFile,
  onFileSelect,
  onCreateFile,
  onDeleteFile,
  onRefresh,
  loading,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateFile = async () => {
    if (!newFileName.trim()) return;
    
    setIsCreating(true);
    try {
      const success = await onCreateFile(newFileName.trim());
      if (success) {
        setShowCreateModal(false);
        setNewFileName('');
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteFile = (filename: string) => {
    if (window.confirm(`Are you sure you want to delete "${filename}"?`)) {
      onDeleteFile(filename);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleDateString() + ' ' + new Date(date).toLocaleTimeString();
  };

  const getFileIcon = (filename: string): string => {
    const extension = filename.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js':
      case 'jsx':
        return '📄';
      case 'ts':
      case 'tsx':
        return '📄';
      case 'html':
        return '🌐';
      case 'css':
        return '🎨';
      case 'json':
        return '📋';
      case 'py':
        return '🐍';
      case 'java':
        return '☕';
      case 'cpp':
      case 'cc':
      case 'cxx':
      case 'c':
        return '⚙️';
      case 'php':
        return '🐘';
      case 'rb':
        return '💎';
      case 'go':
        return '🐹';
      case 'rs':
        return '🦀';
      case 'sql':
        return '🗄️';
      case 'md':
        return '📝';
      case 'xml':
        return '📄';
      case 'yaml':
      case 'yml':
        return '📄';
      default:
        return '📄';
    }
  };

  return (
    <div className="file-explorer">
      <div className="file-explorer-header">
        <h3>Files</h3>
        <div className="file-explorer-actions">
          <button
            className="refresh-button"
            onClick={onRefresh}
            disabled={loading}
            title="Refresh files"
          >
            🔄
          </button>
          <button
            className="create-button"
            onClick={() => setShowCreateModal(true)}
            title="Create new file"
          >
            ➕
          </button>
        </div>
      </div>
      
      <div className="file-list">
        {loading ? (
          <div className="loading">Loading files...</div>
        ) : files.length === 0 ? (
          <div className="no-files">No files found</div>
        ) : (
          files.map((file) => (
            <div
              key={file.name}
              className={`file-item ${selectedFile === file.name ? 'selected' : ''}`}
              onClick={() => onFileSelect(file.name)}
            >
              <div className="file-info">
                <span className="file-icon">{getFileIcon(file.name)}</span>
                <span className="file-name">{file.name}</span>
              </div>
              <div className="file-details">
                <span className="file-size">{formatFileSize(file.size)}</span>
                <span className="file-date">{formatDate(file.modified)}</span>
                <button
                  className="delete-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteFile(file.name);
                  }}
                  title="Delete file"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Create New File</h3>
            <input
              type="text"
              placeholder="Enter filename (e.g., index.js)"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreateFile()}
              autoFocus
            />
            <div className="modal-actions">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setNewFileName('');
                }}
                disabled={isCreating}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateFile}
                disabled={!newFileName.trim() || isCreating}
                className="primary"
              >
                {isCreating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileExplorer;
