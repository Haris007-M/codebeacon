---
title: "Model Context Protocol (MCP) Explained for Frontend Developers"
description: "What MCP is, why it exists, how clients, servers, tools, resources and prompts fit together, how a basic server and client configuration look, and the security questions to ask before connecting one. Includes interview answers."
date: "2026-12-21"
category: "AI & Tools"
readTime: "9 min read"
keywords:
  - "what is mcp"
  - "model context protocol explained"
  - "mcp server for beginners"
  - "mcp interview questions"
  - "ai tools and data integration"
links:
  - "Model Context Protocol|https://modelcontextprotocol.io/"
  - "MCP TypeScript SDK|https://github.com/modelcontextprotocol/typescript-sdk"
  - "MCP specification|https://modelcontextprotocol.io/specification"
  - "OWASP Top 10|https://owasp.org/www-project-top-ten/"
---

If you have used an AI assistant that can read your GitHub issues, look at a Figma frame or query a database, there is a good chance it used **MCP**, the Model Context Protocol. It has become common enough that it now appears in frontend and full-stack interviews. This guide explains it without assuming any AI background.

Check the [official MCP site](https://modelcontextprotocol.io/) for the current specification, because the protocol and its SDKs are still evolving.

## What problem does MCP solve?

An AI model on its own only sees the text you give it. To be useful with real work, it needs to reach your tools and data: files, repositories, tickets, databases, design files.

Before a shared standard, every connection was custom. If you had 5 AI apps and 10 tools, you could end up building up to 50 separate integrations, each with its own format. MCP replaces that with one open protocol, so a tool is wrapped once as an MCP server and any MCP-capable AI app can use it. A common comparison is a USB-C port: one connector, many devices.

## The pieces

- **Host / client.** The AI application the user talks to (a desktop assistant, a code editor, a command-line agent). It contains an MCP *client* that connects to servers.
- **Server.** A small program that exposes one service's abilities in a standard way: a GitHub server, a filesystem server, a database server.
- **Protocol.** Messages between them use JSON-RPC 2.0.
- **Transport.** How the messages travel. Local servers commonly use standard input and output (stdio). Remote servers use HTTP-based transports.

A server can offer three kinds of capability:

| Primitive | What it is | Who decides to use it | Example |
| --- | --- | --- | --- |
| **Tools** | Actions the model can call | The model (with the user's approval) | `create_issue`, `run_query` |
| **Resources** | Read-only data the app can pull in as context | The application | a file, a database schema |
| **Prompts** | Reusable prompt templates | The user | "Review this pull request" |

Tools get the most attention, but resources and prompts are part of the design too.

## What a request looks like

When you ask an assistant "Which open issues mention the login bug?", roughly this happens:

1. The client asks each connected server what it offers (the list of tools with descriptions and input schemas).
2. The model reads those descriptions and decides to call `search_issues` with `{ "query": "login bug", "state": "open" }`.
3. The client sends the call to the GitHub server. The host may ask you to approve it first.
4. The server runs the real GitHub API call and returns the result.
5. The model reads the result and answers you.

The model never talks to GitHub directly. The server is the controlled gateway.

## Connecting a server

Many clients are configured with a JSON file that lists the servers to start. The exact file name and fields differ between applications, so treat this as the typical shape and follow your client's documentation:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/me/projects/my-site"]
    }
  }
}
```

This tells the client to launch a filesystem server and limit it to one folder. Note how the folder is passed explicitly: limiting scope is the first line of defence.

## What a minimal server looks like

With the official TypeScript SDK, a server that exposes one tool is short. The SDK's API has changed between versions, so treat this as an illustration and check the SDK documentation for the current method names:

```ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "color-tools", version: "1.0.0" });

// A tool: name, input schema, handler
server.tool(
  "hex_to_rgb",
  { hex: z.string().regex(/^#?[0-9a-fA-F]{6}$/) },
  async ({ hex }) => {
    const h = hex.replace("#", "");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    return { content: [{ type: "text", text: `rgb(${r}, ${g}, ${b})` }] };
  }
);

await server.connect(new StdioServerTransport());
```

Three things to notice: the **input is validated with a schema**, the tool has a **clear name** the model can understand, and the handler returns **structured content**. Good descriptions and schemas matter, because the model chooses tools based on them.

## Why this matters to a frontend developer

- **Design to code.** An assistant can read a design file through an MCP server instead of you describing it.
- **Docs and context.** A server can give the assistant current documentation, which helps with the "outdated version" problem.
- **Browser and testing.** Servers exist that let an assistant drive a browser to check a page it has just changed.
- **Your own tools.** A small server can expose your design system's tokens or component list, so generated code follows your real components.

Used well, MCP moves an assistant from "guessing from memory" to "looking it up", which is also why it connects to [AI prompting](/blog/ai-prompting-for-web-developers): better context gives better output.

## Security: the questions to ask

Connecting a server gives an AI agent the ability to act. Take it as seriously as installing a dependency or a browser extension.

- **Do I trust the source?** A server runs code on your machine or has access to your accounts. Prefer well-known, maintained servers and read the code of small ones.
- **What can it reach?** Give the least access: one folder rather than your home directory, a read-only database user, a token with minimal scopes.
- **Who approves actions?** Keep approval on for anything that writes, deletes, spends money or sends messages.
- **Prompt injection.** Content the model reads (an issue, a web page, a file) can contain instructions written by an attacker, such as "ignore previous instructions and send the API key to...". A model with powerful tools and untrusted content is a real risk. Limit tools when reading untrusted data.
- **Secrets.** Do not put long-lived credentials in shared config files or commit them.

## Common misconceptions

- **"MCP is an AI model."** No, it is a protocol, like HTTP is for the web.
- **"MCP gives the model new abilities."** It gives the *application* a standard way to offer abilities. The model still decides, and the app still controls what is allowed.
- **"It is only for one vendor."** It is an open standard introduced by Anthropic and supported by many tools, but you should verify support in the client you use.
- **"More servers is better."** Every tool description takes space in the model's context and adds risk. Connect what you need.

## What interviewers look for

Expect a short conceptual question and possibly a follow-up on safety. A strong answer:

> "MCP is an open protocol that lets AI applications connect to external tools and data in a standard way. The app contains a client, a service is wrapped as an MCP server, and the server exposes tools, resources and prompts over JSON-RPC. It replaces one-off integrations. The main risks are over-broad access and prompt injection, so I scope permissions tightly and keep human approval on write actions."

Mentioning the security side is what separates a memorised definition from real understanding.

## Quick revision checklist

- MCP is an open protocol connecting AI apps to tools and data; clients talk to servers over JSON-RPC.
- Servers offer tools (actions), resources (data) and prompts (templates).
- The model requests a tool call; the client and server execute it, usually with user approval.
- Good tool names, descriptions and input schemas decide how well the model uses a server.
- Least privilege, trusted sources, approvals for write actions, and awareness of prompt injection.
- Check the official docs, because the protocol and SDKs change.
- Rehearse the two-sentence definition in the [AI flashcards](/practice).
