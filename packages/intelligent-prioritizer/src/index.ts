// Copyright 2025 Chris Bunting
// Brief: Main entry point for Intelligent Prioritizer MCP Server
// Scope: AI-powered prioritization of analysis results

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

class IntelligentPrioritizerServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'intelligent-prioritizer',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    // Server initialized
  }

  private setupToolHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'prioritize_issues',
            description: 'Prioritize analysis issues based on impact, severity, and context',
            inputSchema: {
              type: 'object',
              properties: {
                issues: {
                  type: 'array',
                  description: 'Array of issues to prioritize',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      severity: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
                      category: { type: 'string' },
                      description: { type: 'string' },
                      file: { type: 'string' },
                      line: { type: 'number' },
                    },
                    required: ['id', 'severity', 'category'],
                  },
                },
              },
              required: ['issues'],
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'prioritize_issues': {
            if (!args) {
              throw new Error('Arguments are required');
            }
            const issues = args['issues'] as any[];

            // Simple prioritization based on severity
            const severityOrder: Record<string, number> = { 'critical': 4, 'high': 3, 'medium': 2, 'low': 1 };
            const prioritizedIssues = issues.sort((a, b) => {
              return (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0);
            });

            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(prioritizedIssues, null, 2),
                },
              ],
            };
          }

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        // Tool execution failed
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    // Server started
  }
}

// Start the server
const prioritizerServer = new IntelligentPrioritizerServer();
prioritizerServer.start().catch(() => {
  // Failed to start server
  process.exit(1);
});