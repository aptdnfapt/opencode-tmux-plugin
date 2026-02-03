# opencode-tmux

OpenCode plugin that shows status in tmux window name.

## Status Icons

| Icon | Meaning |
|------|---------|
| `𝗢`  | idle - waiting for input |
| `▶`  | busy - processing |
| `!`  | needs permission |

When opencode exits, window name is restored.

## Install

Add to your opencode config:

```json
{
  "plugin": ["file:///path/to/opencode-tmux/src/index.ts"]
}
```

## Example

```
𝗢 myproject   <- idle
▶ myproject   <- thinking
! myproject   <- needs permission
myproject     <- opencode closed
```
