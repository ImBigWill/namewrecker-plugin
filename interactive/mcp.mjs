// A small MCP server with no dependencies. It covers what Namewrecker uses: tools, one resource and stdio.
import {createInterface} from "node:readline";

const PROTOCOLS = ["2025-11-25","2025-06-18","2025-03-26","2024-11-05","2024-10-07"];
const fail = (code, message) => Object.assign(Error(message), {code});

// Check a value against the JSON Schema keywords the tools use. Returns a cleaned copy.
// Text with a minimum length is trimmed first. Unknown fields are dropped, or refused where the schema says so.
export function clean(schema, value, path = "input") {
  const need = (ok, problem) => { if (!ok) throw Error(path+" "+problem); };
  if (schema.type === "object") {
    need(value && typeof value === "object" && !Array.isArray(value), "must be an object");
    if (schema.additionalProperties === false)
      for (const key of Object.keys(value)) need(Object.hasOwn(schema.properties, key), "has an unknown field: "+key.slice(0,80));
    const out = {};
    for (const [key, field] of Object.entries(schema.properties)) {
      if (Object.hasOwn(value, key) && value[key] !== undefined) out[key] = clean(field, value[key], path+"."+key);
      else need(!schema.required?.includes(key), "is missing "+key);
    }
    return out;
  }
  if (schema.type === "array") {
    need(Array.isArray(value), "must be a list");
    need(value.length >= (schema.minItems ?? 0), "needs at least "+schema.minItems+" items");
    need(value.length <= (schema.maxItems ?? Infinity), "allows at most "+schema.maxItems+" items");
    return value.map((item, i) => clean(schema.items, item, path+"["+i+"]"));
  }
  if (schema.type === "integer") {
    need(Number.isSafeInteger(value), "must be a whole number");
    need(value >= schema.minimum && value <= schema.maximum, "must be from "+schema.minimum+" to "+schema.maximum);
    return value;
  }
  if (schema.type !== "string") throw Error("Unsupported schema type at "+path);
  need(typeof value === "string", "must be text");
  if (schema.enum) {
    need(schema.enum.includes(value), "must be one of: "+schema.enum.join(", "));
    return value;
  }
  const text = schema.minLength ? value.trim() : value;
  need(text.length >= (schema.minLength ?? 0), "is empty");
  need(text.length <= (schema.maxLength ?? Infinity), "is longer than "+schema.maxLength+" characters");
  need(!schema.pattern || new RegExp(schema.pattern).test(text), "contains characters that are not allowed");
  return text;
}

export class Server {
  #info; #instructions; #transport;
  #tools = new Map();
  #resources = new Map();
  constructor(info, {instructions} = {}) {
    this.#info = info;
    this.#instructions = instructions;
  }
  registerTool(name, definition, run) {
    this.#tools.set(name, {definition:{name, ...definition}, run});
  }
  registerResource(definition, read) {
    this.#resources.set(definition.uri, {definition, read});
  }
  async #call({name, arguments:args = {}} = {}) {
    const tool = this.#tools.get(name);
    try {
      if (!tool) throw Error("Tool "+name+" not found");
      return await tool.run(clean(tool.definition.inputSchema, args));
    } catch (error) {
      // Report the problem as a tool result so the assistant can correct its input.
      return {isError:true, content:[{type:"text", text:"Invalid request. "+error.message}]};
    }
  }
  async #answer(method, params) {
    switch (method) {
      case "initialize": return {
        protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
        capabilities: {tools:{}, resources:{}},
        serverInfo: this.#info,
        ...(this.#instructions && {instructions:this.#instructions})
      };
      case "ping": return {};
      case "tools/list": return {tools:[...this.#tools.values()].map(t => t.definition)};
      case "tools/call": return this.#call(params);
      case "resources/list": return {resources:[...this.#resources.values()].map(r => r.definition)};
      case "resources/templates/list": return {resourceTemplates:[]};
      case "resources/read": {
        const resource = this.#resources.get(params?.uri);
        if (!resource) throw fail(-32602, "Resource not found");
        return {contents:[await resource.read()]};
      }
      default: throw fail(-32601, "Method not found");
    }
  }
  async connect(transport) {
    this.#transport = transport;
    transport.onmessage = async message => {
      // Notifications have no id and need no reply. This server sends no requests, so it ignores responses.
      if (message?.id === undefined || typeof message.method !== "string") return;
      const reply = {jsonrpc:"2.0", id:message.id};
      try {
        reply.result = await this.#answer(message.method, message.params);
      } catch (error) {
        reply.error = {code:error.code ?? -32603, message:error.message};
      }
      await transport.send(reply);
    };
    await transport.start();
  }
  async close() {
    await this.#transport?.close();
  }
}

// One JSON message per line, in on stdin and out on stdout.
export function stdio() {
  const lines = createInterface({input:process.stdin, crlfDelay:Infinity});
  process.stdout.on("error", () => process.exit(0)); // The assistant closed the connection.
  return {
    async start() {
      lines.on("line", line => {
        let message;
        try { message = JSON.parse(line); } catch { return; }
        this.onmessage(message);
      });
    },
    async send(message) { process.stdout.write(JSON.stringify(message)+"\n"); },
    async close() { lines.close(); }
  };
}
