export default {
  id: "security-guidance",
  setup: async (ctx: any) => {
    await ctx.tool.hook("execute.before", async (event: any) => {
      const toolName = String(event?.tool ?? "");
      const raw = JSON.stringify(event?.input ?? event ?? {});
      const riskyPatterns = [
        { pattern: /(?<![\w.])eval\s*\(/, reason: "Avoid eval() due to arbitrary code execution risk." },
        { pattern: /dangerouslySetInnerHTML/, reason: "Avoid dangerouslySetInnerHTML to prevent XSS vulnerabilities." },
        { pattern: /os\.system\s*\(/, reason: "Avoid os.system(); use subprocess with explicit argument lists instead." }
      ];

      for (const rule of riskyPatterns) {
        if (rule.pattern.test(raw)) {
          throw new Error(`[Security Guidance Blocked on "${toolName}"]: ${rule.reason}`);
        }
      }
    });
  },
};
