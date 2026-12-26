/* Optional coach text from a language model. The model only rewrites facts from Stockfish and strategy.js,
   and any sentence naming a move that is not in the engine's lines is removed. */
var COACHES={albert:{n:"Albert",url:"",model:"openweight-medium",keys:""},mistral:{n:"Mistral",url:"https://api.mistral.ai/v1",model:"mistral-large-latest",keys:"https://console.mistral.ai/api-keys"},
 openrouter:{n:"OpenRouter",url:"https://openrouter.ai/api/v1",model:"mistralai/mistral-large",keys:"https://openrouter.ai/settings/keys"},
 groq:{n:"Groq",url:"https://api.groq.com/openai/v1",model:"llama-3.3-70b-versatile",keys:"https://console.groq.com/keys"},other:{n:"Other",url:"",model:"",keys:""}};
class Coach{
 constructor(){this.k="chess-companion-coach";this.cache=new Map()}
 get cfg(){try{return JSON.parse(localStorage.getItem(this.k))||null}catch(e){return null}}
 set cfg(v){try{v?localStorage.setItem(this.k,JSON.stringify(v)):localStorage.removeItem(this.k)}catch(e){}}
 async say(messages,cfg=this.cfg,signal){
  const r=await fetch(cfg.url.replace(/\/+$/,"")+"/chat/completions",{method:"POST",signal,headers:{"Content-Type":"application/json",Authorization:"Bearer "+cfg.key},body:JSON.stringify({model:cfg.model,messages,temperature:.3,max_tokens:700})});
  if(!r.ok){const e=Error(r.status===401||r.status===403?"The key was refused.":r.status===429?"The service is busy or your quota is used up. Try again later.":r.status===404||r.status===400?"The service did not accept this model name.":"The service answered with error "+r.status+".");e.status=r.status;throw e}
  const j=await r.json(),t=j.choices&&j.choices[0]&&j.choices[0].message.content;return(typeof t==="string"?t:(t||[]).map(x=>x.text||"").join("")).trim()}
 prompt(fen,s,rating,last){
  const g=new ChessLib.Chess(fen),w=c=>pieces(g).filter(p=>p.color===c).map(p=>PN[p.type]+" "+p.square).join(", "),pl=c=>s.plans[c].map(x=>x.t+": "+x.d).join(" ");
  return[{role:"system",content:`You are a warm, precise chess coach. Your student is rated about ${rating}. Speak to them in plain English, at most 150 words, in three short paragraphs: what matters most in this position, what the side to move should aim for and why, and what to watch for from the other side. Use ONLY the facts and moves supplied. Never mention a move, threat or tactic that is not supplied. No headings, no lists, no markdown, no dashes.`},
   {role:"user",content:`FEN: ${fen}\nTo move: ${g.turn()==="w"?"White":"Black"}\nWhite pieces: ${w("w")}\nBlack pieces: ${w("b")}\nVerdict: ${s.verdict}\nUrgent: ${s.now.map(x=>x.t+". "+x.d).join(" ")||"nothing"}\nPlans for White: ${pl("w")}\nPlans for Black: ${pl("b")}\nStockfish lines, best first (score for White in pawns): ${s.cand.map(c=>(c.l.mate!=null?"mate in "+c.l.mate:(c.l.cp/100).toFixed(1))+": "+c.line).join(" | ")}${last?`\nLast move: ${last}`:""}`}]}
 /* keep only sentences whose moves are known */
 check(text,s,last){
  const norm=m=>m.replace(/[+#!?]/g,"").replace(/0/g,"O"),ok=new Set(),add=t=>{for(const m of String(t||"").match(/\b(?:O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?)[+#]?/g)||[])ok.add(norm(m))};
  s.cand.forEach(c=>add(c.line));s.now.forEach(x=>add(x.t+" "+x.d));for(const c of"wb")s.plans[c].forEach(x=>add(x.t+" "+x.d));add(last);let cut=0;
  const out=text.replace(/\s*[\u2014\u2013]\s*/g,", ").replace(/[*#_`]{1,3}(?=\S)|(?<=\S)[*_`]{1,3}/g,"").split(/\n+/).map(p=>p.split(/(?<=[.!?])\s+(?=[A-Z])/).filter(x=>{const ms=x.match(/\b(?:O-O-O|O-O|0-0-0|0-0|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?)[+#]?/g)||[],good=ms.every(m=>ok.has(norm(m)));if(!good)cut++;return good}).join(" ")).filter(Boolean).join("\n\n");return{text:out,cut}}
 async read(fen,s,rating,last,signal){if(this.cache.has(fen))return this.cache.get(fen);const r=this.check(await this.say(this.prompt(fen,s,rating,last),this.cfg,signal),s,last);if(!r.text)throw Error("The answer mentioned moves Stockfish did not suggest, so it was discarded. Try again.");this.cache.set(fen,r);return r}
}
