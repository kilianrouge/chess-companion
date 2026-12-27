# Server

A Cloudflare Worker with a small database. It stores accounts by name, their devices and progress, and passes coach requests to Albert, which does not accept calls from web pages. The free Cloudflare plan is enough.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/kilianrouge/chess-companion/tree/main/server)

1. Press the button and sign in to Cloudflare and GitHub. Cloudflare makes its own copy of this folder in your GitHub account, so the project needs a name that none of your repositories uses. Keep `chess-companion-server`, not `chess-companion`, which is already this repository. It also creates the database.
2. Fill in two secrets:
   - `ALBERT_KEY`: a **new** Albert key, never one that was pasted in a chat or a file. Enter `none` to leave the coach off.
   - `COACH_PASS`: a long passphrase you choose. It protects your Albert quota.
3. Copy the address Cloudflare gives, ending in `.workers.dev`, into [`config.js`](../config.js) at the root of this repository, for example `var SERVER="https://chess-companion-server.example.workers.dev";`
4. In the app, enter your name in Settings. For the coach, open Settings, AI coach, Albert, and enter the passphrase once per device.

Limits set in `src/index.js`: 300 accounts, 20 devices per account, calls accepted only from the site's own address.

Albert is offered to State agents for experimentation. Check with the Albert team that this use is acceptable.
