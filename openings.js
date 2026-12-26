/* Opening courses. Each line lists moves, one per row: SAN, then the idea behind it.
   A row with no note reuses the note written for the same position earlier in the course. */
var COURSES=[
{id:"italian",name:"Italian Game",side:"w",level:"Start here",first:"1.e4 e5 2.Nf3 Nc6 3.Bc4",
 blurb:"Fast development, an early castle and pressure on f7. The best first opening for White.",
 plan:["Develop knights and the c4 bishop, then castle within seven moves.","Build a small centre with c3 and d3, and push d4 only when it is well supported.","Reroute the b1 knight: Nbd2, Nf1, Ng3, aiming at f5.","Keep an eye on f7. It is defended only by the king."],
 lines:[
 {id:"quiet",name:"Quiet main line",why:"The position you will see most often.",m:`
e4 Take space in the centre and open lines for the queen and the f1 bishop.
e5 Black claims an equal share of the centre.
Nf3 Develop and attack the e5 pawn at the same time.
Nc6 Black defends e5 with a developing move.
Bc4 The Italian bishop. It looks at f7, the weakest square in Black's camp.
Bc5 Black mirrors you and looks at f2.
c3 Prepares a pawn push to d4 and gives the bishop a retreat square on c2.
Nf6 Black develops and attacks e4.
d3 Protects e4 calmly. The bishop on c1 can now come out too.
d6 Black protects e5 and frees the c8 bishop.
O-O King safe, rook closer to the centre. Never delay this without a reason.
O-O Black castles too.
h3 Stops ...Bg4 and ...Ng4. Only then is Re1 comfortable, because f2 stays safe.
a6 Black makes room for the bishop on a7.
Re1 Supports e4, so that d4 can come later.
Ba7 The bishop keeps its diagonal and avoids being hit by d4.
Nbd2 The knight starts its trip to f1 and g3, aiming at f5.`},
 {id:"twoknights",name:"Two Knights, quiet",why:"What to do when Black plays 3...Nf6.",m:`
e4
e5
Nf3
Nc6
Bc4
Nf6 The Two Knights. Black attacks e4 straight away.
d3 The simple answer: protect e4 and keep developing.
Be7 A solid, modest square for the bishop.
O-O Castle first, decide on a plan afterwards.
O-O
Re1 The rook backs up e4 and prepares c3 with d4.
d6
a4 Gains space on the queenside and gives your bishop a safe home on a2.`},
 {id:"friedliver",name:"Fried Liver attack",why:"Punishes the most common beginner mistake.",m:`
e4
e5
Nf3
Nc6
Bc4
Nf6
Ng5 Two pieces now attack f7. Black has only one good reply.
d5 Black blocks the bishop. This is the right answer.
exd5 Take the pawn and attack the knight.
Nxd5 The natural recapture, and a serious mistake.
Nxf7 A sound sacrifice. The knight forks queen and rook, so the king must take.
Kxf7 Black's king is dragged into the open.
Qf3+ Check, and a double attack on the d5 knight.
Ke6 The only way to hold the knight. The king is now in the middle of the board.
Nc3 Adds a third attacker to d5. Black is under heavy pressure.`},
 {id:"ng5main",name:"4.Ng5 with best defence",why:"When Black knows the theory and plays 5...Na5.",m:`
e4
e5
Nf3
Nc6
Bc4
Nf6
Ng5
d5
exd5
Na5 The correct reply. Black attacks your bishop instead of recapturing.
Bb5+ Give check so the bishop leaves with gain of time.
c6 Black offers a pawn to develop quickly.
dxc6 Take it.
bxc6 Black recaptures and attacks the bishop again.
Be2 A safe retreat that also protects g4 and f3.
h6 Black kicks the knight.
Nf3 Go home, attacking e5.
e4 Black keeps gaining time.
Ne5 An active central square. You are a pawn up, Black has the initiative.`},
 {id:"shilling",name:"The 3...Nd4 trap",why:"A cheap trick that catches many players under 1000.",m:`
e4
e5
Nf3
Nc6
Bc4
Nd4 A trap. If you grab e5 with the knight, ...Qg5 hits both the knight and g2.
Nxd4 Simply trade. Black has moved the same knight twice for nothing.
exd4 Black gets a doubled pawn.
O-O You are castled while Black has no piece developed.
d6
c3 Open the centre while Black's king is still there.
dxc3
Nxc3 You are far ahead in development.`},
 {id:"philidor",name:"Philidor, 2...d6",why:"A passive defence. Take the centre.",m:`
e4
e5
Nf3
d6 Solid, but it shuts in the f8 bishop.
d4 Strike the centre at once.
exd4 Black gives up the centre.
Nxd4 A strong central knight.
Nf6
Nc3 Protects e4 and develops.
Be7
Be2 Simple development. The bishop can go to f3 later.
O-O
O-O You have more space and an easy game.`},
 {id:"petrov",name:"Petrov, 2...Nf6",why:"Black counterattacks e4 instead of defending e5.",m:`
e4
e5
Nf3
Nf6 The Petrov. Black attacks instead of defending.
Nxe5 Take the pawn.
d6 The correct reply. Black hits the knight before taking on e4.
Nf3 Retreat. Black now gets the pawn back.
Nxe4
d4 Take the centre and open the c1 bishop.
d5 Black supports the e4 knight.
Bd3 Develop and question the knight.
Be7
O-O King safe. Next play c4 or Re1 to put pressure on e4 and d5.`},
 {id:"petrovtrap",name:"Petrov trap",why:"Wins the queen when Black copies you too long.",m:`
e4
e5
Nf3
Nf6
Nxe5
Nxe4 Black copies you. This is a mistake.
Qe2 Attack the knight down the e file.
Nf6 It looks natural and it loses the queen.
Nc6+ Discovered check from the queen on e2. The knight attacks Black's queen.`},
 {id:"damiano",name:"Damiano, 2...f6",why:"A bad defence that you can punish by force.",m:`
e4
e5
Nf3
f6 It weakens the king and takes f6 away from the knight.
Nxe5 A sound sacrifice.
fxe5 Accepting is losing. Black should play 3...Qe7.
Qh5+ The point: the king has no shelter.
Ke7 Blocking with ...g6 loses the h8 rook after Qxe5+.
Qxe5+ Take the pawn with check.
Kf7
Bc4+ Every move comes with check.
d5 Black gives back a pawn to open the c8 bishop.
Bxd5+ Keep the attack going.
Kg6
Qg3+ Bring the queen back with another check.
Qg5 Black offers a queen trade to survive.
Qxc7 Decline it. You have four pawns for the knight, and Black's king is still wandering.`}]},

{id:"e4others",name:"1.e4 against the rest",side:"w",level:"After the Italian",first:"Sicilian, French, Caro-Kann...",
 blurb:"One simple answer to each reply other than 1...e5, chosen for clear plans rather than long theory.",
 plan:["Against the Sicilian, build a full centre with c3 and d4.","Against the French and Caro-Kann, gain space with e5 and guard the d4 pawn.","Against the Scandinavian, win time by attacking the queen.","Against the Pirc, take the centre and castle early."],
 lines:[
 {id:"alapind5",name:"Sicilian, 2.c3 d5",why:"The most common test of the c3 system.",m:`
e4 The same first move as always.
c5 The Sicilian. Black fights for d4 from the side.
c3 Prepare d4 so that you can recapture with a pawn.
d5 Black strikes before you play d4.
exd5 Take. The queen has to recapture.
Qxd5 The queen is out early, but Nc3 is not available to hit it.
d4 You have your centre pawn on d4.
Nf6
Nf3 Develop and protect d4.
e6
Be2 Simple. You are ready to castle.
Nc6
O-O A comfortable position. Be3 and dxc5 can become annoying for Black.`},
 {id:"alapinnf6",name:"Sicilian, 2.c3 Nf6",why:"Black attacks e4 and invites it forward.",m:`
e4
c5
c3
Nf6 Attacks e4, using the fact that c3 is taken.
e5 Chase the knight and gain space.
Nd5
d4 Build the centre.
cxd4
Nf3 Develop first. The d4 pawn is not going anywhere.
Nc6
cxd4 Now recapture. You own the centre.
d6 Black attacks your e5 pawn.
Bc4 Develop and hit the d5 knight.`},
 {id:"french",name:"French, Advance",why:"Gain space and lock in the c8 bishop.",m:`
e4
e6 The French. Solid, but the c8 bishop is shut in.
d4 Take the whole centre.
d5
e5 Gain space. Black's kingside gets cramped.
c5 Black attacks the base of your chain at d4.
c3 Support d4.
Nc6
Nf3 Another defender for d4.
Qb6 Pressure on both d4 and b2.
a3 Prepares b4, which gains space and closes the queenside.
Nh6 Heading for f5 to attack d4 again.
b4 Push Black back.
cxd4
cxd4 Recapture with the pawn to keep the chain.
Nf5
Bb2 Defends d4 a second time. Your chain holds.`},
 {id:"caro",name:"Caro-Kann, Advance",why:"Simple space advantage.",m:`
e4
c6 The Caro-Kann prepares ...d5 without shutting in the c8 bishop.
d4 Take the centre with both pawns.
d5
e5 Gain space, as in the French.
Bf5 Here the bishop gets outside the pawn chain.
Nf3 Quiet development, the least risky plan.
e6
Be2 Prepare to castle.
c5 Black attacks your centre.
Be3 Support d4 with a piece.
Nd7
O-O You have more space and a safe king.`},
 {id:"scandi",name:"Scandinavian, 2...Qxd5",why:"Very common at club level. Win time on the queen.",m:`
e4
d5 The Scandinavian challenges e4 at once.
exd5 Take, and make Black spend time recapturing.
Qxd5 The queen comes out early.
Nc3 Develop with a free attack on the queen.
Qa5 The usual square.
d4 Take the centre.
Nf6
Nf3 Develop. Castling is next.
c6 Gives the queen a way back.
Bc4 An active diagonal toward f7.
Bf5
Bd2 Sets up threats of Nd5 or Nb5 on the queen.
e6`,},
 {id:"scandinf6",name:"Scandinavian, 2...Nf6",why:"Black delays the recapture.",m:`
e4
d5
exd5
Nf6 Black wants to recapture with the knight.
d4 Do not cling to the pawn. Take the centre.
Nxd5
Nf3 Develop and protect d4.
Bg4 A pin on the knight.
Be2 Breaks the pin.
e6
O-O Next play c4 to push the knight away with tempo.`},
 {id:"pirc",name:"Pirc and Modern",why:"Black lets you have the centre. Take it.",m:`
e4
d6 Black waits and plans to attack your centre later.
d4 Both centre pawns in two moves.
Nf6
Nc3 Protect e4.
g6
Nf3 The classical setup. Nothing fancy.
Bg7
Be2 Clear the way to castle.
O-O
O-O You have space and a safe king. Consider Re1 and then e5.`}]},

{id:"london",name:"London System",side:"w",level:"Easy alternative to 1.e4",first:"1.d4 followed by 2.Bf4",
 blurb:"The same setup against almost everything. Little theory, solid positions, a useful second weapon.",
 plan:["Setup: d4, Bf4, e3, c3, Nd2, Ngf3, Bd3, then castle.","Bring the bishop to f4 before playing e3, or it gets locked in.","Plant a knight on e5 and attack on the kingside.","If Black plays ...Qb6, answer Qb3."],
 lines:[
 {id:"main",name:"Main setup",why:"The position to aim for.",m:`
d4 Take central space. The queen already protects this pawn.
d5
Bf4 The London bishop. Get it out before e3.
Nf6
e3 Support d4 and open the f1 bishop.
c5 Black attacks d4.
c3 A solid triangle: b2, c3, d4 and e3.
Nc6
Nd2 This knight goes to d2 so c3 stays covered and e4 is possible.
e6
Ngf3 The other knight aims at e5.
Bd6 Black offers to trade your best bishop.
Bg3 Let Black take. The h file would open for your rook.
O-O
Bd3 Points at h7.
b6
Ne5 The dream square. Next f4 or Qf3 with an attack.`},
 {id:"qb6",name:"Early ...Qb6",why:"The most annoying reply, and a trap Black often falls into.",m:`
d4
d5
Bf4
Nf6
e3
c5
c3
Qb6 Black attacks b2, which the bishop has left.
Qb3 Protect b2 and offer a queen trade.
c4 Black gains space and hits the queen.
Qc2 Step back. The queen still covers b2.
Bf5 It looks clever: if the queen takes, b2 falls. It is a blunder.
Qxf5 Take the bishop. If Black grabs b2, then Qc8 is checkmate.`},
 {id:"kid",name:"Against ...g6",why:"The King's Indian setup.",m:`
d4
Nf6 A flexible reply.
Bf4 The same bishop move, whatever Black does.
g6 Black will place the bishop on g7.
e3 The same solid triangle.
Bg7
Nf3 Develop. Against ...g6 the bishop on e2 is safer than on d3.
O-O
Be2 Modest and safe. Castling is next.
d6 Black prepares ...e5.
h3 A home for the f4 bishop on h2.
Nbd7
O-O Solid. Play c4 next for more space.`},
 {id:"bf5",name:"Black copies with ...Bf5",why:"When Black copies, hit the queenside.",m:`
d4
d5
Bf4
Bf5 Black copies you. The b7 pawn is now unprotected.
e3 Open the f1 bishop.
e6
c4 Break the symmetry and prepare Qb3.
c6
Nc3 Add pressure on d5.
Nf6
Qb3 Attacks b7. Black has to react.`},
 {id:"bd6",name:"Early ...Bd6",why:"Let Black trade and use e5.",m:`
d4
d5
Bf4
e6
e3 Continue with the setup.
Bd6 Black offers a bishop trade.
Nf3 You do not need to avoid the trade.
Bxf4
exf4 The doubled pawn controls e5, a perfect post for your knight.
Nf6
Bd3 Points at h7.
O-O
Nbd2 Castle next, then Ne5.`}]},

{id:"e5black",name:"1...e5 for Black",side:"b",level:"Start here",first:"1.e4 e5",
 blurb:"The classical answer to 1.e4. It teaches development and shows you how to stop Scholar's Mate.",
 plan:["Answer 2.Nf3 with ...Nc6, then develop toward the king.","Put the bishop on c5 against the Italian. It avoids the Fried Liver.","Castle early, then challenge the centre with ...d5 when you can.","If the queen comes out early, attack it while developing."],
 lines:[
 {id:"scholar",name:"Stop Scholar's Mate",why:"You will meet this a lot under 1000.",m:`
e4 White's most popular first move.
e5 Claim your share of the centre and open lines for queen and bishop.
Qh5 White attacks e5 and eyes f7.
Nc6 Protect e5 first. Do not play ...g6 yet, because Qxe5+ wins the rook.
Bc4 Now White threatens mate on f7.
g6 Blocks the queen and attacks it.
Qf3 White renews the mate threat on f7.
Nf6 Block it again with a developing move.
Ne2
Bg7 You are developing with every move while White's queen wanders.
d3
d6 Opens your c8 bishop. Next comes ...Bg4 against the queen.`},
 {id:"italian",name:"Italian, quiet",why:"The line you will face most often.",m:`
e4
e5
Nf3 Attacks your e5 pawn.
Nc6 Protect e5 and develop.
Bc4 The Italian. White looks at f7.
Bc5 Develop to an active square. This also rules out the Fried Liver.
c3 White prepares d4.
Nf6 Attack e4 before White is ready.
d3
d6 Protect e5 and open the c8 bishop.
O-O
O-O King safe, equal position.
h3 White stops ...Bg4.
a6 Gives the c5 bishop a retreat on a7.`},
 {id:"italiand4",name:"Italian with 5.d4",why:"White opens the centre early.",m:`
e4
e5
Nf3
Nc6
Bc4
Bc5
c3
Nf6
d4 White grabs the centre.
exd4 Take. Do not retreat passively.
cxd4 White has two proud centre pawns.
Bb4+ Check gains time for what follows.
Bd2
Bxd2+ Trade to reduce the attack.
Nbxd2
d5 The key move. Break up the centre immediately.
exd5
Nxd5 Your knight sits on d5 in front of White's isolated d pawn.`},
 {id:"ruy",name:"Ruy Lopez",why:"White puts the bishop on b5.",m:`
e4
e5
Nf3
Nc6
Bb5 The Ruy Lopez puts pressure on the defender of e5.
a6 Ask the bishop what it wants.
Ba4
Nf6 Develop and attack e4.
O-O
Be7 Prepare to castle.
Re1 Now White really threatens to win e5.
b5 Chase the bishop.
Bb3
d6 Protect e5.
c3
O-O You have reached one of the most respected positions in chess.`},
 {id:"scotch",name:"Scotch Game",why:"White opens the centre on move 3.",m:`
e4
e5
Nf3
Nc6
d4 The Scotch.
exd4 Take the pawn.
Nxd4
Nf6 Attack e4.
Nc3
Bb4 Pin the knight that protects e4.
Nxc6 White trades to save e4.
bxc6 Recapture toward the centre.
Bd3
d5 Take your share of the centre.
exd5
cxd5 Recapture and keep a pawn in the centre.
O-O
O-O Equal play with healthy piece activity.`},
 {id:"kinggambit",name:"King's Gambit",why:"A sharp try to open the f file.",m:`
e4
e5
f4 White offers a pawn to open lines.
d5 Counter in the centre. Simple and strong.
exd5
exf4 Now take the pawn.
Nf3
Nf6 Develop and attack d5.
Bc4
Nxd5 Win the pawn back.
O-O
Be7 Prepare to castle. You have an easy game.`},
 {id:"bishops",name:"Bishop's Opening",why:"2.Bc4 without a queen raid.",m:`
e4
e5
Bc4 Aims at f7 and may prepare Qh5 or Qf3.
Nf6 Attack e4 and stop Qh5.
d3
Nc6 Protect e5 and develop.
Nf3
Bc5 An active square. You are back in the Italian.
O-O
d6 Solid. Castle next.`},
 {id:"fourknights",name:"Four Knights",why:"A symmetrical and solid choice.",m:`
e4
e5
Nf3
Nc6
Nc3 White simply develops.
Nf6 So do you.
Bb5
Bb4 Keep the balance.
O-O
O-O Your king is safe too.
d3
d6 Protect e5 and free the c8 bishop.
Bg5 The pin is a little annoying.
Bxc3 Remove the knight before it lands on d5.
bxc3
Qe7 Connects your pieces. Next ...Nd8 and ...Ne6 breaks the pin.`}]},

{id:"caro",name:"Caro-Kann",side:"b",level:"Solid alternative to 1...e5",first:"1.e4 c6",
 blurb:"A sturdy defence with clear plans and few early traps. The c8 bishop gets out before ...e6.",
 plan:["Play ...c6 and ...d5 against almost anything.","Bring the c8 bishop outside the pawns before ...e6.","In the Advance, attack the centre with ...c5.","You often get a slightly better pawn structure in the endgame."],
 lines:[
 {id:"classical",name:"Classical main line",why:"The backbone of the opening.",m:`
e4 White takes the centre.
c6 Prepare ...d5 with pawn support.
d4
d5 Challenge e4.
Nc3 White protects the pawn.
dxe4 Take, to free your bishop.
Nxe4
Bf5 Develop with an attack on the knight.
Ng3 The knight attacks your bishop.
Bg6 A safe retreat.
h4 White threatens to trap the bishop with h5.
h6 Make a hole on h7 for it.
Nf3
Nd7 Prevents Ne5 and prepares ...Ngf6.`},
 {id:"advance",name:"Advance, 3.e5",why:"The most popular line at club level.",m:`
e4
c6
d4
d5
e5 White gains space.
Bf5 Get the bishop out before closing the diagonal.
Nf3
e6 Now build the solid chain.
Be2
c5 Attack the base of White's centre. This is your main plan.
Be3
Nd7 Support c5. The other knight goes to e7.`},
 {id:"exchange",name:"Exchange, 4.Bd3",why:"White keeps it simple.",m:`
e4
c6
d4
d5
exd5
cxd5 Recapture toward the centre.
Bd3 Takes f5 away from your bishop.
Nc6 Attack d4.
c3
Nf6 Develop and prepare to castle.
Bf4
Bg4 The bishop finds another active square.
Qb3 White attacks b7.
Qd7 Protect it and stay flexible.`},
 {id:"panov",name:"Panov Attack",why:"White goes for active piece play.",m:`
e4
c6
d4
d5
exd5
cxd5
c4 More pressure on d5.
Nf6 Protect d5.
Nc3
e6 Give d5 firm support.
Nf3
Be7 Ready to castle.
cxd5
Nxd5 Block the isolated pawn with a knight.
Bd3
O-O White has activity, you have the better structure.`},
 {id:"twoknights",name:"Two Knights",why:"White develops before playing d4.",m:`
e4
c6
Nc3
d5 The same challenge as always.
Nf3
Bg4 Here g4 is better than f5.
h3
Bxf3 Trade. You will play on the light squares with your pawns.
Qxf3
e6 Solid.
d3
Nf6 Develop and press e4.
Bd2
Nbd7 Easy development. Next ...Bb4 or ...Bd6.`},
 {id:"fantasy",name:"Fantasy, 3.f3",why:"Aggressive but loosening.",m:`
e4
c6
d4
d5
f3 White wants to keep a big centre.
e6 A calm reply. Do not open lines too early.
Nc3
Bb4 Pin the knight and press on e4.
Bf4
Ne7 Develop without blocking the bishop on b4.`}]},

{id:"qgd",name:"Queen's Gambit Declined",side:"b",level:"Start here",first:"1.d4 d5 2.c4 e6",
 blurb:"One solid answer to 1.d4 that also covers the London and 1.c4.",
 plan:["Hold d5 with ...e6 and ...Nf6.","Put the bishop on e7, then castle.","Free your game with ...c5 or with ...b6 and ...Bb7.","Against the London, hit d4 with an early ...c5."],
 lines:[
 {id:"main",name:"Main line, 4.Bg5",why:"The classical setup.",m:`
d4 White takes the centre with the d pawn.
d5 Stop White from playing e4.
c4 White attacks d5 from the side.
e6 Protect d5 with a pawn. That is the Declined.
Nc3
Nf6 Another defender for d5.
Bg5 White pins your knight.
Be7 Break the pin.
e3
O-O King safe first.
Nf3
h6 Ask the bishop where it is going.
Bh4
b6 The c8 bishop will go to b7.`},
 {id:"exchange",name:"Exchange variation",why:"White trades on d5.",m:`
d4
d5
c4
e6
Nc3
Nf6
cxd5
exd5 Recapture with the pawn. Your c8 bishop is now free.
Bg5
Be7 Break the pin.
e3
c6 Make d5 rock solid.
Bd3
Nbd7 Develop without blocking the c6 pawn.
Qc2
O-O Next ...Re8 and ...Nf8 gives a sturdy game.`},
 {id:"elephant",name:"Elephant Trap",why:"Punishes a greedy pawn grab.",m:`
d4
d5
c4
e6
Nc3
Nf6
Bg5
Nbd7 Looks as if it loses a pawn. It does not.
cxd5
exd5 Recapture and let White fall for it.
Nxd5 White thinks your knight is pinned.
Nxd5 Take it anyway.
Bxd8 White wins your queen, for one move.
Bb4+ The point. White has only one legal way to block.
Qd2
Bxd2+ Win the queen back.
Kxd2
Kxd8 You are a full piece ahead.`},
 {id:"london",name:"Against the London",why:"Hugely popular online.",m:`
d4
d5
Bf4 The London System.
c5 Hit the centre immediately.
e3
Nc6 More pressure on d4.
c3
Nf6 Natural development.
Nd2
e6 Solid. Your pieces have good squares.
Ngf3
Bd6 Offer a trade of White's best bishop.
Bg3
O-O Equal. Later play ...b6 and ...Bb7, or ...e5.`},
 {id:"colle",name:"Quiet Colle setup",why:"White plays e3 without c4.",m:`
d4
d5
Nf3
Nf6 Develop and guard e4.
e3 White shuts in the c1 bishop.
e6 Support d5 and open the f8 bishop.
Bd3
c5 Take space on the queenside.
c3
Nc6 More pressure on d4.
O-O
Bd6 Active square, and it makes e4 harder for White.
Nbd2
O-O Watch for White's break with e4.`},
 {id:"english",name:"Against 1.c4",why:"Use the setup you already know.",m:`
c4 The English Opening.
e6 Prepare ...d5.
Nc3
d5 The same structure as in the main line.
d4
Nf6 You are back in the Queen's Gambit Declined.
Nf3
Be7 Prepare to castle.
Bg5
O-O Same plans, different move order.`}]}
];
(function(){
 for(const c of COURSES){const notes={};
  for(const l of c.lines){let path="";l.key=c.id+"/"+l.id;
   l.moves=l.m.trim().split("\n").map(r=>{const i=r.indexOf(" "),s=i<0?r:r.slice(0,i),n=i<0?"":r.slice(i+1).trim();path+=" "+s;if(n)notes[path]=n;return{s,n:n||notes[path]||""}});
   delete l.m}}
})();
if(typeof module!=="undefined")module.exports=COURSES;
