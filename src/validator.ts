export interface ToolSchema {
  name: string;
  description?: string;
  parameters: {
    type: string;
    properties?: Record<string, any>;
    required?: string[];
    [key: string]: any;
  };
}

export interface SchemaIssue {
  toolName: string;
  path: string;
  severity: 'error' | 'warning';
  message: string;
}

export class SchemaValidator {
  validateTool(tool: ToolSchema): SchemaIssue[] {
    const issues: SchemaIssue[] = [];

    // 1. Check top-level description
    if (!tool.description || tool.description.trim().length === 0) {
      issues.push({
        toolName: tool.name,
        path: 'description',
        severity: 'error',
        message: 'Tool is missing a top-level description. LLMs require this to understand tool capability.'
      });
    } else if (tool.description.length < 10) {
      issues.push({
        toolName: tool.name,
        path: 'description',
        severity: 'warning',
        message: 'Tool description is very short. Consider providing context on when to use it.'
      });
    }

    // 2. Recursively inspect parameters
    if (tool.parameters && tool.parameters.properties) {
      this.inspectProperties(tool.name, tool.parameters.properties, 'parameters.properties', issues);
    }

    return issues;
  }

  private inspectProperties(toolName: string, properties: Record<string, any>, currentPath: string, issues: SchemaIssue[]) {
    for (const [propName, propSchema] of Object.entries(properties)) {
      const propPath = `${currentPath}.${propName}`;

      // Check field description
      if (!propSchema.description || propSchema.description.trim().length === 0) {
        issues.push({
          toolName,
          path: propPath,
          severity: 'warning',
          message: `Field '${propName}' is missing a description. LLMs may guess incorrectly at expected values.`
        });
      }

      // Recursively check nested objects
      if (propSchema.type === 'object' && propSchema.properties) {
        this.inspectProperties(toolName, propSchema.properties, `${propPath}.properties`, issues);
      }

      // Check array items if object
      if (propSchema.type === 'array' && propSchema.items && propSchema.items.type === 'object' && propSchema.items.properties) {
        this.inspectProperties(toolName, propSchema.items.properties, `${propPath}.items.properties`, issues);
      }
    }
  }
}
