import * as fs from 'fs';
import * as path from 'path';
import { SchemaValidator, ToolSchema } from './validator.js';
import { createLLMAdapter } from './llm/adapter.js';

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'audit';
  const filePath = args[1] || path.join(process.cwd(), 'fixtures', 'broken-tools.json');

  if (!fs.existsSync(filePath)) {
    console.error(`Error: Schema file not found at ${filePath}`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(filePath, 'utf-8');
  let tools: ToolSchema[];
  try {
    tools = JSON.parse(rawData);
  } catch (e) {
    console.error(`Error parsing JSON schema file: ${e}`);
    process.exit(1);
  }

  const validator = new SchemaValidator();
  let totalIssues = 0;

  console.log(`\n=== SchemaSafe Tool Audit Report ===`);
  console.log(`Inspecting ${tools.length} tool(s) from ${filePath}...\n`);

  for (const tool of tools) {
    const issues = validator.validateTool(tool);
    totalIssues += issues.length;

    console.log(`🛠️ Tool: ${tool.name}`);
    if (issues.length === 0) {
      console.log(`   ✅ Clean! No schema issues detected.`);
    } else {
      for (const issue of issues) {
        const icon = issue.severity === 'error' ? '❌' : '⚠️';
        console.log(`   ${icon} [${issue.path}] ${issue.message}`);
      }
    }
    console.log('');
  }

  if (command === 'semantic-audit') {
    console.log(`\n=== Running Semantic LLM Quality Check ===`);
    const adapter = createLLMAdapter();
    for (const tool of tools) {
      const prompt = `Evaluate this tool definition for an AI Agent. Is it clear enough to prevent hallucination?\n${JSON.stringify(tool, null, 2)}\nReturn JSON with clarityScore (0-100), critique, and suggestions array.`;
      try {
        const response = await adapter.complete(prompt);
        console.log(`\n🤖 Semantic Evaluation for '${tool.name}':`);
        console.log(response);
      } catch (err) {
        console.error(`Semantic audit failed for ${tool.name}:`, err);
      }
    }
  }

  if (totalIssues > 0) {
    console.log(`\n❌ Audit failed: Found ${totalIssues} potential schema generation issue(s).\n`);
    process.exit(1);
  } else {
    console.log(`\n✨ All tool schemas passed successfully!\n`);
    process.exit(0);
  }
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
