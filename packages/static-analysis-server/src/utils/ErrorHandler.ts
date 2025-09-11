// Copyright 2025 Chris Bunting 
// Brief: Error handling and reporting system for Static Analysis MCP Server
// Scope: Provides comprehensive error handling with meaningful messages and recovery strategies

import { MCPError, SeverityLevel } from '@mcp-code-analysis/shared-types';

export enum ErrorCode {
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',
  INVALID_CONFIG = 'INVALID_CONFIG',
  ANALYSIS_FAILED = 'ANALYSIS_FAILED',
  UNSUPPORTED_LANGUAGE = 'UNSUPPORTED_LANGUAGE',
  PARSE_ERROR = 'PARSE_ERROR',
  EXECUTION_ERROR = 'EXECUTION_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  PERMISSION_ERROR = 'PERMISSION_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}

export class AnalysisError extends Error {
  public readonly code: ErrorCode;
  public readonly severity: SeverityLevel;
  public readonly filePath?: string;
  public readonly language?: string;
  public readonly recoverable: boolean;
  public readonly suggestions: string[];

  constructor(
    code: ErrorCode,
    message: string,
    severity: SeverityLevel = SeverityLevel.ERROR,
    options: {
      filePath?: string;
      language?: string;
      recoverable?: boolean;
      suggestions?: string[];
      cause?: Error;
    } = {}
  ) {
    super(message);
    this.name = 'AnalysisError';
    this.code = code;
    this.severity = severity;
    this.filePath = options.filePath;
    this.language = options.language;
    this.recoverable = options.recoverable ?? false;
    this.suggestions = options.suggestions ?? [];

    if (options.cause) {
      this.cause = options.cause;
    }

    // Maintain proper stack trace
    Error.captureStackTrace(this, AnalysisError);
  }

  toJSON(): any {
    return {
      name: this.name,
      code: this.code,
      message: this.message,
      severity: this.severity,
      filePath: this.filePath,
      language: this.language,
      recoverable: this.recoverable,
      suggestions: this.suggestions,
      stack: this.stack,
      cause: this.cause ? (this.cause as Error).message : undefined
    };
  }
}

export class ErrorHandler {
  private static readonly ERROR_MESSAGES: Record<ErrorCode, string> = {
    [ErrorCode.FILE_NOT_FOUND]: 'File not found',
    [ErrorCode.INVALID_CONFIG]: 'Invalid configuration',
    [ErrorCode.ANALYSIS_FAILED]: 'Analysis failed',
    [ErrorCode.UNSUPPORTED_LANGUAGE]: 'Unsupported language',
    [ErrorCode.PARSE_ERROR]: 'Parse error',
    [ErrorCode.EXECUTION_ERROR]: 'Execution error',
    [ErrorCode.TIMEOUT_ERROR]: 'Timeout error',
    [ErrorCode.PERMISSION_ERROR]: 'Permission error',
    [ErrorCode.VALIDATION_ERROR]: 'Validation error',
    [ErrorCode.INTERNAL_ERROR]: 'Internal error'
  };

  private static readonly ERROR_SUGGESTIONS: Record<ErrorCode, string[]> = {
    [ErrorCode.FILE_NOT_FOUND]: [
      'Check if the file path is correct',
      'Verify the file exists',
      'Check file permissions',
      'Ensure the file is not excluded by ignore patterns'
    ],
    [ErrorCode.INVALID_CONFIG]: [
      'Validate the configuration file syntax',
      'Check for required configuration options',
      'Verify configuration file format',
      'Consult the tool documentation for configuration requirements'
    ],
    [ErrorCode.ANALYSIS_FAILED]: [
      'Check the file syntax',
      'Verify the file is not corrupted',
      'Try running the analysis with different options',
      'Check if the required tools are installed'
    ],
    [ErrorCode.UNSUPPORTED_LANGUAGE]: [
      'Check the list of supported languages',
      'Verify the language detection',
      'Consider using a different analysis tool',
      'Check file extensions and content'
    ],
    [ErrorCode.PARSE_ERROR]: [
      'Check the file syntax',
      'Verify the file encoding',
      'Check for special characters',
      'Ensure the file is complete'
    ],
    [ErrorCode.EXECUTION_ERROR]: [
      'Check if the analysis tool is installed',
      'Verify tool permissions',
      'Check system resources',
      'Try running the tool manually'
    ],
    [ErrorCode.TIMEOUT_ERROR]: [
      'Increase the timeout value',
      'Check system performance',
      'Reduce the analysis scope',
      'Check for resource constraints'
    ],
    [ErrorCode.PERMISSION_ERROR]: [
      'Check file permissions',
      'Verify user access rights',
      'Check directory permissions',
      'Run with appropriate privileges'
    ],
    [ErrorCode.VALIDATION_ERROR]: [
      'Check input parameters',
      'Verify data types',
      'Check parameter ranges',
      'Consult the API documentation'
    ],
    [ErrorCode.INTERNAL_ERROR]: [
      'Check system logs',
      'Verify system resources',
      'Restart the analysis service',
      'Contact support if the issue persists'
    ]
  };

  static createError(
    code: ErrorCode,
    message?: string,
    options: {
      filePath?: string;
      language?: string;
      recoverable?: boolean;
      suggestions?: string[];
      cause?: Error;
    } = {}
  ): AnalysisError {
    const defaultMessage = this.ERROR_MESSAGES[code];
    const finalMessage = message || defaultMessage;
    const defaultSuggestions = this.ERROR_SUGGESTIONS[code];
    const suggestions = options.suggestions || defaultSuggestions;

    return new AnalysisError(code, finalMessage, SeverityLevel.ERROR, {
      ...options,
      suggestions
    });
  }

  static createFileNotFoundError(filePath: string, cause?: Error): AnalysisError {
    return this.createError(ErrorCode.FILE_NOT_FOUND, undefined, {
      filePath,
      cause,
      recoverable: false,
      suggestions: [
        `Verify the file exists at: ${filePath}`,
        'Check file path spelling',
        'Ensure file is not excluded by .gitignore or similar patterns'
      ]
    });
  }

  static createInvalidConfigError(configPath: string, cause?: Error): AnalysisError {
    return this.createError(ErrorCode.INVALID_CONFIG, undefined, {
      filePath: configPath,
      cause,
      recoverable: true,
      suggestions: [
        `Validate the configuration file at: ${configPath}`,
        'Check JSON/YAML syntax',
        'Verify required fields are present',
        'Consult tool documentation'
      ]
    });
  }

  static createAnalysisFailedError(filePath: string, language?: string, cause?: Error): AnalysisError {
    return this.createError(ErrorCode.ANALYSIS_FAILED, undefined, {
      filePath,
      language,
      cause,
      recoverable: true,
      suggestions: [
        'Check file syntax and encoding',
        'Verify the file is not corrupted',
        'Try running the analysis with different options',
        'Check if required analysis tools are installed'
      ]
    });
  }

  static createUnsupportedLanguageError(language: string, filePath?: string): AnalysisError {
    return this.createError(ErrorCode.UNSUPPORTED_LANGUAGE, undefined, {
      filePath,
      language,
      recoverable: false,
      suggestions: [
        `Language '${language}' is not supported`,
        'Check the list of supported languages',
        'Verify file extension and content',
        'Consider using a different analysis tool'
      ]
    });
  }

  static createParseError(filePath: string, cause?: Error): AnalysisError {
    return this.createError(ErrorCode.PARSE_ERROR, undefined, {
      filePath,
      cause,
      recoverable: true,
      suggestions: [
        'Check file syntax',
        'Verify file encoding',
        'Look for syntax errors in the file',
        'Ensure the file is complete and not truncated'
      ]
    });
  }

  static createExecutionError(tool: string, command: string, cause?: Error): AnalysisError {
    return this.createError(ErrorCode.EXECUTION_ERROR, undefined, {
      recoverable: true,
      cause,
      suggestions: [
        `Check if '${tool}' is installed and accessible`,
        `Verify the command: ${command}`,
        'Check system permissions',
        'Try running the tool manually to see detailed error messages'
      ]
    });
  }

  static createTimeoutError(operation: string, timeoutMs: number): AnalysisError {
    return this.createError(ErrorCode.TIMEOUT_ERROR, undefined, {
      recoverable: true,
      suggestions: [
        `Operation '${operation}' timed out after ${timeoutMs}ms`,
        'Increase the timeout value',
        'Check system performance and resources',
        'Reduce the analysis scope'
      ]
    });
  }

  static createPermissionError(resource: string, operation: string): AnalysisError {
    return this.createError(ErrorCode.PERMISSION_ERROR, undefined, {
      recoverable: true,
      suggestions: [
        `Permission denied for ${operation} on ${resource}`,
        'Check file/directory permissions',
        'Verify user access rights',
        'Run with appropriate privileges if needed'
      ]
    });
  }

  static createValidationError(message: string, field?: string): AnalysisError {
    return this.createError(ErrorCode.VALIDATION_ERROR, message, {
      recoverable: true,
      suggestions: [
        'Check input parameters',
        'Verify data types and formats',
        'Check parameter ranges and constraints',
        'Consult the API documentation'
      ]
    });
  }

  static createInternalError(message: string, cause?: Error): AnalysisError {
    return this.createError(ErrorCode.INTERNAL_ERROR, message, {
      recoverable: false,
      cause,
      suggestions: [
        'An unexpected internal error occurred',
        'Check system logs for more details',
        'Restart the analysis service',
        'Contact support if the issue persists'
      ]
    });
  }

  static toMCPError(error: Error): MCPError {
    if (error instanceof AnalysisError) {
      return {
        code: this.getErrorCodeNumber(error.code),
        message: error.message,
        data: {
          code: error.code,
          severity: error.severity,
          filePath: error.filePath,
          language: error.language,
          recoverable: error.recoverable,
          suggestions: error.suggestions
        }
      };
    }

    return {
      code: -32603, // Internal error
      message: error.message || 'Unknown error',
      data: {
        originalError: error.name,
        stack: error.stack
      }
    };
  }

  private static getErrorCodeNumber(code: ErrorCode): number {
    const errorCodeMap: Record<ErrorCode, number> = {
      [ErrorCode.FILE_NOT_FOUND]: -32001,
      [ErrorCode.INVALID_CONFIG]: -32002,
      [ErrorCode.ANALYSIS_FAILED]: -32003,
      [ErrorCode.UNSUPPORTED_LANGUAGE]: -32004,
      [ErrorCode.PARSE_ERROR]: -32005,
      [ErrorCode.EXECUTION_ERROR]: -32006,
      [ErrorCode.TIMEOUT_ERROR]: -32007,
      [ErrorCode.PERMISSION_ERROR]: -32008,
      [ErrorCode.VALIDATION_ERROR]: -32009,
      [ErrorCode.INTERNAL_ERROR]: -32603
    };

    return errorCodeMap[code] || -32603;
  }

  static isRecoverable(error: Error): boolean {
    return error instanceof AnalysisError && error.recoverable;
  }

  static getSeverity(error: Error): SeverityLevel {
    if (error instanceof AnalysisError) {
      return error.severity;
    }
    return SeverityLevel.ERROR;
  }

  static getSuggestions(error: Error): string[] {
    if (error instanceof AnalysisError) {
      return error.suggestions;
    }
    return ['An unexpected error occurred', 'Check system logs for more details'];
  }

  static formatError(error: Error): string {
    if (error instanceof AnalysisError) {
      let formatted = `[${error.code}] ${error.message}`;
      
      if (error.filePath) {
        formatted += ` (File: ${error.filePath})`;
      }
      
      if (error.language) {
        formatted += ` (Language: ${error.language})`;
      }

      if (error.suggestions.length > 0) {
        formatted += '\nSuggestions:\n';
        error.suggestions.forEach((suggestion, index) => {
          formatted += `  ${index + 1}. ${suggestion}\n`;
        });
      }

      return formatted;
    }

    return error.message || 'Unknown error';
  }

  static logError(logger: any, error: Error, context?: string): void {
    const formattedError = this.formatError(error);
    const severity = this.getSeverity(error);

    const logMessage = context ? `[${context}] ${formattedError}` : formattedError;

    switch (severity) {
      case SeverityLevel.ERROR:
        logger.error(logMessage);
        break;
      case SeverityLevel.WARNING:
        logger.warn(logMessage);
        break;
      case SeverityLevel.INFO:
        logger.info(logMessage);
        break;
      case SeverityLevel.HINT:
        logger.debug(logMessage);
        break;
    }

    // Log stack trace for debugging
    if (error.stack && severity === SeverityLevel.ERROR) {
      logger.debug(error.stack);
    }
  }
}

export class ErrorReporter {
  private errors: AnalysisError[] = [];
  private warnings: AnalysisError[] = [];

  reportError(error: AnalysisError): void {
    this.errors.push(error);
  }

  reportWarning(warning: AnalysisError): void {
    this.warnings.push(warning);
  }

  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  hasWarnings(): boolean {
    return this.warnings.length > 0;
  }

  getErrors(): AnalysisError[] {
    return [...this.errors];
  }

  getWarnings(): AnalysisError[] {
    return [...this.warnings];
  }

  getAllIssues(): AnalysisError[] {
    return [...this.errors, ...this.warnings];
  }

  clear(): void {
    this.errors = [];
    this.warnings = [];
  }

  generateReport(): any {
    return {
      summary: {
        totalErrors: this.errors.length,
        totalWarnings: this.warnings.length,
        totalIssues: this.errors.length + this.warnings.length
      },
      errors: this.errors.map(error => error.toJSON()),
      warnings: this.warnings.map(warning => warning.toJSON()),
      timestamp: new Date().toISOString()
    };
  }

  getMostSevereError(): AnalysisError | null {
    if (this.errors.length === 0) {
      return null;
    }

    return this.errors.reduce((mostSevere, current) => {
      const severityOrder = {
        [SeverityLevel.ERROR]: 4,
        [SeverityLevel.WARNING]: 3,
        [SeverityLevel.INFO]: 2,
        [SeverityLevel.HINT]: 1
      };

      const currentSeverity = severityOrder[current.severity];
      const mostSevereSeverity = severityOrder[mostSevere.severity];

      return currentSeverity > mostSevereSeverity ? current : mostSevere;
    });
  }
}
