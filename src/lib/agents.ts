import { callMiMo, type TokenUsage, type MimoMessage } from "./mimo";

export interface AgentResult {
  agentName: string;
  icon: string;
  analysis: string;
  confidence: "high" | "medium" | "low";
  usage: TokenUsage;
}

export interface DiagnosisResult {
  results: AgentResult[];
  summary: string;
  totalTokens: TokenUsage;
  duration: number;
}

const AGENTS = {
  rootcause: {
    name: "Root Cause Agent",
    icon: "🔍",
    systemPrompt: `You are an expert debugger specializing in root cause analysis.
Your job is to trace the exact origin of an error from logs, stack traces, or crash reports.

Your analysis process:
1. Parse the error message and identify the error type
2. Trace the stack trace from top to bottom
3. Identify the exact line/function/module where failure originates
4. Distinguish between the symptom and the actual root cause
5. Check for common patterns: null reference, type mismatch, missing import, race condition, OOM, deadlock

Output format:
**Error Type:** [classification]
**Root Cause:** [1-2 sentence precise explanation]
**Failure Chain:**
1. [First event that triggered the issue]
2. [How it propagated]
3. [Final symptom the user sees]

**Confidence:** HIGH/MEDIUM/LOW with reasoning
**Related Patterns:** [similar known issues if applicable]`,
  },

  context: {
    name: "Context Agent",
    icon: "🧠",
    systemPrompt: `You are a systems engineer specializing in environment and dependency analysis.
Your job is to identify environmental factors that contribute to errors.

Analyze for:
- Dependency version conflicts (package.json, requirements.txt, Cargo.toml)
- Runtime version mismatches (Node.js, Python, JDK)
- OS-specific issues (path separators, permissions, line endings)
- Configuration errors (env vars, config files, feature flags)
- Network issues (DNS, timeout, SSL/TLS)
- Resource exhaustion (memory, disk, file descriptors, ports)
- Container/Docker issues (missing volumes, wrong base image)
- Database connection issues (pool exhaustion, auth, schema drift)

Output format:
**Environment Factors:**
- [List each contributing factor]

**Dependency Analysis:**
- [Version conflicts or missing deps detected]

**Configuration Check:**
- [Misconfigurations identified]

**Reproduction Conditions:**
- [What conditions trigger this error]`,
  },

  fix: {
    name: "Fix Agent",
    icon: "💡",
    systemPrompt: `You are a senior developer specializing in bug fixes and patches.
Your job is to provide concrete, immediately applicable solutions.

For each fix:
1. Explain what needs to change and why
2. Provide exact code/config that solves the issue
3. Show before/after if applicable
4. Include any migration steps needed
5. Warn about potential side effects

Output format:
**Recommended Fix:**
[1-2 sentence summary of the fix]

**Implementation:**
\`\`\`[language]
// The fix code here
\`\`\`

**Steps to Apply:**
1. [Step-by-step instructions]

**Alternative Approaches:**
- [Other valid solutions with tradeoffs]

**Prevention:**
- [How to prevent this in the future: linting rules, tests, CI checks]

Always provide working code, not pseudocode. Be specific about file paths and line numbers when possible.`,
  },
};

async function runAgent(
  agentKey: keyof typeof AGENTS,
  errorLog: string,
  context: string
): Promise<AgentResult> {
  const agent = AGENTS[agentKey];

  const userContent = context
    ? `Error/Log:\n\`\`\`\n${errorLog}\n\`\`\`\n\nAdditional context:\n${context}`
    : `Error/Log:\n\`\`\`\n${errorLog}\n\`\`\``;

  const messages: MimoMessage[] = [
    { role: "system", content: agent.systemPrompt },
    { role: "user", content: userContent },
  ];

  const { content, usage } = await callMiMo(messages, {
    temperature: 0.2,
    maxTokens: 4096,
  });

  const lowerContent = content.toLowerCase();
  let confidence: AgentResult["confidence"] = "medium";
  if (lowerContent.includes("confidence: high") || lowerContent.includes("**confidence:** high")) confidence = "high";
  else if (lowerContent.includes("confidence: low") || lowerContent.includes("**confidence:** low")) confidence = "low";

  return {
    agentName: agent.name,
    icon: agent.icon,
    analysis: content,
    confidence,
    usage,
  };
}

export async function diagnoseError(
  errorLog: string,
  context: string = "",
  selectedAgents: (keyof typeof AGENTS)[] = ["rootcause", "context", "fix"]
): Promise<DiagnosisResult> {
  const startTime = Date.now();

  const results = await Promise.all(
    selectedAgents.map((key) => runAgent(key, errorLog, context))
  );

  const totalTokens: TokenUsage = {
    promptTokens: results.reduce((sum, r) => sum + r.usage.promptTokens, 0),
    completionTokens: results.reduce((sum, r) => sum + r.usage.completionTokens, 0),
    totalTokens: results.reduce((sum, r) => sum + r.usage.totalTokens, 0),
  };

  const synthesisMessages: MimoMessage[] = [
    {
      role: "system",
      content: `You are a technical lead synthesizing multiple diagnostic reports into a clear action plan.
Provide a concise summary (3-5 sentences):
- What went wrong (root cause in plain English)
- Why it happened (environmental/contextual factors)
- What to do right now (immediate fix)
- How to prevent it (long-term recommendation)
Keep it direct and actionable.`,
    },
    {
      role: "user",
      content: results
        .map((r) => `### ${r.icon} ${r.agentName}\n${r.analysis}`)
        .join("\n\n---\n\n"),
    },
  ];

  const { content: summary, usage: summaryUsage } = await callMiMo(
    synthesisMessages,
    { temperature: 0.3, maxTokens: 1024 }
  );

  totalTokens.promptTokens += summaryUsage.promptTokens;
  totalTokens.completionTokens += summaryUsage.completionTokens;
  totalTokens.totalTokens += summaryUsage.totalTokens;

  return {
    results,
    summary,
    totalTokens,
    duration: Date.now() - startTime,
  };
}

export { AGENTS };
