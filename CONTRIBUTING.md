# Contributing to Autonomous Operations

Thank you for your interest in contributing to the Autonomous Operations platform! This guide will help you get started.

## 🎯 Overview

Autonomous Operations is a fully autonomous AI-driven development platform. We follow the Organizational (組織設計) theory principles for clear responsibility, hierarchy, and data-driven decision making.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Contributor License Agreement (CLA)](#-contributor-license-agreement-cla)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Agent Development](#agent-development)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Style Guide](#style-guide)

## 📜 Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Follow objective, data-driven discussions
- Respect the Organizational principles (no emotional judgment)

## 📝 Contributor License Agreement (CLA)

By submitting a pull request to this project, you agree to the following terms:

### 1. License Grant

You grant Shunsuke Hayashi and all users of Miyabi a perpetual, worldwide, non-exclusive, royalty-free license to:
- Use, reproduce, and distribute your contributions
- Create derivative works based on your contributions
- Sublicense your contributions under Apache License 2.0

### 2. Patent License

If your contribution includes any patents, you grant a patent license to:
- Make, use, sell, and distribute the work embodying your contribution
- This license applies only to patent claims you can license

### 3. Your Certifications

By submitting a contribution, you certify that:

- ✅ You have the right to submit the work under Apache 2.0
- ✅ Your contribution is your original creation or you have permission to submit it
- ✅ You understand this is a voluntary contribution
- ✅ Your contribution does not violate any third-party rights

### 4. No Warranty

Your contributions are provided "AS IS" without warranties of any kind.

### 5. Employer Rights

If your employer has rights to intellectual property you create, you have:
- Permission to make the contribution on behalf of your employer, OR
- Your employer has waived such rights for this contribution

---

**By creating a pull request, you acknowledge that you have read and agree to these terms.**

For questions about the CLA, please open an issue or contact the maintainers via GitHub.

## 🚀 Getting Started

### Prerequisites

```bash
node -v    # v20+
npm -v     # v10+
git --version  # v2.40+
```

### Setup

1. **Fork the repository**
   ```bash
   gh repo fork ShunsukeHayashi/Autonomous-Operations
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Autonomous-Operations.git
   cd Autonomous-Operations
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

5. **Verify setup**
   ```bash
   npm run typecheck  # Should pass with 0 errors
   npm test           # Should pass 7/7 tests
   ```

## 💻 Development Workflow

### Branch Naming

```bash
# Feature branches
devin/YYYYMMDD-feature-name

# Bug fixes
devin/YYYYMMDD-fix-issue-123

# Documentation
devin/YYYYMMDD-docs-update
```

### Commit Messages

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Format
<type>(<scope>): <description>

[optional body]

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>

# Types
feat:     New feature
fix:      Bug fix
refactor: Code refactoring
docs:     Documentation
test:     Testing
ci:       CI/CD changes
perf:     Performance improvement

# Examples
feat(agents): implement AutoFixAgent
fix(coordinator): resolve circular dependency detection bug
docs(manual): update agent operations manual
test(codegen): add unit tests for code generation
```

### Log-Driven Development (LDD)

All development MUST follow LDD protocol:

1. **Before starting**
   ```bash
   # Create daily log
   echo "## $(date +%Y-%m-%d)" > .ai/logs/$(date +%Y-%m-%d).md
   ```

2. **Log structure**
   ```markdown
   ## codex_prompt_chain

   **intent**: What you're trying to achieve

   **plan**:
   1. Step 1
   2. Step 2

   **implementation**:
   - File changes

   **verification**:
   - Test results

   ## tool_invocations

   - command: npm test
     workdir: /path
     timestamp: 2025-10-08T12:00:00Z
     status: passed
     notes: All tests passing
   ```

3. **Update memory bank**
   ```bash
   # After completing work
   cat >> @memory-bank.mdc << EOF
   ## [$(date +%Y-%m-%d)] Your contribution
   - What was implemented
   - Key decisions
   - Next steps
   EOF
   ```

## 🔍 Code Quality & Type Safety

### Pre-commit Hooks

This project uses **Husky** and **lint-staged** to automatically check code quality before commits.

**What happens when you commit:**
1. **ESLint** runs on staged `.ts` files
   - Automatically fixes style issues (`--fix`)
   - Reports unfixable errors
2. **TypeScript** type checks all staged files
   - Ensures type safety
   - Catches type errors before they reach CI

**Location:**
- Hook configuration: `.husky/pre-commit`
- Lint-staged config: `package.json` → `lint-staged` field

### Running Manual Checks

```bash
# Type check all TypeScript files
npm run typecheck

# Lint all TypeScript files
npm run lint

# Auto-fix lint errors
npm run lint -- --fix

# Run all checks (type + lint + test)
npm run verify:all
```

### TypeScript Strict Mode

**Enabled Settings:**
- `strict: true` - All strict type checking options
- `noUnusedLocals: true` - Report unused variables
- `noUnusedParameters: true` - Report unused function parameters
- `noImplicitReturns: true` - Ensure all code paths return a value
- `noFallthroughCasesInSwitch: true` - No fallthrough in switch cases

**Example of strict typing:**
```typescript
// ✅ Good: Explicit types
function processTask(task: Task): AgentResult {
  return {
    status: 'success',
    data: { taskId: task.id },
  };
}

// ❌ Bad: Implicit any
function processTask(task) {
  return { status: 'success', data: task };
}
```

### ESLint Configuration

**Key Rules:**
- `@typescript-eslint/no-explicit-any`: warn (avoid `any` types)
- `@typescript-eslint/no-floating-promises`: error (always await/catch promises)
- `@typescript-eslint/consistent-type-imports`: warn (use `import type` for types)
- `@typescript-eslint/naming-convention`: Enforce PascalCase/camelCase
- `complexity`: max 15 (code complexity limit)
- `max-lines-per-function`: max 150 lines

**Full configuration:** `.eslintrc.json`

### Adding New Agent Types

When creating new agent types (e.g., `UIUXAgent`, `HeroUIAgent`):

**1. Update type definitions** (`agents/types/index.ts`):
```typescript
export type AgentType =
  | 'CoordinatorAgent'
  | 'CodeGenAgent'
  | 'ReviewAgent'
  | 'YourNewAgent'; // Add here
```

**2. Update Record mappings** in these files:
- `agents/coordinator/coordinator-agent.ts`:
  ```typescript
  const promptMap: Record<AgentType, string> = {
    // ... existing agents
    YourNewAgent: '.claude/agents/prompts/coding/your-new-agent-prompt.md',
  };
  ```

- `agents/issue/issue-agent.ts`:
  ```typescript
  const agentLabels: Record<AgentType, string> = {
    // ... existing agents
    YourNewAgent: '🎯YourNewAgent',
  };
  ```

- `scripts/operations/parallel-agent-runner.ts`:
  ```typescript
  const skillMap: Record<AgentType, string[]> = {
    // ... existing agents
    YourNewAgent: ['skill1', 'skill2', 'skill3'],
  };
  ```

**3. Create agent prompt file**:
- Path: `.claude/agents/prompts/coding/your-new-agent-prompt.md`
- Follow existing prompt structure

**4. Verify type checking passes**:
```bash
npm run typecheck
```

### Excluding Files from Type Checking

If a file uses external dependencies not installed in the monorepo root, you can exclude it from type checking:

**Option 1: Add `// @ts-nocheck` at the top of the file**
```typescript
// @ts-nocheck
/**
 * File documentation
 */
import externalDependency from 'some-package';
```

**Option 2: Add to `tsconfig.json` exclude**
```json
{
  "exclude": [
    "node_modules",
    "dist",
    "**/problematic-file.ts"
  ]
}
```

**Example:** Files using `@anthropic-ai/sdk` or `express` that aren't in root dependencies should use `// @ts-nocheck`.

### Troubleshooting

**Issue:** Type errors in `packages/` subdirectories
- **Solution:** Each package has its own `tsconfig.json`. Run `tsc` in the package directory.

**Issue:** lint-staged skips files
- **Solution:** Ensure files are staged: `git add <files>`

**Issue:** Pre-commit hook fails
- **Solution:** Fix reported errors, then commit again. Use `--no-verify` to skip (not recommended).

## 🤖 Agent Development

### Creating a New Agent

1. **Extend BaseAgent**
   ```typescript
   import { BaseAgent } from '../base-agent.js';
   import { AgentResult, Task } from '../types/index.js';

   export class MyNewAgent extends BaseAgent {
     constructor(config: any) {
       super('MyNewAgent', config);
     }

     async execute(task: Task): Promise<AgentResult> {
       this.log('🚀 MyNewAgent starting');

       try {
         // Implementation

         return {
           status: 'success',
           data: result,
           metrics: {
             taskId: task.id,
             agentType: this.agentType,
             durationMs: Date.now() - this.startTime,
             timestamp: new Date().toISOString(),
           },
         };
       } catch (error) {
         // Escalate if needed
         await this.escalate(
           `Error in MyNewAgent: ${(error as Error).message}`,
           'TechLead',
           'Sev.2-High',
           { error: (error as Error).stack }
         );
         throw error;
       }
     }
   }
   ```

2. **Add type definitions**
   ```typescript
   // In agents/types/index.ts
   export type AgentType =
     | 'CoordinatorAgent'
     | 'MyNewAgent'  // Add here
     | ...
   ```

3. **Write tests**
   ```typescript
   // In tests/mynew-agent.test.ts
   describe('MyNewAgent', () => {
     it('should execute successfully', async () => {
       const agent = new MyNewAgent(config);
       const result = await agent.execute(task);
       expect(result.status).toBe('success');
     });
   });
   ```

### Agent Best Practices

- ✅ Always extend `BaseAgent`
- ✅ Implement `execute(task: Task): Promise<AgentResult>`
- ✅ Use `this.log()` for logging
- ✅ Use `this.escalate()` for issues
- ✅ Record tool invocations with `this.logToolInvocation()`
- ✅ Handle errors gracefully
- ✅ Return proper metrics
- ❌ Never use `console.log()` directly
- ❌ Never swallow errors silently

## 🧪 Testing Guidelines

### Running Tests

```bash
# All tests
npm test

# Watch mode
npm test -- --watch

# Coverage
npm run test:coverage

# Type check
npm run typecheck
```

### Writing Tests

```typescript
import { describe, it, expect, beforeEach } from 'vitest';

describe('MyNewAgent', () => {
  let agent: MyNewAgent;
  let config: AgentConfig;

  beforeEach(() => {
    config = {
      deviceIdentifier: 'test-device',
      githubToken: 'test-token',
      anthropicApiKey: 'test-key',
      useTaskTool: false,
      useWorktree: false,
      logDirectory: '.ai/logs',
      reportDirectory: '.ai/test-reports',
    };
    agent = new MyNewAgent(config);
  });

  describe('execute', () => {
    it('should handle feature tasks', async () => {
      const task: Task = {
        id: 'test-1',
        title: 'Test Feature',
        description: 'Test',
        type: 'feature',
        priority: 1,
        severity: 'Sev.3-Medium',
        impact: 'Medium',
        assignedAgent: 'MyNewAgent',
        dependencies: [],
        estimatedDuration: 30,
        status: 'idle',
      };

      const result = await agent.execute(task);

      expect(result.status).toBe('success');
      expect(result.metrics).toBeDefined();
      expect(result.metrics?.agentType).toBe('MyNewAgent');
    });
  });
});
```

### Test Coverage Requirements

- **Minimum coverage**: 80%
- **Critical paths**: 100% coverage
- **Error handling**: Must be tested

## 🔄 Pull Request Process

### Before Creating PR

1. **Ensure all tests pass**
   ```bash
   npm test
   npm run typecheck
   ```

2. **Update documentation**
   - README.md (if adding features)
   - Type definitions
   - JSDoc comments

3. **Follow commit conventions**
   - Conventional Commits format
   - Include Claude Code attribution

### Creating PR

```bash
# Push your branch
git push origin devin/20251008-your-feature

# Create draft PR
gh pr create \
  --title "feat(scope): description" \
  --body "$(cat <<'EOF'
## Summary
Brief description of changes

## Changes
- Change 1
- Change 2

## Test Results
✅ All tests passing
✅ TypeScript: 0 errors
✅ Coverage: 85%

## Checklist
- [x] Tests added/updated
- [x] Documentation updated
- [x] Type definitions updated
- [x] No breaking changes

Closes #123

---

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
EOF
)" \
  --draft
```

### PR Review Process

1. **Automated Checks**
   - TypeScript compilation
   - Test suite
   - Linting
   - Coverage report

2. **Code Review**
   - TechLead approval required
   - Address review comments
   - Re-request review after changes

3. **Merge**
   - Squash and merge (default)
   - Delete branch after merge

## 🎨 Style Guide

### TypeScript

```typescript
// ✅ Good: Strict types
interface UserData {
  id: string;
  name: string;
  email: string;
}

// ❌ Bad: Any types
interface UserData {
  data: any;
}

// ✅ Good: Explicit return types
async function fetchUser(id: string): Promise<UserData> {
  // ...
}

// ❌ Bad: Implicit return types
async function fetchUser(id: string) {
  // ...
}
```

### Naming Conventions

```typescript
// Classes: PascalCase
class CodeGenAgent extends BaseAgent {}

// Interfaces: PascalCase
interface AgentConfig {}

// Functions: camelCase
async function executeTask() {}

// Constants: UPPER_SNAKE_CASE
const MAX_RETRIES = 3;

// Private methods: camelCase with underscore prefix (optional)
private async _internalMethod() {}
```

### File Structure

```
agents/
├── agent-name/
│   ├── agent-name-agent.ts    # Main implementation
│   └── types.ts               # Agent-specific types (optional)
├── types/
│   └── index.ts               # Shared types
└── base-agent.ts              # Base class
```

### Comments

```typescript
/**
 * Execute the agent's main task
 *
 * @param task - The task to execute
 * @returns Agent execution result with metrics
 * @throws AgentError if execution fails
 */
async execute(task: Task): Promise<AgentResult> {
  // Implementation
}

// Single-line comments for brief explanations
const retry = 3; // Maximum retry attempts
```

## 📊 Quality Standards

### Code Quality

- **TypeScript strict mode**: Required
- **ESLint**: Must pass with 0 errors
- **Test coverage**: ≥80%
- **Quality score**: ≥80/100 (ReviewAgent)

### Performance

- **Agent execution**: <5 minutes (typical)
- **Memory usage**: <500MB per agent
- **Concurrent tasks**: 2-5 recommended

### Security

- **No hardcoded secrets**: Use environment variables
- **No eval()**: Forbidden
- **Input validation**: Always validate external input
- **Dependency scanning**: npm audit must pass

## 🐛 Reporting Issues

### Bug Reports

Use the Issue template:

```markdown
**Describe the bug**
Clear and concise description

**To Reproduce**
1. Step 1
2. Step 2

**Expected behavior**
What should happen

**Actual behavior**
What actually happened

**Environment**
- OS: macOS 14.0
- Node: v20.10.0
- npm: v10.2.0

**Logs**
Attach `.ai/logs/` files if relevant
```

### Feature Requests

```markdown
**Feature Description**
What feature do you want?

**Use Case**
Why is this needed?

**Proposed Solution**
How might this work?

**Alternatives Considered**
What other approaches were considered?
```

## 🎓 Learning Resources

- [docs/AGENT_OPERATIONS_MANUAL.md](docs/AGENT_OPERATIONS_MANUAL.md) - Complete agent guide
- [docs/AUTONOMOUS_WORKFLOW_INTEGRATION.md](docs/AUTONOMOUS_WORKFLOW_INTEGRATION.md) - Workflow integration
- [docs/REPOSITORY_OVERVIEW.md](docs/REPOSITORY_OVERVIEW.md) - Architecture overview
- [Organizational Design Principles](https://en.wikipedia.org/wiki/Organizational) - Management philosophy

## 💡 Tips

- **Start small**: Begin with documentation or test improvements
- **Ask questions**: Use GitHub Discussions
- **Follow patterns**: Look at existing agents for examples
- **Test thoroughly**: Write tests first (TDD recommended)
- **Document everything**: Future you will thank you

## 🙏 Recognition

Contributors are recognized in:
- README.md acknowledgments
- Git commit history
- Release notes

Significant contributions may earn you:
- Contributor badge
- Mention in documentation
- Invitation to maintainer team

---

Thank you for contributing to Autonomous Operations! 🤖

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>
