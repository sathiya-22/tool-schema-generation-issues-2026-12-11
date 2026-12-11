# SchemaSafe 🛡️📐

SchemaSafe is a developer-tooling utility for the agentic-AI ecosystem designed to solve **Tool Schema Generation Issues**. 

### The Problem
When developers build agentic systems using Pydantic models for tool-calling (via OpenAI function calling, Anthropic tools, or MCP protocols), standard JSON schema generation often strips out or flattens crucial context. Specifically:
- Nested field descriptions disappear.
- Optional types (`Optional[T]`) drop inner metadata.
- Complex unions or container types lose semantic meaning.
As a result, LLMs hallucinate arguments, omit required keys, or fail to utilize complex tools reliably.

### Why This Project Shape?
This is implemented as a **TypeScript CLI and programmatic library** because tool definition and schema validation happen at build/compilation and registration time in Node/TypeScript agent stacks (like LangChain.js, Vercel AI SDK, or custom MCP servers). A CLI lets developers run schema quality audits directly in CI/CD pipelines or pre-commit hooks.

### Zero-API-Key Setup & Usage
This tool is pure infrastructure—it analyzes your TypeScript/JavaScript schema definitions or parsed schema objects without requiring any LLM calls.

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the test suite and demo against fixture data:**
   ```bash
   npm test
   ```

3. **Run the CLI linter against sample broken tool schemas:**
   ```bash
   npm run audit -- fixtures/broken-tools.json
   ```

### Optional LLM Semantic Verifier (Pluggable)
SchemaSafe includes a provider-agnostic LLM adapter interface (`src/llm/adapter.ts`). While the core linter uses static AST/schema inspection, you can plug in any LLM (including Gemini via `GEMINI_API_KEY`) to semantically evaluate whether your tool descriptions are clear enough for an agent. 
* To run with Gemini: `GEMINI_API_KEY=your_key npm run semantic-audit -- fixtures/broken-tools.json` (Falls back safely to mock fixtures if no key is present).
