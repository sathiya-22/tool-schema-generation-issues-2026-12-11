export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMAdapter {
  complete(prompt: string): Promise<string>;
}

export class MockLLMAdapter implements LLMAdapter {
  async complete(prompt: string): Promise<string> {
    // Deterministic mock response for offline testing
    return JSON.stringify({
      clarityScore: 45,
      critique: "The tool description is too brief and nested parameters lack descriptions, making it hard for an agent to determine correct usage constraints.",
      suggestions: [
        "Add a descriptive summary of what the query execution accomplishes.",
        "Add descriptions to all nested properties inside 'options'."
      ]
    });
  }
}

export class GeminiRESTAdapter implements LLMAdapter {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = 'gemini-2.5-flash') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async complete(prompt: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json() as any;
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  }
}

export function createLLMAdapter(): LLMAdapter {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    console.log("[SchemaSafe] Using live Gemini adapter.");
    return new GeminiRESTAdapter(apiKey);
  }
  console.log("[SchemaSafe] No GEMINI_API_KEY found. Using offline MockLLMAdapter.");
  return new MockLLMAdapter();
}
