# Relay for Albert

Albert's server refuses calls made by web pages, and a key placed in a public site can be read by anyone. This small Cloudflare Worker solves both: it holds the key and only answers someone who knows your passphrase.

1. Create a new key in your Albert account. Do not reuse one you have pasted in a chat or a file.
2. Sign in to [Cloudflare](https://dash.cloudflare.com) (a free account is enough) and create a Worker.
3. Replace its code with [`worker.js`](worker.js) and deploy it.
4. In the Worker's settings, add two variables of type **Secret**: `ALBERT_KEY` (the key) and `COACH_PASS` (a long passphrase you choose).
5. In the app: Settings, Coach, Albert. Enter the Worker's address (`https://....workers.dev`) and the passphrase. Repeat step 5 on each device.

Default model: `openweight-medium` (Gemma 4 31B when tested in December 2026).

Albert is offered to State agents for experimentation. Check with the Albert team that this use is acceptable.
