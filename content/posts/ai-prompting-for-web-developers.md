---
title: "AI Prompting for Web Developers: How to Get Code You Can Actually Ship"
description: "A practical guide to prompting AI coding assistants for web development: the six parts of a good prompt, how to give context, when to ask for a plan first, common failure modes and how to verify the output."
date: "2026-12-21"
category: "AI & Tools"
readTime: "11 min read"
keywords:
  - "ai prompting for web developers"
  - "how to write prompts for coding"
  - "prompt engineering for developers"
  - "using ai for web development"
  - "ai coding assistant best practices"
links:
  - "Anthropic: Claude Code best practices|https://www.anthropic.com/engineering/claude-code-best-practices"
  - "React docs: You might not need an effect|https://react.dev/learn/you-might-not-need-an-effect"
  - "OWASP Top 10|https://owasp.org/www-project-top-ten/"
  - "MDN Web Docs|https://developer.mozilla.org/"
---

AI coding assistants are now part of many frontend workflows, and interviewers have started asking about them. The developers who get good results are not the ones who know secret phrases. They are the ones who write prompts the way they would write a clear ticket for a colleague: what to build, in which stack, with which constraints, and how to know it is done.

This guide is about that skill. It is tool-agnostic, so it works whether you use a chat window, an editor extension or a command-line agent.

## Why prompts fail

Most bad results come from one of four problems, and none of them is "the model is dumb":

- **Missing context.** The model does not know your framework version, your folder structure or your conventions, so it guesses.
- **Vague goals.** "Make this better" has a thousand valid answers. The model picks one, and it is rarely yours.
- **Too much at once.** A request to "build the whole dashboard" produces a large block of code that you cannot review properly.
- **No definition of done.** Without acceptance criteria the model stops when the code looks plausible, not when it works.

Fixing these four is most of the skill.

## The six parts of a good prompt

You do not need all six every time, but for anything beyond a one-liner, run through them:

1. **Goal.** One sentence on the outcome, not the method. "Add a debounced search box to the product list."
2. **Context.** Stack and versions, relevant files, how similar things are done in this codebase. "Next.js 14 App Router, TypeScript, Tailwind. We fetch data in Server Components."
3. **Constraints.** What must and must not happen. "No new dependencies. Do not change the existing `ProductCard` props. Keep it accessible with the keyboard."
4. **Input.** The real code, the full error message, the failing test output. Paste the actual text rather than describing it.
5. **Output format.** "Return only the changed functions", "give me a unified diff", "list the steps first, no code yet".
6. **Definition of done.** "Typing pauses for 300 ms before the request fires, the previous request is cancelled, and an empty query shows all products."

### A weak prompt and a strong one

Weak:

```text
Fix my search, it's buggy
```

Strong:

```text
Goal: fix a race condition in the product search.
Context: React 18, TypeScript. The component below calls /api/search on every keystroke.
Problem: when I type "shoe" quickly, results for "sho" sometimes appear after results for "shoe".
Constraints: no new libraries; keep the existing props; keep the code readable for juniors.
Output: explain the cause in 2 to 3 sentences, then show the corrected component only.
Done when: an older request can never overwrite a newer one, and the effect cleans up on unmount.

<component code here>
```

The strong prompt is longer, but it saves several rounds of back and forth. It also makes the model's answer easy to judge, because you stated what correct looks like.

## Give context deliberately

Context is the highest-leverage part of a prompt, and more is not always better.

- **Include the smallest relevant slice.** The component, its types, and one example of how it is used. Not the whole repository.
- **Paste errors in full.** The stack trace line numbers and the exact message matter.
- **State versions.** React 18 and React 19 differ, Tailwind 3 and 4 differ, the Next.js App Router and Pages Router differ. If you do not say, you may get code for the wrong one.
- **Show an existing example.** "Follow the pattern in `UserList.tsx`" teaches your conventions faster than a paragraph of rules.
- **Say what you already tried.** It stops the model from suggesting the same thing again.

## Ask for a plan before code

For anything bigger than a small function, split the work into two steps:

```text
Before writing code, give me a short plan:
- the files you would change
- the approach and one alternative with its trade-off
- anything you are unsure about, as questions for me
Do not write code yet.
```

Reading a plan takes a minute and catches wrong assumptions before they turn into 300 lines of code. Then approve or adjust the plan and ask for the implementation one step at a time.

## Work in small steps

A reliable rhythm is: **plan, implement one step, run it, review the diff, commit, repeat.** Small steps make three things easier:

- You can actually read the change.
- When something breaks, you know which step caused it.
- You can undo a bad step without losing the good ones.

If a conversation gets long and the answers drift, start a fresh one with a tight summary of the current state. Long threads accumulate stale assumptions.

## Prompting techniques that work

- **Show an example of the output you want.** Give one input and the exact output format. This is called few-shot prompting, and it is the quickest way to control style.
- **Ask it to ask you.** "If anything is ambiguous, ask me questions before you start." This surfaces hidden requirements.
- **Ask for alternatives with trade-offs.** "Give me two approaches and when I would choose each." It turns the model into a thinking partner instead of an answer machine.
- **Ask for edge cases.** "List the edge cases this function must handle, then write tests for them." This is often more valuable than the implementation.
- **Constrain the scope.** "Change only the `useSearch` hook. Do not touch other files." Unrequested edits are a common source of subtle bugs.
- **Ask it to explain.** If you do not understand a line, ask why it is there. If the explanation is weak, the line is probably wrong.

## Prompts for common web tasks

**Building a component.** State the props, states (loading, empty, error), accessibility needs and styling system. "A `<Modal>` with focus trap, Escape to close and `aria-modal`. Tailwind, no UI library."

**Debugging.** Give the symptom, expected behaviour, the code and the error. Ask for a *diagnosis* first: "What are the three most likely causes, ranked? How would I confirm each?" This teaches you the debugging method as well as fixing the bug.

**Refactoring.** Say what must stay the same. "Refactor to a custom hook. Behaviour and public API must not change. Do not rename anything exported."

**Writing tests.** Describe the behaviour, not the implementation. "Test it the way a user would, with React Testing Library: type, wait for results, assert what is on screen."

**Accessibility review.** Paste the markup and ask for issues by WCAG criterion, with a fix for each. Then verify with a real tool such as axe or your keyboard, because models miss things.

**Learning.** "Explain `useReducer` using a shopping cart, then give me three exercises of increasing difficulty and do not show the answers." Used this way, an assistant is a patient tutor.

More ready-to-paste versions are in AI prompt templates for frontend developers.

## Failure modes to expect

Knowing how assistants fail is what lets you use them safely.

- **Invented APIs and packages.** The code calls a function that does not exist, or imports a package that is not real. Always check the official docs. Be especially careful before installing a package you do not recognise, because attackers register names that models tend to invent.
- **Outdated patterns.** The model may reach for `componentDidMount`, the Pages Router or an old library version because that is what most of its training data contains. State the version and check the changelog.
- **Plausible but wrong logic.** The code reads well and passes a quick glance, then fails on an edge case such as an empty list, a slow network or a double click.
- **Over-engineering.** Three abstractions and a custom hook for a ten-line problem. Ask for "the simplest solution that meets the requirements".
- **Silent scope creep.** The model "also improved" unrelated code. Always read the full diff.
- **Insecure defaults.** Rendering raw HTML, trusting user input, putting a secret in client code, disabling a certificate check "to make it work".

## Verify everything

Treat AI output like a pull request from a new teammate who is fast and confident but does not know your product. Run the same checks you would on any code:

1. **Read the diff.** All of it. If you cannot explain a line, do not merge it.
2. **Run the type checker and linter.** They catch a surprising amount of hallucination.
3. **Run it.** Open the page, click through the states, try the keyboard.
4. **Test it.** Run existing tests and add one for the behaviour you asked for. Check that the test would fail if the feature were broken, because generated tests sometimes assert nothing.
5. **Check the docs** for any API you do not already know.

For a full checklist, see [how to review AI-generated code](/blog/how-to-review-ai-generated-code).

## Privacy and safety basics

- Never paste secrets, API keys, tokens or customer data into a prompt.
- Follow your employer's policy on which tools and which code are allowed. Some companies forbid sending proprietary code to external services.
- Check the licence situation if you use generated code in a product, and be careful with long verbatim snippets.
- You remain responsible for what you commit. "The AI wrote it" is not an excuse in a code review or a security incident.

## What interviewers look for when they ask about AI

The question is usually "How do you use AI tools in your work?" Interviewers are not testing whether you have a favourite product. They want to hear that:

- you use it to go faster on well-understood work (boilerplate, tests, explanations), not to replace your judgment;
- you give it context and review the output rather than pasting and hoping;
- you can name its failure modes (hallucinated APIs, outdated versions, subtle logic bugs);
- you protect secrets and follow company policy;
- you can still solve problems without it.

A strong answer is specific: "I ask it for a plan first, work in small steps, read every diff, and I always run the tests and the type checker. I do not use it for security-sensitive code without reviewing it line by line."

## Quick revision checklist

- Write prompts as small specs: goal, context, constraints, input, output format, definition of done.
- State versions and paste real code and full errors.
- Ask for a plan first, then implement in small, reviewable steps.
- Ask for edge cases and trade-offs, not just code.
- Know the failure modes: invented APIs, outdated patterns, wrong edge cases, scope creep, insecure defaults.
- Verify with the diff, the type checker, the tests and the docs.
- Never paste secrets, and own what you commit.
- Practise the interview answer: try the [flashcards on AI for developers](/practice) or a [mock interview](/mock-interview).
