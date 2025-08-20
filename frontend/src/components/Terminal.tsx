import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import '@xterm/xterm/css/xterm.css';

interface TerminalProps {
  isVisible: boolean;
  onToggle: () => void;
  executionResult?: {
    success: boolean;
    output: string;
    error?: string;
    executionTime?: number;
  };
}

const Terminal: React.FC<TerminalProps> = ({ isVisible, onToggle, executionResult }) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!terminalRef.current || isInitialized) return;

    // Initialize xterm.js
    const term = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Consolas, "Courier New", monospace',
      theme: {
        background: '#1e1e1e',
        foreground: '#ffffff',
        cursor: '#ffffff',
        selection: '#264f78',
        black: '#000000',
        red: '#cd3131',
        green: '#0dbc79',
        yellow: '#e5e510',
        blue: '#2472c8',
        magenta: '#bc3fbc',
        cyan: '#11a8cd',
        white: '#e5e5e5',
        brightBlack: '#666666',
        brightRed: '#f14c4c',
        brightGreen: '#23d18b',
        brightYellow: '#f5f543',
        brightBlue: '#3b8eea',
        brightMagenta: '#d670d6',
        brightCyan: '#29b8db',
        brightWhite: '#ffffff',
      },
      rows: 15,
      cols: 80,
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    term.loadAddon(fitAddon);
    term.loadAddon(webLinksAddon);

    term.open(terminalRef.current);
    fitAddon.fit();

    // Store references
    xtermRef.current = term;
    fitAddonRef.current = fitAddon;
    setIsInitialized(true);

    // Welcome message
    term.writeln('\x1b[1;32m=== Online Code Editor Terminal ===\x1b[0m');
    term.writeln('\x1b[1;36mType "help" for available commands\x1b[0m');
    term.writeln('');

    // Handle input
    term.onData((data) => {
      // For now, just echo the input
      // In a real implementation, this would send to the backend
      term.write(data);
    });

    // Handle window resize
    const handleResize = () => {
      if (fitAddon) {
        fitAddon.fit();
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      term.dispose();
    };
  }, [isInitialized]);

  useEffect(() => {
    if (fitAddonRef.current && isVisible) {
      // Small delay to ensure the terminal is visible
      setTimeout(() => {
        fitAddonRef.current?.fit();
      }, 100);
    }
  }, [isVisible]);

  // Display execution results
  useEffect(() => {
    if (executionResult && xtermRef.current) {
      const term = xtermRef.current;
      
      // Clear previous output
      term.clear();
      
      // Display execution header
      term.writeln('\x1b[1;36m=== Code Execution Result ===\x1b[0m');
      term.writeln('');
      
      if (executionResult.success) {
        term.writeln('\x1b[1;32m✓ Execution successful\x1b[0m');
        if (executionResult.executionTime) {
          term.writeln(`\x1b[1;33m⏱️  Execution time: ${executionResult.executionTime}ms\x1b[0m`);
        }
        term.writeln('');
        
        if (executionResult.output) {
          term.writeln('\x1b[1;37mOutput:\x1b[0m');
          term.writeln(executionResult.output);
        }
      } else {
        term.writeln('\x1b[1;31m✗ Execution failed\x1b[0m');
        term.writeln('');
        
        if (executionResult.error) {
          term.writeln('\x1b[1;31mError:\x1b[0m');
          term.writeln(executionResult.error);
        }
      }
      
      term.writeln('');
      term.writeln('\x1b[1;36m=== End of Execution ===\x1b[0m');
      term.writeln('');
    }
  }, [executionResult]);

  const writeToTerminal = (text: string) => {
    if (xtermRef.current) {
      xtermRef.current.writeln(text);
    }
  };

  const clearTerminal = () => {
    if (xtermRef.current) {
      xtermRef.current.clear();
      xtermRef.current.writeln('\x1b[1;32m=== Terminal Cleared ===\x1b[0m');
      xtermRef.current.writeln('');
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="terminal-container">
      <div className="terminal-header">
        <div className="terminal-title">
          <span>Terminal</span>
          <span className="terminal-status">Ready</span>
        </div>
        <div className="terminal-actions">
          <button
            className="terminal-button"
            onClick={clearTerminal}
            title="Clear terminal"
          >
            🗑️
          </button>
          <button
            className="terminal-button"
            onClick={onToggle}
            title="Hide terminal"
          >
            ✕
          </button>
        </div>
      </div>
      <div className="terminal-content">
        <div ref={terminalRef} className="xterm-container" />
      </div>
    </div>
  );
};

export default Terminal;
