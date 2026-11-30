# mobile-cc

Start, attach to, and send images into tmux + Claude Code sessions from your phone.
The UI is styled after Wanted Montage (montage.wanted.co.kr); token values come from `wanteddev/montage-web`.

## How it runs

- `server.py` (FastAPI) listens on `127.0.0.1:8420` only. It runs as the systemd user service `mobile-cc`.
- `tailscale serve` publishes it at `https://<machine>.<tailnet>.ts.net/`, reachable from your tailnet only.
- Every request goes through `tailscale whois`. Only devices logged in as the same Tailscale user as this PC get in.
- New sessions run `cswap run [N]` inside `tmux new-session`. When Claude exits, the session drops to a login shell.
- Uploads (📎, pasted images, Android share sheet) are saved to `~/inbox/`, and their paths go into your message.
  Claude Code reads them as image attachments.

## Using it

| Action | How |
|---|---|
| New session | "New session": pick a folder chip, a name, and an account (Claude auto, #1, #2, or a plain shell) |
| Type | Use the composer at the bottom (Korean IME works). ↑ sends the text and presses Enter. **Hold ↑** to insert without Enter. An empty ↑ is just Enter |
| Special keys | Key bar: Esc, ⇧Tab (mode switch), arrows, ⏎, Tab, ^C, 1/2/3 (permission prompts), /, ^O, ^R |
| Scroll back | Swipe down on the terminal (tmux copy mode). Tap the pill, or type anything, to return |
| Images | 📎, paste into the composer, or share from Gallery → "Claude tmux" (installed app only) |
| Copy text | ⋯ → Screen text |

## Ops

```sh
systemctl --user restart mobile-cc       # after editing server.py (static files need only a reload)
journalctl --user -u mobile-cc -f        # logs
tailscale serve status                   # check the HTTPS mapping
tailscale serve --https=443 off          # unpublish
```

Restarting the service never kills tmux sessions (`KillMode=process`).
Environment overrides: `MOBILE_CC_PORT`, `MOBILE_CC_HOST`, `MOBILE_CC_INBOX`.

## Android app

`android/` holds a small WebView wrapper (no Gradle). It adds in-app notifications, downloads from the Files view, and Tailscale auto-connect.

```sh
echo 'https://<machine>.<tailnet>.ts.net' > android/server.url   # gitignored
android/build.sh   # needs ~/Android/Sdk (build-tools 35, platform 35) and a JDK 17
```

The first build creates `android/release.keystore`. Keep it: later builds must be signed with the same key to install over the app.
