# Server

A Cloudflare Worker with a small database. It stores accounts by name, their devices and progress, pairs players for online games, and runs the AI coach on Cloudflare's own models. The free Cloudflare plan is enough, and there is no key or passphrase to enter.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/kilianrouge/chess-companion/tree/main/server)

1. Press the button and sign in to Cloudflare and GitHub. Cloudflare makes its own copy of this folder in your GitHub account, so the project needs a name that none of your repositories uses. Keep `chess-companion-server`, not `chess-companion`, which is already this repository. It also creates the database.
2. Wait for the build to finish.
3. Copy the address Cloudflare gives, ending in `.workers.dev`, into [`config.js`](../config.js) at the root of this repository, for example `var SERVER="https://chess-companion-server.example.workers.dev";`
4. In the app, enter your name in Settings. The coach needs nothing.

Limits set in `src/index.js`: 300 accounts, 20 devices per account, 80 coach answers a day per person and 380 in total. When they are used up, the app goes back to its own comments until the next day.

The coach model is Gemma 4 26B. Its instructions are fixed on the server, so the address cannot be used for anything else than chess comments.

Online games (`src/play.js`): two people searching at the same time are paired. The server keeps the clocks, checks every move, and never tells a player who the other one is. Finished games are deleted from the server after a day; each player keeps their own copy in the app.
