/* Coach text from a language model. The model gets a complete dossier worked out by Stockfish and dossier.js,
   and its answer is checked: a sentence naming an impossible move or a piece that is not there is sent back once, then removed. */
var COACHES={site:{n:"Included",url:"",model:"",keys:""},mistral:{n:"Mistral",url:"https://api.mistral.ai/v1",model:"mistral-large-latest",keys:"https://console.mistral.ai/api-keys"},
 openrouter:{n:"OpenRouter",url:"https://openrouter.ai/api/v1",model:"mistralai/mistral-large",keys:"https://openrouter.ai/settings/keys"},
 groq:{n:"Groq",url:"https://api.groq.com/openai/v1",model:"llama-3.3-70b-versatile",keys:"https://console.groq.com/keys"},other:{n:"Other",url:"",model:"",keys:""}};
const RULES=r=>`You are an experienced chess coach talking to one student rated about ${r}. You receive a dossier computed by Stockfish. It is complete and correct: trust it over your own reading of the board, and never state anything about attacks, defenders, threats, pins or results that is not in it.
How to explain:
- Give cause and effect with concrete squares: what a move attacks, protects or opens, and what happens next.
- Choose the ONE idea that decides the position. Do not list everything.
- Talk about general principles (development, castling) only if the dossier shows they matter right now.
- Address the student as "you". The dossier says which side they play. If it does not, "you" is the side to move.
- Name moves in English notation exactly as in the dossier.
- Short, plain sentences. No headings, lists, markdown, dashes or praise.`;
const ASK={position:n=>`Explain this position in at most 90 words. First, the key fact on the board and why it matters. Then the best move for ${n} and what it achieves, following the engine line far enough to show the point. Then the most natural mistake to avoid, if the dossier gives one, and how it is punished.`,
 move:()=>`Comment on THE MOVE JUST PLAYED in at most 55 words. Say what was wrong or right with it, showing the concrete reply or line that proves it. If a better move is given, say what it would have achieved.`,
 game:()=>`In at most 100 words, tell the student what decided this game. Start with the turning point and its concrete reason. If two or more key moments share a cause, name that habit. End with one precise thing to check before each move next time. Do not mention accuracy figures.`,
 question:q=>`The student asks: "${q}". Answer that question directly in at most 90 words, in the language of the question, using the dossier. If the dossier cannot answer it, say so plainly.`};
class Coach{
 constructor(){this.k="chess-companion-coach";this.cache=new Map()}
 /* the site's own coach, when its server offers one, unless this browser chose another service or none */
 get cfg(){let c=null;try{c=JSON.parse(localStorage.getItem(this.k))}catch(e){}if(c&&c.p!=="site")return c.p==="off"?null:c;return this.site?{p:"site",n:"Included"}:null}
 set cfg(v){try{v?localStorage.setItem(this.k,JSON.stringify(v)):localStorage.removeItem(this.k)}catch(e){}}
 async say(messages,cfg=this.cfg,signal){
  const r=await fetch(cfg.url.replace(/\/+$/,"")+"/chat/completions",{method:"POST",signal,headers:{"Content-Type":"application/json",Authorization:"Bearer "+cfg.key},body:JSON.stringify({model:cfg.model,messages,temperature:.2,max_tokens:700})});
  if(!r.ok){const e=Error(r.status===401||r.status===403?"The key was refused.":r.status===429?"The service is busy or your quota is used up. Try again later.":r.status===404||r.status===400?"The service did not accept this model name.":"The service answered with error "+r.status+".");e.status=r.status;throw e}
  const j=await r.json(),t=j.choices&&j.choices[0]&&j.choices[0].message.content;return(typeof t==="string"?t:(t||[]).map(x=>x.text||"").join("")).trim()}
 async included(o,side,before,why){
  const r=await fetch(SERVER.replace(/\/+$/,"")+"/coach",{method:"POST",headers:{"Content-Type":"application/json","X-Device":this.device},body:JSON.stringify({kind:o.kind,q:o.q,side,rating:o.x.rating,facts:o.text||dossier(o.fen,o.x),before,why})});
  if(!r.ok)throw Error(r.status===429?"The coach has reached its limit for today. It is back tomorrow.":"The coach is not available right now.");return(await r.json()).text}
 tidy(t){return t.replace(/\s*[\u2014\u2013]\s*/g,", ").replace(/[*_`#]{1,3}(?=\S)|(?<=[\w.,!?)])[*_`]{1,3}/g,"").replace(/\u2026(?=[KQRBNOa-h])/g,"...").trim()}
 /* o: {kind, fen, x, q} for a position, a move or a question; a game brings its own text and list of known moves */
 async read(o){
  const id=[o.kind,o.fen,o.q||"",o.x.me||""].join("|");if(this.cache.has(id))return this.cache.get(id);const side=o.fen.split(" ")[1]==="b"?"Black":"White",k=o.k||known(o.fen,o.x);
  const site=this.cfg.p==="site",m=site?null:[{role:"system",content:RULES(o.x.rating)},{role:"user",content:(o.text||dossier(o.fen,o.x))+"\n\nTASK\n"+ASK[o.kind](o.kind==="question"?o.q:side)}];
  let t=this.tidy(site?await this.included(o,side):await this.say(m)),bad=wrong(t,k);
  if(bad.length){const why=bad.map(b=>b.why).join("; ");if(!site)m.push({role:"assistant",content:t},{role:"user",content:`Some statements do not match the dossier: ${why}. Rewrite the whole answer without these errors, same length.`});const t2=this.tidy(site?await this.included(o,side,t,why):await this.say(m));if(t2){t=t2;bad=wrong(t,k)}}
  for(const b of bad)t=t.replace(b.s,"").replace(/ {2,}/g," ").trim();if(!t)throw Error("The coach's answer did not match the position, so it was discarded.");
  this.cache.set(id,t);return t}
}
