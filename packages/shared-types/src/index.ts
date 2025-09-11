// Copyright 2025 Chris Bunting 
// Brief: Shared types and interfaces for MCP Code Analysis & Quality Server
// Scope: Common types used across all MCP servers

export interface AnalysisResult {
  id: string;
  timestamp: Date;
  filePath: string;
  language: string;
  issues: AnalysisIssue[];
  metrics: AnalysisMetrics;
  severity: SeverityLevel;
}

export interface AnalysisIssue {
  id: string;
  ruleId: string;
  message: string;
  severity: SeverityLevel;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  category: IssueCategory;
  fix?: FixSuggestion;
  tags: string[];
}

export interface AnalysisMetrics {
  cyclomaticComplexity: number;
  cognitiveComplexity: number;
  halsteadMetrics?: HalsteadMetrics;
  linesOfCode: number;
  commentLines: number;
  maintainabilityIndex: number;
}

export interface HalsteadMetrics {
  difficulty: number;
  effort: number;
  time: number;
  bugs: number;
  vocabulary: number;
  length: number;
  volume: number;
}

export interface FixSuggestion {
  description: string;
  replacement: string;
  range: {
    start: { line: number; column: number };
    end: { line: number; column: number };
  };
}

export interface DependencyInfo {
  name: string;
  version: string;
  type: DependencyType;
  manager: PackageManager;
  licenses: string[];
  vulnerabilities: Vulnerability[];
  outdated?: OutdatedInfo;
  dependencies: DependencyInfo[];
}

export interface Vulnerability {
  id: string;
  severity: SeverityLevel;
  description: string;
  fixedVersion?: string;
  cve?: string;
  references: string[];
}

export interface OutdatedInfo {
  current: string;
  latest: string;
  wanted: string;
  semverDiff: string;
}

export interface ServerConfig {
  name: string;
  version: string;
  port?: number;
  host?: string;
  logLevel: LogLevel;
  cache: CacheConfig;
  plugins: PluginConfig[];
}

export interface CacheConfig {
  enabled: boolean;
  ttl: number;
  maxSize: number;
  storage: 'memory' | 'redis' | 'file';
}

export interface PluginConfig {
  name: string;
  enabled: boolean;
  config: Record<string, any>;
}

export interface MCPRequest {
  id: string;
  method: string;
  params: Record<string, any>;
  timestamp: Date;
}

export interface MCPResponse {
  id: string;
  result?: any;
  error?: MCPError;
  timestamp: Date;
}

export interface MCPError {
  code: number;
  message: string;
  data?: any;
}

export enum SeverityLevel {
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
  HINT = 'hint'
}

export enum IssueCategory {
  SYNTAX = 'syntax',
  STYLE = 'style',
  SECURITY = 'security',
  PERFORMANCE = 'performance',
  MAINTAINABILITY = 'maintainability',
  ACCESSIBILITY = 'accessibility',
  TECHNICAL_DEBT = 'technical-debt',
  COMPLEXITY = 'complexity',
  DOCUMENTATION = 'documentation'
}

export enum DependencyType {
  PRODUCTION = 'production',
  DEVELOPMENT = 'development',
  PEER = 'peer',
  OPTIONAL = 'optional'
}

export enum PackageManager {
  NPM = 'npm',
  YARN = 'yarn',
  PIP = 'pip',
  CARGO = 'cargo',
  MAVEN = 'maven',
  GRADLE = 'gradle',
  GO = 'go'
}

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error'
}

export enum Language {
  JAVASCRIPT = 'javascript',
  TYPESCRIPT = 'typescript',
  PYTHON = 'python',
  JAVA = 'java',
  C = 'c',
  CPP = 'cpp',
  GO = 'go',
  RUST = 'rust'
}

export interface AnalysisOptions {
  rules?: string[];
  exclude?: string[];
  include?: string[];
  fixable?: boolean;
  maxWarnings?: number;
  configFile?: string;
}

export interface DependencyOptions {
  includeDev?: boolean;
  includePeer?: boolean;
  includeOptional?: boolean;
  checkOutdated?: boolean;
  checkVulnerabilities?: boolean;
  licenseWhitelist?: string[];
}

export interface ComplexityOptions {
  thresholds?: {
    cyclomatic?: number;
    cognitive?: number;
    maintainability?: number;
  };
  includeMetrics?: string[];
  excludeFiles?: string[];
}

export interface ServerMessage {
  type: 'request' | 'response' | 'notification' | 'error';
  id?: string;
  method?: string;
  params?: Record<string, any>;
  result?: any;
  error?: MCPError;
  timestamp: Date;
}

export interface PluginInterface {
  name: string;
  version: string;
  description?: string;
  initialize(config: Record<string, any>): Promise<void>;
  execute(request: MCPRequest): Promise<MCPResponse>;
  cleanup(): Promise<void>;
}

export interface CacheInterface {
  get<T>(key: string): Promise<T | undefined>;
  set<T>(key: string, value: T, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  exists(key: string): Promise<boolean>;
}

export interface LoggerInterface {
  debug(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
}

export interface ConfigInterface {
  get<T>(key: string, defaultValue?: T): Promise<T>;
  set<T>(key: string, value: T): Promise<void>;
  has(key: string): Promise<boolean>;
  reload(): Promise<void>;
}

export interface AnalyzerInterface {
  name: string;
  language: Language;
  version: string;
  analyze(filePath: string, content: string, options?: AnalysisOptions): Promise<AnalysisResult>;
  getSupportedExtensions(): string[];
  getRules(configFile?: string): Promise<any>;
  isApplicable(filePath: string): boolean;
}

// Phase 5: Integration and Cross-Server Synergy Types

export interface UnifiedAnalysisResult {
  id: string;
  timestamp: Date;
  projectId: string;
  filePath: string;
  language: string;
  analysisType: AnalysisType;
  serverSource: ServerSource;
  issues: UnifiedIssue[];
  metrics: UnifiedMetrics;
  priority: PriorityLevel;
  context: AnalysisContext;
  correlations: CorrelationData[];
  suggestions: SuggestionData[];
}

export interface UnifiedIssue {
  id: string;
  ruleId: string;
  message: string;
  severity: SeverityLevel;
  category: IssueCategory;
  location: Location;
  impact: ImpactAssessment;
  priority: PriorityLevel;
  fix?: FixSuggestion;
  tags: string[];
  crossReferences: CrossReference[];
  confidence: number;
}

export interface UnifiedMetrics {
  complexity: ComplexityMetrics;
  dependencies: DependencyMetrics;
  performance: PerformanceMetrics;
  quality: QualityMetrics;
  security: SecurityMetrics;
  maintainability: MaintainabilityMetrics;
}

export interface ComplexityMetrics {
  cyclomatic: number;
  cognitive: number;
  halstead?: HalsteadMetrics;
  nestingDepth: number;
  functionSize: number;
  classSize: number;
  coupling: number;
  cohesion: number;
}

export interface DependencyMetrics {
  directCount: number;
  transitiveCount: number;
  circularDependencies: number;
  outdatedCount: number;
  vulnerabilityCount: number;
  licenseIssues: number;
  dependencyScore: number;
}

export interface PerformanceMetrics {
  timeComplexity?: string;
  spaceComplexity?: string;
  bottlenecks: PerformanceBottleneck[];
  optimizationPotential: number;
  resourceUsage: ResourceUsage;
}

export interface QualityMetrics {
  testCoverage: number;
  documentationCoverage: number;
  codeDuplication: number;
  technicalDebt: number;
  maintainabilityIndex: number;
  reliabilityScore: number;
}

export interface SecurityMetrics {
  vulnerabilityCount: number;
  securityScore: number;
  complianceScore: number;
  riskLevel: RiskLevel;
  securityHotspots: SecurityHotspot[];
}

export interface MaintainabilityMetrics {
  churnRate: number;
  changeFrequency: number;
  complexityTrend: number;
  documentationQuality: number;
  modularityScore: number;
}

export interface Location {
  filePath: string;
  startLine: number;
  startColumn: number;
  endLine?: number;
  endColumn?: number;
}

export interface ImpactAssessment {
  businessImpact: number;
  technicalImpact: number;
  userImpact: number;
  priorityScore: number;
  effortEstimate: number;
  riskLevel: RiskLevel;
}

export interface CrossReference {
  type: CrossReferenceType;
  targetId: string;
  description: string;
  confidence: number;
}

export interface AnalysisContext {
  projectType: ProjectType;
  technologyStack: string[];
  developmentStage: DevelopmentStage;
  teamContext: TeamContext;
  userPreferences: UserPreferences;
  historicalData: HistoricalData;
}

export interface CorrelationData {
  type: CorrelationType;
  description: string;
  confidence: number;
  relatedIssues: string[];
  patterns: PatternData[];
}

export interface SuggestionData {
  id: string;
  type: SuggestionType;
  description: string;
  priority: PriorityLevel;
  effort: number;
  impact: ImpactAssessment;
  implementation: ImplementationGuide;
  alternatives: AlternativeSolution[];
}

export interface PerformanceBottleneck {
  type: BottleneckType;
  description: string;
  location: Location;
  severity: SeverityLevel;
  impact: number;
}

export interface ResourceUsage {
  memory: number;
  cpu: number;
  network: number;
  disk: number;
}

export interface SecurityHotspot {
  type: SecurityHotspotType;
  description: string;
  location: Location;
  severity: SeverityLevel;
  riskScore: number;
}

export interface TeamContext {
  teamSize: number;
  experienceLevel: ExperienceLevel;
  codingStandards: string[];
  preferredPractices: string[];
  collaborationStyle: CollaborationStyle;
}

export interface UserPreferences {
  severityThreshold: SeverityLevel;
  preferredCategories: IssueCategory[];
  codingStyle: CodingStyle;
  notificationPreferences: NotificationPreferences;
  analysisDepth: AnalysisDepth;
}

export interface HistoricalData {
  previousIssues: string[];
  fixedIssues: string[];
  recurringPatterns: PatternData[];
  qualityTrends: QualityTrend[];
  performanceHistory: PerformanceData[];
}

export interface PatternData {
  id: string;
  type: PatternType;
  description: string;
  frequency: number;
  severity: SeverityLevel;
  locations: Location[];
}

export interface QualityTrend {
  timestamp: Date;
  metric: string;
  value: number;
  trend: TrendDirection;
}

export interface PerformanceData {
  timestamp: Date;
  metric: string;
  value: number;
  baseline: number;
  deviation: number;
}

export interface ImplementationGuide {
  steps: ImplementationStep[];
  codeExample?: string;
  resources: string[];
  risks: string[];
  benefits: string[];
}

export interface ImplementationStep {
  step: number;
  description: string;
  code?: string;
  file?: string;
  verification: string;
}

export interface AlternativeSolution {
  id: string;
  description: string;
  pros: string[];
  cons: string[];
  effort: number;
  impact: ImpactAssessment;
}

export interface NotificationPreferences {
  email: boolean;
  inApp: boolean;
  webhook?: string;
  severityFilter: SeverityLevel[];
  categoryFilter: IssueCategory[];
}

export interface CodingStyle {
  indentation: 'spaces' | 'tabs';
  indentSize: number;
  quoteStyle: 'single' | 'double';
  semicolons: boolean;
  trailingCommas: boolean;
}

export enum AnalysisType {
  STATIC = 'static',
  DEPENDENCY = 'dependency',
  COMPLEXITY = 'complexity',
  UNIFIED = 'unified'
}

export enum ServerSource {
  STATIC_ANALYSIS = 'static-analysis',
  DEPENDENCY_ANALYSIS = 'dependency-analysis',
  COMPLEXITY_ANALYZER = 'complexity-analyzer',
  UNIFIED = 'unified'
}

export enum PriorityLevel {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  INFO = 'info'
}

export enum RiskLevel {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export enum CrossReferenceType {
  RELATED_ISSUE = 'related-issue',
  DEPENDENCY = 'dependency',
  SIMILAR_PATTERN = 'similar-pattern',
  DUPLICATE_CODE = 'duplicate-code'
}

export enum CorrelationType {
  CAUSAL = 'causal',
  CORRELATED = 'correlated',
  PATTERN = 'pattern',
  TEMPORAL = 'temporal'
}

export enum SuggestionType {
  REFACTOR = 'refactor',
  OPTIMIZE = 'optimize',
  SECURE = 'secure',
  DOCUMENT = 'document',
  TEST = 'test'
}

export enum BottleneckType {
  CPU = 'cpu',
  MEMORY = 'memory',
  IO = 'io',
  NETWORK = 'network',
  ALGORITHM = 'algorithm'
}

export enum SecurityHotspotType {
  INJECTION = 'injection',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  ENCRYPTION = 'encryption',
  VALIDATION = 'validation'
}

export enum ProjectType {
  WEB_APP = 'web-app',
  MOBILE_APP = 'mobile-app',
  DESKTOP_APP = 'desktop-app',
  API = 'api',
  LIBRARY = 'library',
  MICROSERVICE = 'microservice',
  MONOLITH = 'monolith'
}

export enum DevelopmentStage {
  PLANNING = 'planning',
  DEVELOPMENT = 'development',
  TESTING = 'testing',
  DEPLOYMENT = 'deployment',
  MAINTENANCE = 'maintenance',
  PRODUCTION = 'production'
}

export enum ExperienceLevel {
  JUNIOR = 'junior',
  MID = 'mid',
  SENIOR = 'senior',
  EXPERT = 'expert'
}

export enum CollaborationStyle {
  PAIR_PROGRAMMING = 'pair-programming',
  CODE_REVIEW = 'code-review',
  SOLO = 'solo',
  TEAM = 'team'
}

export enum AnalysisDepth {
  BASIC = 'basic',
  STANDARD = 'standard',
  DEEP = 'deep',
  COMPREHENSIVE = 'comprehensive'
}

export enum PatternType {
  ANTI_PATTERN = 'anti-pattern',
  DESIGN_PATTERN = 'design-pattern',
  CODE_SMELL = 'code-smell',
  BUG_PATTERN = 'bug-pattern'
}

export enum TrendDirection {
  IMPROVING = 'improving',
  STABLE = 'stable',
  DECLINING = 'declining'
}

// Cross-Server Communication Types

export interface CrossServerMessage {
  id: string;
  type: MessageType;
  source: ServerSource;
  target: ServerSource | 'broadcast';
  timestamp: Date;
  payload: any;
  priority: PriorityLevel;
  correlationId?: string;
  requiresResponse?: boolean;
}

export interface CrossServerResponse {
  id: string;
  correlationId: string;
  source: ServerSource;
  target: ServerSource;
  timestamp: Date;
  success: boolean;
  result?: any;
  error?: MCPError;
  processingTime: number;
}

export interface ServerRegistration {
  id: string;
  name: string;
  type: ServerSource;
  version: string;
  endpoint: string;
  capabilities: ServerCapability[];
  healthStatus: HealthStatus;
  lastHeartbeat: Date;
  metadata: Record<string, any>;
}

export interface ServerCapability {
  name: string;
  version: string;
  description: string;
  endpoints: string[];
  supportedLanguages: Language[];
  supportedAnalysisTypes: AnalysisType[];
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: HealthCheck[];
  lastCheck: Date;
  uptime: number;
}

export interface HealthCheck {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message?: string;
  duration: number;
  timestamp: Date;
}

export enum MessageType {
  REQUEST = 'request',
  RESPONSE = 'response',
  NOTIFICATION = 'notification',
  BROADCAST = 'broadcast',
  HEARTBEAT = 'heartbeat',
  REGISTRATION = 'registration',
  DEREGISTRATION = 'deregistration'
}

// AI Assistant Enhancement Types

export interface AIAssistantRequest {
  id: string;
  type: AIRequestType;
  context: AIContext;
  parameters: Record<string, any>;
  priority: PriorityLevel;
  timestamp: Date;
}

export interface AIAssistantResponse {
  id: string;
  requestId: string;
  type: AIResponseType;
  result: any;
  confidence: number;
  suggestions: AISuggestion[];
  timestamp: Date;
  processingTime: number;
}

export interface AIContext {
  projectContext: AnalysisContext;
  currentFile?: string;
  selectedCode?: string;
  cursorPosition?: Location;
  userHistory: UserHistory;
  teamPreferences: TeamContext;
  analysisResults: UnifiedAnalysisResult[];
}

export interface UserHistory {
  previousActions: UserAction[];
  preferredSolutions: string[];
  ignoredSuggestions: string[];
  skillLevel: ExperienceLevel;
  learningProgress: LearningProgress;
}

export interface UserAction {
  type: UserActionType;
  timestamp: Date;
  context: string;
  outcome: 'accepted' | 'rejected' | 'modified';
  details: Record<string, any>;
}

export interface LearningProgress {
  conceptsLearned: string[];
  patternsRecognized: string[];
  skillsImproved: string[];
  adaptationRate: number;
}

export interface AISuggestion {
  id: string;
  type: SuggestionType;
  description: string;
  code?: string;
  explanation: string;
  confidence: number;
  priority: PriorityLevel;
  impact: ImpactAssessment;
  alternatives: AlternativeSolution[];
  learningResources: string[];
}

export enum AIRequestType {
  CODE_GENERATION = 'code-generation',
  REFACTORING_SUGGESTION = 'refactoring-suggestion',
  BUG_FIX = 'bug-fix',
  OPTIMIZATION = 'optimization',
  DOCUMENTATION = 'documentation',
  TEST_GENERATION = 'test-generation',
  SECURITY_ANALYSIS = 'security-analysis'
}

export enum AIResponseType {
  SUGGESTION = 'suggestion',
  ANALYSIS = 'analysis',
  PREDICTION = 'prediction',
  RECOMMENDATION = 'recommendation',
  GENERATION = 'generation'
}

export enum UserActionType {
  ACCEPTED_SUGGESTION = 'accepted-suggestion',
  REJECTED_SUGGESTION = 'rejected-suggestion',
  MODIFIED_SUGGESTION = 'modified-suggestion',
  MANUAL_FIX = 'manual-fix',
  REQUESTED_ANALYSIS = 'requested-analysis'
}

// Quality Dashboard Types

export interface DashboardData {
  projectId: string;
  timestamp: Date;
  overview: ProjectOverview;
  qualityMetrics: QualityMetrics;
  securityMetrics: SecurityMetrics;
  performanceMetrics: PerformanceMetrics;
  trends: TrendData[];
  alerts: AlertData[];
  recommendations: RecommendationData[];
}

export interface ProjectOverview {
  name: string;
  type: ProjectType;
  stage: DevelopmentStage;
  healthScore: number;
  totalIssues: number;
  criticalIssues: number;
  lastAnalysis: Date;
  teamSize: number;
  technologies: string[];
}

export interface TrendData {
  metric: string;
  timeframe: Timeframe;
  data: TrendPoint[];
  trend: TrendDirection;
  prediction?: TrendPrediction;
}

export interface TrendPoint {
  timestamp: Date;
  value: number;
  baseline?: number;
  target?: number;
}

export interface TrendPrediction {
  timeframe: Timeframe;
  predictedValue: number;
  confidence: number;
  factors: string[];
}

export interface AlertData {
  id: string;
  type: AlertType;
  severity: SeverityLevel;
  message: string;
  timestamp: Date;
  source: string;
  acknowledged: boolean;
  resolved: boolean;
  metadata: Record<string, any>;
}

export interface RecommendationData {
  id: string;
  type: RecommendationType;
  title: string;
  description: string;
  priority: PriorityLevel;
  impact: ImpactAssessment;
  effort: number;
  deadline?: Date;
  status: RecommendationStatus;
  assignee?: string;
}

export enum Timeframe {
  HOUR = 'hour',
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year'
}

export enum AlertType {
  QUALITY_DECLINE = 'quality-decline',
  SECURITY_VULNERABILITY = 'security-vulnerability',
  PERFORMANCE_DEGRADATION = 'performance-degradation',
  DEPENDENCY_ISSUE = 'dependency-issue',
  THRESHOLD_BREACH = 'threshold-breach'
}

export enum RecommendationType {
  REFACTOR = 'refactor',
  UPDATE_DEPENDENCY = 'update-dependency',
  ADD_TESTS = 'add-tests',
  IMPROVE_DOCUMENTATION = 'improve-documentation',
  OPTIMIZE_PERFORMANCE = 'optimize-performance',
  FIX_SECURITY = 'fix-security'
}

export enum RecommendationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed',
  REJECTED = 'rejected'
}
