export interface ExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  executionTime?: number;
}

export class CodeExecutionService {
  private static instance: CodeExecutionService;
  private baseUrl: string;

  private constructor() {
    this.baseUrl = 'http://localhost:5000';
  }

  public static getInstance(): CodeExecutionService {
    if (!CodeExecutionService.instance) {
      CodeExecutionService.instance = new CodeExecutionService();
    }
    return CodeExecutionService.instance;
  }

  public async executeCode(filename: string, content: string): Promise<ExecutionResult> {
    try {
      const startTime = Date.now();
      
      const response = await fetch(`${this.baseUrl}/api/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename,
          content,
        }),
      });

      const result = await response.json();
      const executionTime = Date.now() - startTime;

      if (!response.ok) {
        return {
          success: false,
          output: '',
          error: result.error || 'Execution failed',
          executionTime,
        };
      }

      return {
        success: true,
        output: result.output || '',
        error: result.error,
        executionTime,
      };
    } catch (error) {
      return {
        success: false,
        output: '',
        error: `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  public async checkLanguageSupport(language: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/languages`);
      const languages = await response.json();
      return languages.includes(language);
    } catch (error) {
      console.error('Error checking language support:', error);
      return false;
    }
  }

  public getSupportedLanguages(): string[] {
    return [
      'javascript',
      'typescript',
      'python',
      'java',
      'cpp',
      'c',
      'php',
      'ruby',
      'go',
      'rust',
      'sql',
      'html',
      'css',
      'json',
      'xml',
      'yaml',
      'markdown',
    ];
  }

  public getExecutionCommand(filename: string): string {
    const extension = filename.split('.').pop()?.toLowerCase();
    
    switch (extension) {
      case 'js':
        return 'node';
      case 'ts':
        return 'ts-node';
      case 'py':
        return 'python';
      case 'java':
        return 'java';
      case 'cpp':
      case 'cc':
      case 'cxx':
        return 'g++';
      case 'c':
        return 'gcc';
      case 'php':
        return 'php';
      case 'rb':
        return 'ruby';
      case 'go':
        return 'go run';
      case 'rs':
        return 'rustc';
      case 'sql':
        return 'sqlite3';
      case 'html':
        return 'browser';
      default:
        return 'echo';
    }
  }
}

export default CodeExecutionService.getInstance();
