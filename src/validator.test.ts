import { test } from 'node:test';
import assert from 'node:assert';
import { SchemaValidator, ToolSchema } from './validator.js';

test('SchemaValidator detects missing descriptions at top-level and nested properties', () => {
  const validator = new SchemaValidator();

  const testTool: ToolSchema = {
    name: "test_tool",
    description: "", // Missing
    parameters: {
      type: "object",
      properties: {
        nested_field: {
          type: "object",
          properties: {
            inner_val: {
              type: "string" // Missing description
            }
          }
        }
      }
    }
  };

  const issues = validator.validateTool(testTool);
  
  assert.strictEqual(issues.length, 2);
  assert.strictEqual(issues[0].path, 'description');
  assert.strictEqual(issues[0].severity, 'error');
  assert.strictEqual(issues[1].path, 'parameters.properties.nested_field.properties.inner_val');
  assert.strictEqual(issues[1].severity, 'warning');
});

test('SchemaValidator passes clean tool schema without issues', () => {
  const validator = new SchemaValidator();

  const cleanTool: ToolSchema = {
    name: "get_weather",
    description: "Fetches current weather for a given location.",
    parameters: {
      type: "object",
      properties: {
        location: {
          type: "string",
          description: "City and country, e.g. San Francisco, CA"
        }
      },
      required: ["location"]
    }
  };

  const issues = validator.validateTool(cleanTool);
  assert.strictEqual(issues.length, 0);
});
