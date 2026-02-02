import type { Plugin } from "@opencode-ai/plugin"

const ICONS = {
  idle: "𝗢",   // bold O = opencode waiting
  busy: "▶",   // running/thinking
}

export const TmuxStatusPlugin: Plugin = async ({ $ }) => {
  let windowIndex: string | null = null
  let originalName: string | null = null

  // Get current window index and name
  try {
    windowIndex = (await $`tmux display-message -p '#I'`.text()).trim()
    let name = (await $`tmux display-message -p '#W'`.text()).trim()
    // Strip existing icons if opencode crashed/restarted
    originalName = name.replace(/^[𝗢▶]\s*/, "")
  } catch {
    console.log("[opencode-tmux] Not in tmux, plugin disabled")
    return {}
  }

  const setName = async (icon: string | null) => {
    if (!windowIndex || !originalName) return
    try {
      // null = restore original (opencode exiting)
      const name = icon ? `${icon} ${originalName}` : originalName
      await $`tmux rename-window -t :${windowIndex} ${name}`.quiet()
    } catch {}
  }

  // Set initial state as idle
  await setName(ICONS.idle)

  return {
    event: async ({ event }) => {
      // Handle idle/busy status
      if (event.type === "session.status") {
        const status = event.properties?.status as { type: string } | undefined
        const icon = status?.type === "idle" ? ICONS.idle : ICONS.busy
        await setName(icon)
      }
      
      // Handle opencode exit - restore original window name
      if (event.type === "server.instance.disposed") {
        await setName(null)
      }
    },
  }
}

export default TmuxStatusPlugin
