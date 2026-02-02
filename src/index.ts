import type { Plugin } from "@opencode-ai/plugin"

const ICONS = {
  idle: "𝗢",   // bold O = opencode waiting
  busy: "▶",   // running/thinking
  permission: "!", // needs user permission
}

export const TmuxStatusPlugin: Plugin = async ({ $ }) => {
  let windowIndex: string | null = null
  let originalName: string | null = null
  let currentStatus: "idle" | "busy" = "idle"
  let needsPermission = false

  // Get current window index and name
  try {
    windowIndex = (await $`tmux display-message -p '#I'`.text()).trim()
    let name = (await $`tmux display-message -p '#W'`.text()).trim()
    // Strip existing icons if opencode crashed/restarted
    originalName = name.replace(/^[𝗢▶!]\s*/, "")
  } catch {
    return {}
  }

  const updateName = async () => {
    if (!windowIndex || !originalName) return
    try {
      // ! takes priority when permission needed
      let icon: string
      if (needsPermission) {
        icon = ICONS.permission
      } else {
        icon = currentStatus === "idle" ? ICONS.idle : ICONS.busy
      }
      const name = `${icon} ${originalName}`
      await $`tmux rename-window -t :${windowIndex} ${name}`.quiet()
    } catch {}
  }

  const setName = async (icon: string | null) => {
    if (!windowIndex || !originalName) return
    try {
      const name = icon ? `${icon} ${originalName}` : originalName
      await $`tmux rename-window -t :${windowIndex} ${name}`.quiet()
    } catch {}
  }

  // Set initial state as idle
  await updateName()

  return {
    event: async ({ event }) => {
      // Handle idle/busy status - skip if waiting for permission
      if (event.type === "session.status" && !needsPermission) {
        const status = event.properties?.status as { type: string } | undefined
        currentStatus = status?.type === "idle" ? "idle" : "busy"
        await updateName()
      }
      
      // Handle permission request - show !
      if (event.type === "permission.asked") {
        needsPermission = true
        await updateName()
      }
      
      // Handle permission reply - clear !
      if (event.type === "permission.replied") {
        needsPermission = false
        await updateName()
      }
      
      // Handle opencode exit - restore original window name
      if (event.type === "server.instance.disposed") {
        await setName(null)
      }
    },
  }
}

export default TmuxStatusPlugin
