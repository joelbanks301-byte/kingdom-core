
/**
 * KINGDOM CORE — JARVIS BRAIN
 * Stage 1: Core foundation
 * No secrets or automatic external actions.
 */

export class JarvisBrain {
  constructor(options = {}) {
    this.name = "KINGDOM CORE JARVIS";
    this.version = "0.1.0";

    this.model = options.model || null;
    this.memory = options.memory || null;

    this.tools = new Map();
    this.conversation = [];

    this.security = {
      requireToolApproval: true,
      allowUnknownTools: false,
      maxMessageLength: 10000
    };
  }

  // SECURITY: Validate incoming messages.
  validateMessage(message) {
    if (typeof message !== "string") {
      throw new Error("Message must be text.");
    }

    const clean = message.trim();

    if (!clean) {
      throw new Error("Message cannot be empty.");
    }

    if (clean.length > this.security.maxMessageLength) {
      throw new Error("Message is too long.");
    }

    return clean;
  }

  // CONVERSATION: Store conversation history.
  addMessage(role, content) {
    if (!["user", "assistant"].includes(role)) {
      throw new Error("Invalid conversation role.");
    }

    const message = {
      role,
      content,
      timestamp: new Date().toISOString()
    };

    this.conversation.push(message);
    return message;
  }

  getConversation() {
    return [...this.conversation];
  }

  clearConversation() {
    this.conversation = [];
  }

  // MEMORY: Connect an approved memory provider.
  async remember(key, value) {
    if (!this.memory?.save) {
      throw new Error("Memory provider is not connected.");
    }

    return this.memory.save(key, value);
  }

  async recall(key) {
    if (!this.memory?.get) {
      throw new Error("Memory provider is not connected.");
    }

    return this.memory.get(key);
  }

  // REASONING: Request an answer from the AI model.
  async think(message) {
    const input = this.validateMessage(message);

    if (!this.model?.generate) {
      throw new Error("AI model is not connected yet.");
    }

    const response = await this.model.generate({
      system: `
You are ${this.name}, the AI assistant
of KINGDOM CORE.

Be accurate, helpful and honest.
Break complex tasks into practical steps.
Protect private information.
Never claim an action succeeded unless verified.
Never expose passwords, API keys or secrets.
Ask permission before external actions.
Provide concise explanations rather than private
internal reasoning.
`,
      messages: [
        ...this.getConversation(),
        { role: "user", content: input }
      ]
    });

    if (typeof response !== "string" || !response.trim()) {
      throw new Error("The AI returned no valid response.");
    }

    this.addMessage("user", input);
    this.addMessage("assistant", response);

    return response;
  }

  // PLANNING: Organize tasks into actionable steps.
  createPlan(goal) {
    const cleanGoal = this.validateMessage(goal);

    return {
      goal: cleanGoal,
      status: "planned",
      steps: [
        "Understand the objective.",
        "Identify required resources.",
        "Break the objective into tasks.",
        "Check risks and permissions.",
        "Execute approved tasks.",
        "Verify the results."
      ],
      createdAt: new Date().toISOString()
    };
  }

  // TOOLS: Register trusted tools.
  registerTool(name, handler, options = {}) {
    if (
      typeof name !== "string" ||
      typeof handler !== "function"
    ) {
      throw new Error("Invalid tool registration.");
    }

    this.tools.set(name, {
      handler,
      requiresApproval: options.requiresApproval !== false
    });

    return true;
  }

  // SECURITY: Require approval before protected actions.
  async useTool(name, args = {}) {
    const tool = this.tools.get(name);

    if (!tool && !this.security.allowUnknownTools) {
      throw new Error("Unknown tool blocked.");
    }

    if (!tool) {
      throw new Error("Tool is not registered.");
    }

    if (
      this.security.requireToolApproval &&
      tool.requiresApproval
    ) {
      return {
        status: "approval_required",
        tool: name,
        message: "User approval is required."
      };
    }

    return tool.handler(args);
  }

  // Execute only after explicit user approval.
  async approveTool(name, args = {}) {
    const tool = this.tools.get(name);

    if (!tool) {
      throw new Error("Unknown tool.");
    }

    return tool.handler(args);
  }

  // SYSTEM STATUS
  getStatus() {
    return {
      name: this.name,
      version: this.version,
      conversation: this.conversation.length,
      memoryConnected: Boolean(this.memory),
      modelConnected: Boolean(this.model),
      registeredTools: [...this.tools.keys()],
      security: { ...this.security },
      status: "CORE INITIALIZED"
    };
  }
}

// Initialize the JARVIS Brain.
export const JARVIS = new JarvisBrain();

export default JARVIS;
