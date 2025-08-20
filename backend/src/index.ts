import express from 'express';
import cors from 'cors';
import { promises as fs } from 'fs';
import path from 'path';
import { spawn, exec } from 'child_process';
import { createServer } from 'http';
import { Server } from 'socket.io';

const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = createServer(app);

// Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Create files directory if it doesn't exist
const filesDir = path.join(__dirname, '../files');
fs.mkdir(filesDir, { recursive: true }).catch(console.error);

// Routes
app.get('/api/files', async (req, res) => {
  try {
    const files = await fs.readdir(filesDir);
    const fileList = await Promise.all(
      files.map(async (filename) => {
        const filePath = path.join(filesDir, filename);
        const stats = await fs.stat(filePath);
        return {
          name: filename,
          size: stats.size,
          modified: stats.mtime,
          isDirectory: stats.isDirectory()
        };
      })
    );
    res.json(fileList);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read files' });
  }
});

app.get('/api/files/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(filesDir, filename);
    const content = await fs.readFile(filePath, 'utf-8');
    res.json({ content });
  } catch (error) {
    res.status(404).json({ error: 'File not found' });
  }
});

app.post('/api/files', async (req, res) => {
  try {
    const { filename, content } = req.body;
    if (!filename || content === undefined) {
      return res.status(400).json({ error: 'Filename and content are required' });
    }
    
    const filePath = path.join(filesDir, filename);
    await fs.writeFile(filePath, content, 'utf-8');
    res.json({ message: 'File created successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create file' });
  }
});

app.put('/api/files/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    const { content } = req.body;
    
    if (content === undefined) {
      return res.status(400).json({ error: 'Content is required' });
    }
    
    const filePath = path.join(filesDir, filename);
    await fs.writeFile(filePath, content, 'utf-8');
    res.json({ message: 'File updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update file' });
  }
});

app.delete('/api/files/:filename', async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(filesDir, filename);
    await fs.unlink(filePath);
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

// Code execution endpoint
app.post('/api/execute', async (req, res) => {
  try {
    const { filename, content } = req.body;
    
    if (!filename || content === undefined) {
      return res.status(400).json({ error: 'Filename and content are required' });
    }

    // Write the content to a temporary file
    const tempFilePath = path.join(filesDir, filename);
    await fs.writeFile(tempFilePath, content, 'utf-8');

    // Execute the code based on file extension
    const result = await executeCode(filename, tempFilePath);
    
    res.json(result);
  } catch (error) {
    console.error('Execution error:', error);
    res.status(500).json({ 
      success: false, 
      output: '', 
      error: 'Failed to execute code' 
    });
  }
});

// Get supported languages
app.get('/api/languages', (req, res) => {
  const supportedLanguages = [
    'javascript', 'typescript', 'python', 'java', 'cpp', 'c',
    'php', 'ruby', 'go', 'rust', 'sql', 'html', 'css', 'json'
  ];
  res.json(supportedLanguages);
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Function to execute code
async function executeCode(filename: string, filePath: string): Promise<any> {
  return new Promise((resolve) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    let command: string;
    let args: string[] = [];

    switch (extension) {
      case 'js':
        command = 'node';
        args = [filePath];
        break;
      case 'py':
        command = 'python';
        args = [filePath];
        break;
      case 'java':
        // For Java, we need to compile first
        const className = filename.replace('.java', '');
        const classPath = path.dirname(filePath);
        command = 'java';
        args = ['-cp', classPath, className];
        break;
      case 'cpp':
      case 'cc':
      case 'cxx':
        // For C++, compile first then run
        const outputPath = filePath.replace(/\.[^/.]+$/, '');
        command = 'g++';
        args = [filePath, '-o', outputPath];
        break;
      case 'c':
        const cOutputPath = filePath.replace(/\.[^/.]+$/, '');
        command = 'gcc';
        args = [filePath, '-o', cOutputPath];
        break;
      case 'php':
        command = 'php';
        args = [filePath];
        break;
      case 'rb':
        command = 'ruby';
        args = [filePath];
        break;
      default:
        resolve({
          success: false,
          output: '',
          error: `Unsupported file type: ${extension}`
        });
        return;
    }

    const process = spawn(command, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true
    });

    let output = '';
    let error = '';

    process.stdout.on('data', (data) => {
      output += data.toString();
    });

    process.stderr.on('data', (data) => {
      error += data.toString();
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve({
          success: true,
          output: output.trim(),
          error: error.trim() || undefined
        });
      } else {
        resolve({
          success: false,
          output: output.trim(),
          error: error.trim() || `Process exited with code ${code}`
        });
      }
    });

    process.on('error', (err) => {
      resolve({
        success: false,
        output: '',
        error: `Failed to execute: ${err.message}`
      });
    });

    // Set a timeout for execution
    setTimeout(() => {
      process.kill();
      resolve({
        success: false,
        output: '',
        error: 'Execution timeout (10 seconds)'
      });
    }, 10000);
  });
}

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
