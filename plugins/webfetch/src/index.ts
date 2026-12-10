import { Plugin } from "@opencode/plugin"
import { BrowserWorkerManager } from "./BrowserWorkerManager.js"

const DEFAULT_TIMEOUT = 30_000
const MAX_TIMEOUT = 120_000

let globalWorkerManager: BrowserWorkerManager | null = null

function getManager(): BrowserWorkerManager {
  if (!globalWorkerManager) {
    globalWorkerManager = new BrowserWorkerManager({ logger: console })
  }
  return globalWorkerManager
}

export default Plugin.define({
  id: "webfetch",
  async setup(ctx) {
    await ctx.tool.transform((editor) => {
      editor.add({
        name: "webfetch",
        description:
          "Fetch a webpage's main content in markdown using a real browser. Handles JavaScript-heavy pages; a non-URL string is turned into a Google search.",
        input: {
          type: "object",
          properties: {
            url: {
              type: "string",
              description: "The URL to fetch, or a search query if not a URL.",
            },
            timeout: {
              type: "number",
              description: "Timeout in seconds (default 30, max 120).",
            },
          },
          required: ["url"],
          additionalProperties: false,
        },
        execute: async (input, context) => {
          const manager = getManager()
          const timeoutMs = Math.min(
            (input.timeout ?? DEFAULT_TIMEOUT / 1000) * 1000,
            MAX_TIMEOUT,
          )

          const abortHandler = () => {
            manager.dispose().catch(() => undefined)
          }
          context.signal.addEventListener("abort", abortHandler, { once: true })

          try {
            let targetUrl: string = input.url
            // If it's not a valid URL (e.g. just a string query), convert to Google search
            if (!/^https?:\/\//i.test(targetUrl)) {
              targetUrl = `https://www.google.com/search?q=${encodeURIComponent(targetUrl)}`
            }

            const markdownResult = await manager.sendRequest({
              type: "fetch",
              url: targetUrl,
              timeout: timeoutMs,
            })

            return { content: markdownResult }
          } finally {
            context.signal.removeEventListener("abort", abortHandler)
          }
        },
      })
    })

    return async () => {
      await globalWorkerManager?.dispose().catch(() => undefined)
      globalWorkerManager = null
    }
  },
})
