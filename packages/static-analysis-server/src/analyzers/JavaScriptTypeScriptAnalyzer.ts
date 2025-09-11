// Copyright 2025 Chris Bunting 
// Brief: JavaScript and TypeScript analyzer for Static Analysis MCP Server
// Scope: Provides ESLint, TypeScript compiler API, and JSHint integration

import { execSync, exec } from 'child_process';
import { readFileSync, existsSync, writeFileSync } from 'fs';
import { join, dirname, extname } from 'path';
import { ESLint } from 'eslint';
import * as ts from 'typescript';
import { 
  AnalysisResult, 
  AnalysisIssue, 
  AnalysisMetrics, 
  AnalysisOptions, 
  SeverityLevel, 
  IssueCategory, 
  Language, 
  FixSuggestion,
  AnalyzerInterface 
} from '@mcp-code-analysis/shared-types';
import { Logger } from '../utils/Logger.js';
import { ConfigParser } from '../services/ConfigParser.js';
import { ErrorHandler, AnalysisError, ErrorCode } from '../utils/ErrorHandler.js';

export interface ESLintRule {
  ruleId: string;
  description: string;
  category: IssueCategory;
  severity: SeverityLevel;
  fixable: boolean;
  recommended: boolean;
}

export class JavaScriptTypeScriptAnalyzer implements AnalyzerInterface {
  name = 'JavaScriptTypeScriptAnalyzer';
  language = Language.JAVASCRIPT;
  version = '1.0.0';
  
  private logger: Logger;
  private configParser: ConfigParser;
  private eslint: ESLint | null = null;
  private tsConfig: any = null;
  private supportedRules: Map<string, ESLintRule> = new Map();

  constructor(logger: Logger, configParser: ConfigParser) {
    this.logger = logger;
    this.configParser = configParser;
    this.initializeRules();
  }

  private initializeRules(): void {
    // Initialize common ESLint rules with metadata
    const rules: ESLintRule[] = [
      {
        ruleId: 'no-unused-vars',
        description: 'Disallow unused variables',
        category: IssueCategory.MAINTAINABILITY,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      },
      {
        ruleId: 'no-undef',
        description: 'Disallow the use of undeclared variables',
        category: IssueCategory.SYNTAX,
        severity: SeverityLevel.ERROR,
        fixable: false,
        recommended: true
      },
      {
        ruleId: 'semi',
        description: 'Require or disallow semicolons',
        category: IssueCategory.STYLE,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      },
      {
        ruleId: 'quotes',
        description: 'Enforce the consistent use of either backticks, double, or single quotes',
        category: IssueCategory.STYLE,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      },
      {
        ruleId: 'no-console',
        description: 'Disallow the use of console',
        category: IssueCategory.MAINTAINABILITY,
        severity: SeverityLevel.WARNING,
        fixable: false,
        recommended: false
      },
      {
        ruleId: 'eqeqeq',
        description: 'Require the use of === and !==',
        category: IssueCategory.SECURITY,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      },
      {
        ruleId: 'no-var',
        description: 'Require let or const instead of var',
        category: IssueCategory.STYLE,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      },
      {
        ruleId: 'prefer-const',
        description: 'Require const declarations for variables that are never reassigned',
        category: IssueCategory.STYLE,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      },
      {
        ruleId: 'no-trailing-spaces',
        description: 'Disallow trailing whitespace at the end of lines',
        category: IssueCategory.STYLE,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      },
      {
        ruleId: 'eol-last',
        description: 'Require or disallow newline at the end of files',
        category: IssueCategory.STYLE,
        severity: SeverityLevel.WARNING,
        fixable: true,
        recommended: true
      }
    ];

    rules.forEach(rule => {
      this.supportedRules.set(rule.ruleId, rule);
    });
  }

  async initializeESLint(configPath?: string): Promise<void> {
    try {
      const eslintOptions: any = {
        useEslintrc: true,
        cache: true,
        cacheLocation: './.eslintcache'
      };

      if (configPath) {
        eslintOptions.overrideConfigFile = configPath;
      }

      this.eslint = new ESLint(eslintOptions);
      this.logger.info('ESLint initialized successfully');
    } catch (error) {
      throw ErrorHandler.createExecutionError('ESLint', 'initialization', error as Error);
    }
  }

  async initializeTypeScript(projectPath: string): Promise<void> {
    try {
      const tsConfigPath = join(projectPath, 'tsconfig.json');
      
      if (existsSync(tsConfigPath)) {
        const tsConfigContent = readFileSync(tsConfigPath, 'utf-8');
        this.tsConfig = JSON.parse(tsConfigContent);
        this.logger.info('TypeScript configuration loaded successfully');
      } else {
        this.tsConfig = {
          compilerOptions: {
            target: 'es2018',
            module: 'commonjs',
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true,
            forceConsistentCasingInFileNames: true
          }
        };
        this.logger.info('Using default TypeScript configuration');
      }
    } catch (error) {
      throw ErrorHandler.createParseError('ESLint configuration', error as Error);
    }
  }

  async analyzeFile(filePath: string, options: AnalysisOptions = {}): Promise<AnalysisResult> {
    try {
      if (!existsSync(filePath)) {
        throw ErrorHandler.createFileNotFoundError(filePath);
      }

      const language = this.detectLanguage(filePath);
      const content = readFileSync(filePath, 'utf-8');
      
      const issues: AnalysisIssue[] = [];
      const metrics = this.calculateMetrics(content);

      // Run ESLint analysis
      if (language === Language.JAVASCRIPT || language === Language.TYPESCRIPT) {
        const eslintIssues = await this.runESLintAnalysis(filePath, options);
        issues.push(...eslintIssues);
      }

      // Run TypeScript analysis if applicable
      if (language === Language.TYPESCRIPT) {
        const tsIssues = await this.runTypeScriptAnalysis(filePath, content);
        issues.push(...tsIssues);
      }

      // Run JSHint analysis if requested
      if (options.rules?.includes('jshint') || language === Language.JAVASCRIPT) {
        const jshintIssues = await this.runJSHintAnalysis(filePath, content);
        issues.push(...jshintIssues);
      }

      return this.createAnalysisResult(filePath, language, issues, metrics);
    } catch (error) {
      if (error instanceof AnalysisError) {
        throw error;
      }
      throw ErrorHandler.createAnalysisFailedError(filePath, this.detectLanguage(filePath), error as Error);
    }
  }

  async analyzeProject(
    projectPath: string, 
    patterns?: string[], 
    excludePatterns?: string[], 
    options: AnalysisOptions = {}
  ): Promise<AnalysisResult[]> {
    try {
      const configFiles = await this.configParser.findConfigFiles(projectPath, Language.JAVASCRIPT);
      const eslintConfig = configFiles.find(cf => cf.path.includes('eslint'));
      
      if (eslintConfig) {
        await this.initializeESLint(eslintConfig.path);
      }

      await this.initializeTypeScript(projectPath);

      const defaultPatterns = [
        '**/*.{js,jsx,ts,tsx}',
        '!**/node_modules/**',
        '!**/dist/**',
        '!**/build/**'
      ];

      const filePatterns = patterns || defaultPatterns;
      const exclude = excludePatterns || [];

      // Find files using ESLint if available, otherwise use glob
      let files: string[] = [];
      
      if (this.eslint) {
        const lintResults = await this.eslint.lintFiles(filePatterns);
        files = lintResults.map((result: any) => result.filePath);
      } else {
        // Fallback to simple file discovery
        const { glob } = await import('fast-glob');
        files = await glob(filePatterns, {
          cwd: projectPath,
          ignore: exclude,
          absolute: true,
          onlyFiles: true
        });
      }

      const results: AnalysisResult[] = [];
      
      for (const file of files) {
        try {
          const result = await this.analyzeFile(file, options);
          results.push(result);
        } catch (error) {
          this.logger.warn(`Failed to analyze file ${file}:`, error);
        }
      }

      return results;
    } catch (error) {
      throw ErrorHandler.createAnalysisFailedError(projectPath, 'javascript/typescript', error as Error);
    }
  }

  async getRules(configFile?: string): Promise<any> {
    try {
      if (configFile) {
        await this.initializeESLint(configFile);
      } else {
        await this.initializeESLint();
      }

      if (!this.eslint) {
        return Array.from(this.supportedRules.values());
      }

      // Get ESLint's internal rules
      const rules = await this.eslint.calculateConfigForFile('dummy.js');
      const allRules: any[] = [];

      // Add our predefined rules
      Array.from(this.supportedRules.values()).forEach(rule => {
        allRules.push({
          ...rule,
          enabled: rules.rules?.[rule.ruleId] !== 'off'
        });
      });

      return {
        rules: allRules,
        total: allRules.length,
        enabled: allRules.filter(r => r.enabled).length
      };
    } catch (error) {
      throw ErrorHandler.createExecutionError('ESLint', 'getting rules', error as Error);
    }
  }

  async configure(config: any): Promise<void> {
    try {
      if (config.eslint) {
        await this.initializeESLint(config.eslint.configPath);
      }

      if (config.typescript) {
        await this.initializeTypeScript(config.typescript.projectPath || '.');
      }

      this.logger.info('JavaScript/TypeScript analyzer configured successfully');
    } catch (error) {
      throw ErrorHandler.createInvalidConfigError('javascript/typescript config', error as Error);
    }
  }

  private detectLanguage(filePath: string): Language {
    const extension = extname(filePath).toLowerCase();
    
    switch (extension) {
      case '.js':
      case '.jsx':
      case '.mjs':
        return Language.JAVASCRIPT;
      case '.ts':
      case '.tsx':
        return Language.TYPESCRIPT;
      default:
        return Language.JAVASCRIPT; // Default fallback
    }
  }

  private async runESLintAnalysis(filePath: string, options: AnalysisOptions): Promise<AnalysisIssue[]> {
    if (!this.eslint) {
      await this.initializeESLint();
    }

    try {
      const results = await this.eslint!.lintFiles([filePath]);
      const issues: AnalysisIssue[] = [];

      for (const result of results) {
        if (result.messages && result.messages.length > 0) {
          for (const message of result.messages) {
            const issue = this.convertESLintMessageToIssue(message, filePath);
            
            // Apply filters from options
            if (this.shouldIncludeIssue(issue, options)) {
              issues.push(issue);
            }
          }
        }
      }

      return issues;
    } catch (error) {
      this.logger.warn(`ESLint analysis failed for ${filePath}:`, error);
      return [];
    }
  }

  private async runTypeScriptAnalysis(filePath: string, _content: string): Promise<AnalysisIssue[]> {
    try {
      const issues: AnalysisIssue[] = [];
      
      // Create TypeScript compiler
      const compilerOptions: ts.CompilerOptions = {
        ...this.tsConfig?.compilerOptions,
        noEmit: true,
        allowJs: true
      };

      const program = ts.createProgram([filePath], compilerOptions);
      const diagnostics = ts.getPreEmitDiagnostics(program);

      for (const diagnostic of diagnostics) {
        const issue = this.convertTSDiagnosticToIssue(diagnostic, filePath);
        issues.push(issue);
      }

      return issues;
    } catch (error) {
      this.logger.warn(`TypeScript analysis failed for ${filePath}:`, error);
      return [];
    }
  }

  private async runJSHintAnalysis(filePath: string, content: string): Promise<AnalysisIssue[]> {
    try {
      // Try to run JSHint if available
      const JSHINT = await import('jshint').catch(() => null);
      
      if (!JSHINT) {
        this.logger.debug('JSHint not available, skipping analysis');
        return [];
      }

      const issues: AnalysisIssue[] = [];
      
      JSHINT.JSHINT(content, {}, {});

      if (JSHINT.JSHINT.errors) {
        for (const error of JSHINT.JSHINT.errors) {
          const issue: AnalysisIssue = {
            id: `jshint_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ruleId: 'jshint',
            message: error.reason || 'JSHint error',
            severity: this.mapJSHintSeverity(error.code),
            line: error.line || 1,
            column: error.character || 1,
            category: this.categorizeJSHintError(error.code),
            tags: ['jshint']
          };
          issues.push(issue);
        }
      }

      return issues;
    } catch (error) {
      this.logger.warn(`JSHint analysis failed for ${filePath}:`, error);
      return [];
    }
  }

  private convertESLintMessageToIssue(message: any, filePath: string): AnalysisIssue {
    const rule = this.supportedRules.get(message.ruleId);
    
    return {
      id: `eslint_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ruleId: message.ruleId,
      message: message.message,
      severity: this.mapESLintSeverity(message.severity),
      line: message.line || 1,
      column: message.column || 1,
      endLine: message.endLine,
      endColumn: message.endColumn,
      category: rule?.category || IssueCategory.STYLE,
      fix: message.fix ? this.createFixSuggestion(message.fix, filePath) : undefined,
      tags: ['eslint', ...(rule?.recommended ? ['recommended'] : [])]
    };
  }

  private convertTSDiagnosticToIssue(diagnostic: ts.Diagnostic, _filePath: string): AnalysisIssue {
    const category = this.categorizeTSDiagnostic(diagnostic);
    
    return {
      id: `typescript_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ruleId: `TS${diagnostic.code}`,
      message: ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
      severity: this.mapTSSeverity(diagnostic.category),
      line: (diagnostic.file?.getLineAndCharacterOfPosition(diagnostic.start!).line || 0) + 1,
      column: (diagnostic.file?.getLineAndCharacterOfPosition(diagnostic.start!).character || 0) + 1,
      category,
      tags: ['typescript']
    };
  }

  private mapESLintSeverity(severity: number): SeverityLevel {
    switch (severity) {
      case 2: return SeverityLevel.ERROR;
      case 1: return SeverityLevel.WARNING;
      default: return SeverityLevel.INFO;
    }
  }

  private mapTSSeverity(category: ts.DiagnosticCategory): SeverityLevel {
    switch (category) {
      case ts.DiagnosticCategory.Error: return SeverityLevel.ERROR;
      case ts.DiagnosticCategory.Warning: return SeverityLevel.WARNING;
      case ts.DiagnosticCategory.Suggestion: return SeverityLevel.INFO;
      default: return SeverityLevel.HINT;
    }
  }

  private mapJSHintSeverity(code: string): SeverityLevel {
    if (code.startsWith('E')) {
      return SeverityLevel.ERROR;
    } else if (code.startsWith('W')) {
      return SeverityLevel.WARNING;
    }
    return SeverityLevel.INFO;
  }

  private categorizeTSDiagnostic(diagnostic: ts.Diagnostic): IssueCategory {
    const code = diagnostic.code;
    
    if (code >= 1000 && code < 2000) {
      return IssueCategory.SYNTAX;
    } else if (code >= 2000 && code < 3000) {
      return IssueCategory.SECURITY;
    } else if (code >= 6000 && code < 7000) {
      return IssueCategory.MAINTAINABILITY;
    }
    
    return IssueCategory.STYLE;
  }

  private categorizeJSHintError(code: string): IssueCategory {
    if (code.includes('undef') || code.includes('missing')) {
      return IssueCategory.SYNTAX;
    } else if (code.includes('eqeq') || code.includes('eval')) {
      return IssueCategory.SECURITY;
    }
    return IssueCategory.STYLE;
  }

  private createFixSuggestion(fix: any, _filePath: string): FixSuggestion {
    return {
      description: 'Auto-fix available',
      replacement: fix.text || '',
      range: {
        start: {
          line: fix.range[0] + 1, // Convert to 1-based
          column: 1
        },
        end: {
          line: fix.range[1] + 1, // Convert to 1-based
          column: 1
        }
      }
    };
  }

  private shouldIncludeIssue(issue: AnalysisIssue, options: AnalysisOptions): boolean {
    // Filter by rules
    if (options.rules && options.rules.length > 0) {
      if (!options.rules.includes(issue.ruleId)) {
        return false;
      }
    }

    // Filter by excluded rules
    if (options.exclude && options.exclude.length > 0) {
      if (options.exclude.includes(issue.ruleId)) {
        return false;
      }
    }

    // Filter by fixable
    if (options.fixable && !issue.fix) {
      return false;
    }

    return true;
  }

  private calculateMetrics(content: string): AnalysisMetrics {
    const lines = content.split('\n');
    const linesOfCode = lines.length;
    const commentLines = lines.filter(line => 
      line.trim().startsWith('//') || 
      line.trim().startsWith('/*') || 
      line.trim().startsWith('*')
    ).length;

    return {
      linesOfCode,
      commentLines,
      cyclomaticComplexity: 0, // Would need more sophisticated analysis
      cognitiveComplexity: 0, // Would need more sophisticated analysis
      maintainabilityIndex: 0 // Would need more sophisticated analysis
    };
  }

  private createAnalysisResult(
    filePath: string, 
    language: Language, 
    issues: AnalysisIssue[], 
    metrics: AnalysisMetrics
  ): AnalysisResult {
    return {
      id: `analysis_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      filePath,
      language,
      issues,
      metrics,
      severity: this.calculateOverallSeverity(issues)
    };
  }

  private calculateOverallSeverity(issues: AnalysisIssue[]): SeverityLevel {
    if (issues.length === 0) {
      return SeverityLevel.INFO;
    }

    const hasErrors = issues.some(issue => issue.severity === SeverityLevel.ERROR);
    const hasWarnings = issues.some(issue => issue.severity === SeverityLevel.WARNING);

    if (hasErrors) {
      return SeverityLevel.ERROR;
    } else if (hasWarnings) {
      return SeverityLevel.WARNING;
    } else {
      return SeverityLevel.INFO;
    }
  }

  async analyze(filePath: string, _content: string, _options?: AnalysisOptions): Promise<AnalysisResult> {
    // Implementation will be added
    return {
      id: `analysis-${Date.now()}`,
      timestamp: new Date(),
      filePath,
      language: this.language,
      issues: [],
      metrics: {
        cyclomaticComplexity: 0,
        cognitiveComplexity: 0,
        linesOfCode: 0,
        commentLines: 0,
        maintainabilityIndex: 0
      },
      severity: SeverityLevel.INFO
    };
  }

  getSupportedExtensions(): string[] {
    return ['.js', '.jsx', '.ts', '.tsx'];
  }

  isApplicable(filePath: string): boolean {
    const ext = filePath.toLowerCase().substring(filePath.lastIndexOf('.'));
    return this.getSupportedExtensions().includes(ext);
  }
}
