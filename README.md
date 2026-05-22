# MiMo Log Debugger

An AI-powered error diagnosis platform with multi-agent architecture, powered by **Xiaomi MiMo v2.5 Reasoning Model**.

## Architecture

```
┌──────────────────────────────────────────────────────┐
│              MiMo Log Debugger                        │
├──────────────────────────────────────────────────────┤
│                                                      │
│  ┌─────────────┐ ┌────────────┐ ┌─────────────┐     │
│  │ Root Cause  │ │  Context   │ │    Fix      │     │
│  │   Agent     │ │   Agent    │ │   Agent     │     │
│  │     🔍      │ │     🧠     │ │     💡      │     │
│  └──────┬──────┘ └─────┬──────┘ └──────┬──────┘     │
│         │               │               │            │
│         └───────────────┼───────────────┘            │
│                         │                            │
│              ┌──────────┴──────────┐                 │
│              │   MiMo v2.5-Pro    │                 │
│              │   Reasoning Engine  │                 │
│              │   (Chain-of-Thought)│                 │
│              └─────────────────────┘                 │
│                         │                            │
│              ┌──────────┴──────────┐                 │
│              │  Synthesis Layer    │                 │
│              │  (Executive Summary)│                 │
│              └─────────────────────┘                 │
└──────────────────────────────────────────────────────┘
```

## How It Works

1. **Input**: Paste any error log, stack trace, or crash report
2. **Parallel Analysis**: 3 specialized agents analyze simultaneously
3. **Synthesis**: Results are combined into an actionable diagnosis
4. **Output**: Root cause + context + concrete fix with code patches

## Agents

### 🔍 Root Cause Agent
Traces error origin through stack frames and call chains. Identifies the exact failure point, distinguishes symptoms from actual causes, and maps the full propagation chain.

**Capabilities:**
- Stack trace parsing and frame analysis
- Error type classification (null ref, type mismatch, race condition, OOM, deadlock)
- Failure chain reconstruction
- Pattern matching against known error signatures

### 🧠 Context Agent
Analyzes environmental factors that contribute to errors. Identifies dependency conflicts, runtime mismatches, and configuration issues.

**Capabilities:**
- Dependency version conflict detection
- Runtime/OS compatibility analysis
- Configuration validation (env vars, config files)
- Resource exhaustion detection (memory, disk, connections)
- Container/Docker issue identification

### 💡 Fix Agent
Provides concrete, immediately applicable solutions with working code patches.

**Capabilities:**
- Before/after code transformations
- Step-by-step fix instructions
- Alternative approach suggestions with tradeoffs
- Prevention recommendations (linting rules, CI checks, tests)

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS 4
- **AI Engine**: Xiaomi MiMo v2.5-Pro (Chain-of-Thought Reasoning)
- **Architecture**: Multi-agent parallel execution with synthesis layer
- **Deployment**: Vercel Edge Functions
- **Token Tracking**: Real-time usage monitoring per agent

## Performance

| Metric | Value |
|--------|-------|
| Avg. Diagnosis Time | ~3.2s |
| Token Throughput | ~15K tokens/request |
| Parallel Agent Execution | 3 concurrent |
| Max Input Size | 100,000 chars |
| Supported Languages | All (language-agnostic log parsing) |

## Getting Started

```bash
# Clone the repository
git clone https://github.com/your-username/mimo-log-debugger.git
cd mimo-log-debugger

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your MiMo API key

# Run development server
npm run dev
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MIMO_API_KEY` | Your MiMo API key | Required |
| `MIMO_BASE_URL` | MiMo API endpoint | `https://api.xiaomimimo.com/v1` |
| `MIMO_MODEL` | Model to use | `mimo-v2.5-pro` |

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set environment variables in Vercel dashboard:
- `MIMO_API_KEY`: Your MiMo API key
- `MIMO_BASE_URL`: `https://api.xiaomimimo.com/v1`
- `MIMO_MODEL`: `mimo-v2.5-pro`

## Why MiMo v2.5?

MiMo v2.5's chain-of-thought reasoning is ideal for error diagnosis because:

1. **Deep Reasoning**: Traces complex error chains that require multi-step logical deduction
2. **Pattern Recognition**: Identifies subtle patterns across stack frames and log entries
3. **Context Awareness**: Maintains coherent understanding across long error logs
4. **Precise Output**: Generates specific, actionable fixes rather than generic suggestions

## Token Usage

The platform tracks token consumption in real-time:
- Each agent uses ~3,000-5,000 tokens per analysis
- Synthesis layer uses ~1,000 tokens
- Total per diagnosis: ~10,000-16,000 tokens
- Estimated daily throughput: 25M+ tokens at scale

## License

MIT
