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
Qxc7 Decline it. You have four pawns for the knight, and Black's king is still wandering.`},
 {id:"nf6bc5",name:"Two Knights with 4...Bc5",why:"The reply you will meet most after 4.d3.",m:`
e4
e5
Nf3
Nc6
Bc4
Nf6
d3
Bc5 Black develops actively and looks at f2.
c3 Prepare d4 and give your bishop a square on c2.
O-O
O-O Both kings are safe. Now the slow plan starts.
d6
Re1 Support e4.
a6 Black makes room for the bishop.
Bb3 Step back before ...Na5 or ...b5 comes with tempo.
Ba7
h3 Stop ...Ng4 and ...Bg4. Next come Nbd2, Nf1 and Ng3.`},
 {id:"h6",name:"Punish 3...h6",why:"A wasted move. Open the centre at once.",m:`
e4
e5
Nf3
Nc6
Bc4
h6 Black fears Ng5, but falls behind in development.
d4 The right way to use the extra time.
exd4
O-O Development before the pawn. It will come back.
Be7
Nxd4 Take it back with a strong centre.
Nxd4
Qxd4 The queen attacks g7 and cannot be chased by a knight.`},
 {id:"d6",name:"Black plays 3...d6",why:"A passive but solid setup.",m:`
e4
e5
Nf3
Nc6
Bc4
d6 Black protects e5 and waits.
O-O King safe first.
Bg4 Black pins the knight.
c3 Prepare d4.
Nf6
h3 Ask the bishop what it wants.
Bh5
d3 Protect e4 calmly.
Be7
Re1 Protect e4 once more. Nbd2, Nf1 and Ng3 come next, and the pin disappears.`},
 {id:"bc5",name:"Punish 2...Bc5",why:"Black forgets the e5 pawn.",m:`
e4
e5
Nf3
Bc5 Active, but nothing protects e5.
Nxe5 Take the pawn. It is free.
Qe7 Black hopes to win it back.
d4 Attack the bishop and protect the knight.
Bb4+ Black looks for something to do.
c3 Block and attack the bishop again.
Bd6 Now your knight is attacked twice.
Nf3 Step back.
Qxe4+ Black wins the pawn back, with an exposed queen.
Be2 Block. Next you castle, then chase the queen with Re1.`},
 {id:"qf6",name:"Punish 2...Qf6",why:"An early queen move that loses time.",m:`
e4
e5
Nf3
Qf6 The queen takes the square of the knight.
Nc3 Develop and threaten Nd5, which hits the queen and c7.
c6 Black stops the jump.
d4 Open the centre while the queen is badly placed.
exd4
Bg5 Hit the queen before taking back.
Qd6
Nxd4 Recapture with a big lead in development.`},
 {id:"d5",name:"Two Knights with 4...d5",why:"Black opens the centre.",m:`
e4
e5
Nf3
Nc6
Bc4
Nf6
d3
d5 Black breaks early.
exd5 Take.
Nxd5
O-O Castle before attacking e5.
Bg4 The most common reply. It leaves e5 weak.
Re1 Now the rook attacks e5.
Be7
h3 Force the bishop to decide.
Bh5
g4 Break the pin. The e5 pawn is about to fall.
Bg6
Nxe5 You win a pawn.`}]},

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
Nbd2 Castle next, then Ne5.`},
 {id:"nc6",name:"Black plays 2...Nc6",why:"The most common reply to the London at your level.",m:`
d4
d5
Bf4
Nc6 The knight blocks the c-pawn, so your centre is not under pressure.
e3 Open the f1 bishop.
Nf6
Nf3 Develop and control e5.
Bg4 Black pins the knight.
Be2 Break the pin simply.
e6
O-O Castle. Then play c4, since Black cannot answer with ...c5.
Bd6
Bg3 Keep the bishop on its good diagonal.`},
 {id:"englund",name:"Punish 1...e5",why:"The Englund Gambit, a trap that fails if you know it.",m:`
d4
e5 Black offers a pawn for a trick.
dxe5 Take it.
Nc6
Nf3 Protect the pawn and develop.
Qe7
Bf4 Protect e5 again.
Qb4+ The idea: check and an attack on b2 and f4.
Bd2 The only good block. The bishop is safe here.
Qxb2
Nc3 The key move. Never play Bc3, because ...Bb4 wins your queen.
Bb4
Rb1 Trap the queen.
Qa3
Nd5 Two threats: Nxb4 and Nxc7+.
Bxd2+
Qxd2 Take back and keep both threats, Nxc7+ and Rb3. Black's position falls apart.`},
 {id:"e6",name:"Black plays 1...e6",why:"Black hides the plan. Yours does not change.",m:`
d4
e6
Bf4 The same setup.
Nf6
e3 Open the f1 bishop.
c5 Black hits d4.
c3 Support it.
d5
Nd2 Knight behind the pawns first.
Nc6
Ngf3 Control e5.
Bd6
Bg3 The usual retreat.
O-O
Bd3 Aim at h7. Ne5 comes next.`},
 {id:"d6",name:"Black plays 1...d6",why:"Here the bishop needs a hole to hide in.",m:`
d4
d6 Black prepares ...e5.
Nf3 Stop ...e5 before you play Bf4.
Nf6
Bf4 Now the bishop comes out.
g6
e3 Hold d4.
Bg7
h3 Give the bishop a hiding place on h2.
O-O
Be2 Castle next. Your position is solid.`}]},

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
Qe7 Connects your pieces. Next ...Nd8 and ...Ne6 breaks the pin.`},
 {id:"center",name:"Center Game, 2.d4",why:"White brings the queen out early. Gain time on it.",m:`
e4
e5
d4 White opens the centre at once.
exd4 Take.
Qxd4
Nc6 Develop and attack the queen.
Qe3
Nf6 Attack e4 too.
Nc3
Bb4 Pin the knight that protects e4.
Bd2
O-O Castle. The rook goes to e8, facing the queen.
O-O-O
Re8 The e4 pawn and the queen are both under pressure.`},
 {id:"vienna",name:"Vienna Gambit",why:"2.Nc3 followed by f4.",m:`
e4
e5
Nc3 White delays Nf3 to keep f4 possible.
Nf6 Develop and prepare ...d5.
f4 A gambit. Do not take on f4.
d5 Hit back in the centre.
fxe5
Nxe4 The knight is strong here.
Nf3
Be7 Prepare to castle.
d4
O-O Safe king, strong knight. You are fine.`},
 {id:"forktrick",name:"Four Knights with 4.Bc4",why:"A free chance to win the centre.",m:`
e4
e5
Nf3
Nc6
Nc3
Nf6
Bc4 Natural, but it allows a trick.
Nxe4 A temporary sacrifice.
Nxe4 White takes.
d5 The fork: bishop and knight are both attacked.
Bd3 White saves what can be saved.
dxe4 Win the piece back.
Bxe4
Bd6 You have the two active bishops and an easy game.`},
 {id:"castles",name:"Italian with early castling",why:"White castles on move four.",m:`
e4
e5
Nf3
Nc6
Bc4
Bc5
O-O
Nf6 Attack e4.
d3 White protects it.
d6 Free the c8 bishop.
c3
a6 Give your bishop a square on a7.
Re1
Ba7 Safe from d4 and b4.
h3
O-O Equal and solid. Later ...Ne7 and ...Ng6.`},
 {id:"ruyexchange",name:"Ruy Lopez, 4.Bxc6",why:"White hopes to win e5. It does not work.",m:`
e4
e5
Nf3
Nc6
Bb5
a6
Bxc6 White gives up the bishop.
dxc6 Take with the d-pawn to open the queen and the c8 bishop.
Nxe5 It looks like a free pawn.
Qd4 The point: the queen attacks the knight and e4.
Nf3
Qxe4+ You win the pawn back with check.
Qe2
Qxe2+ Trade queens.
Kxe2
Bf5 The endgame is pleasant: you have two bishops.`},
 {id:"scotchnxc6",name:"Scotch with 5.Nxc6",why:"White trades before attacking.",m:`
e4
e5
Nf3
Nc6
d4
exd4
Nxd4
Nf6
Nxc6
bxc6 Capture towards the centre.
Bd3 White protects e4.
d5 Take your share of the centre.
exd5
cxd5 Your centre is healthy again.
O-O
Be7 Castle next.
Nc3
O-O Solid. The c8 bishop can go to g4 or b7.`}]},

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
Ne7 Develop without blocking the bishop on b4.`},
 {id:"nf3",name:"White plays 2.Nf3",why:"The most frequent second move at your level.",m:`
e4
c6
Nf3 White develops instead of taking the centre.
d5 Your normal plan.
exd5
cxd5 Take back with the pawn.
d4
Nc6 Develop and look at d4.
Nc3
Bg4 Pin the knight. The bishop is out before ...e6.
Be2
e6 Now close the chain.
O-O
Nf6 You have a comfortable, solid position.`},
 {id:"nf3e5",name:"2.Nf3 and 3.e5",why:"Like the Advance, but your bishop goes to g4.",m:`
e4
c6
Nf3
d5
e5 White gains space.
Bg4 Here the knight can be pinned.
d4
e6 Close your chain behind the bishop.
Be2
c5 Attack the base of the white chain.
c3
Nc6 More pressure on d4.
O-O
Bxf3 Remove a defender of d4.
Bxf3
cxd4 Open the c-file.
cxd4
Qb6 The d4 and b2 pawns are both targets.`},
 {id:"bc4",name:"White plays 2.Bc4",why:"White aims at f7. Your d-pawn answers.",m:`
e4
c6
Bc4 A bishop move that helps you.
d5 Gain time on the bishop.
exd5
cxd5 The bishop must move again.
Bb3
Nc6 Develop.
d4
Bf5 The bishop comes out before ...e6.
Nf3
e6 Solid, with all your squares in order.`},
 {id:"advbd3",name:"Advance with 4.Bd3",why:"White trades your problem piece for you.",m:`
e4
c6
d4
d5
e5
Bf5
Bd3 White offers the trade.
Bxd3 Accept. Your worst piece is gone.
Qxd3
e6 A French structure without the bad bishop.
Nf3
Qa5+ Give check to prepare ...Qa6, which trades queens or takes the diagonal.
c3
Qa6 White's queen must decide.`},
 {id:"exnc3",name:"Exchange with 4.Nc3",why:"White develops the knight first.",m:`
e4
c6
d4
d5
exd5
cxd5
Nc3
Nc6 Attack d4.
Nf3
Bg4 Pin the defender of d4.
h3
Bxf3 Take, and the d4 pawn becomes loose.
Qxf3
e6 Solid. Note that ...Nxd4 is possible only when Qxd5 does not hurt.
Bb5
Ne7 Protect c6 and prepare to castle.`}]},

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
O-O Same plans, different move order.`},
 {id:"jobava",name:"2.Nc3 and 3.Bf4",why:"A fast attack on c7.",m:`
d4
d5
Nc3 White develops the knight in front of the c-pawn.
Nf6 Guard e4.
Bf4 With the idea of Nb5.
a6 Stop Nb5 before anything else.
e3
e6 Now develop calmly.
Nf3
c5 White's c-pawn is blocked, so this break is strong.
Be2
Nc6 More pressure on d4.
O-O
Be7 Castle next.`},
 {id:"nf3",name:"White plays 1.Nf3",why:"Use the same setup.",m:`
Nf3 White keeps every option.
d5 Take the centre.
g3 The bishop goes to g2.
Nf6 Develop.
Bg2
e6 The shape you know.
O-O
Be7 Prepare to castle.
d3
O-O Safe and solid.
Nbd2
c5 Take space. White will try e4.`}]},
{id:"queensgambit",name:"Queen's Gambit",side:"w",level:"A strong second opening",first:"1.d4 d5 2.c4",
 blurb:"Offers a pawn to pull Black away from the centre. Black cannot really keep it.",
 plan:["Trade your c-pawn for Black's d-pawn, then play e4 when you can.","Bring the bishop out to g5 or f4 before you play e3.","Put a rook on the c-file once it opens.","If Black takes on c4, play e3 and take the pawn back. Do not rush."],
 lines:[
 {id:"declined",name:"Declined, 2...e6",why:"The most solid answer.",m:`
d4 Take the centre. The queen already protects this pawn.
d5 Black stops e4.
c4 Attack d5 from the side. It is not a real sacrifice.
e6 Black protects d5 but shuts in the c8 bishop.
Nc3 A second attacker on d5.
Nf6 A second defender.
cxd5 Trade now. The structure becomes easy to play.
exd5
Bg5 Pin the knight that guards d5.
Be7 Black breaks the pin.
e3 Open the f1 bishop. The other one is already outside.
O-O
Bd3 The best diagonal, aiming at h7.
Nbd7
Qc2 Queen and bishop line up against h7.
c6 Black props up d5.
Nf3 Finish developing, then castle and push b4 to b5 against c6.`},
 {id:"accepted",name:"Accepted, 2...dxc4",why:"Black grabs the pawn.",m:`
d4
d5
c4
dxc4 Black takes, and gives up the centre.
e3 Attack c4 with the bishop. The pawn comes back by itself.
Nf6 Black develops and lets the pawn go.
Bxc4 Material is equal and your bishop is already active.
e6
Nf3 Develop and prepare to castle.
c5 Black hits your centre.
O-O King safe first.
a6 Black prepares ...b5.
dxc5 The simplest choice. The position opens while you are ahead in development.
Bxc5
Nbd2 The knight heads for b3 or e4, with an easy game.`},
 {id:"greedy",name:"Punish 3...b5",why:"Beginners love to hold on to the pawn. It loses material.",m:`
d4
d5
c4
dxc4
e3
b5 Black tries to keep the pawn.
a4 Attack the chain at once.
c6 The natural defence, and it fails.
axb5 Take, and the c6 pawn is dragged off the diagonal.
cxb5
Qf3 The point. The queen attacks the rook on a8, and nothing blocks the diagonal without loss.`},
 {id:"slav",name:"Slav, 2...c6",why:"Protects d5 and keeps the bishop's path open.",m:`
d4
d5
c4
c6 Black supports d5 without shutting in the c8 bishop.
Nf3 Develop and guard e5.
Nf6
Nc3 More pressure on d5.
dxc4 Now Black takes and plans ...b5.
a4 Stop ...b5 before it happens.
Bf5 The bishop gets out in time.
e3 Win the pawn back.
e6
Bxc4 Material is equal again.
Bb4 Black pins the knight and fights for e4.
O-O Castle, then aim for Qe2 and e4.`},
 {id:"marshall",name:"Punish 2...Nf6",why:"The most common mistake at your level.",m:`
d4
d5
c4
Nf6 It looks natural, but the pawn on d5 needed a pawn behind it.
cxd5 Take.
Nxd5 Black has no pawn left in the centre.
e4 Take the whole centre and push the knight back.
Nf6
Nc3 Protect e4. You have an easy, large advantage in space.
e6
Nf3 Develop behind your pawns, then Bd3 and castle.`},
 {id:"albin",name:"Albin, 2...e5",why:"An aggressive try with one famous trap.",m:`
d4
d5
c4
e5 A counter-gambit.
dxe5 Take it.
d4 The black pawn cramps you.
Nf3 Attack d4. Avoid 4.e3, which falls into the Lasker Trap after 4...Bb4+.
Nc6 Black protects the pawn.
g3 The bishop on g2 will press on b7 and c6.
Bg4
Bg2 The bishop takes the long diagonal.
Qd7 Black wants to castle queenside.
O-O Castle, then attack with Nbd2 and b4.`},
 {id:"nc6",name:"Accepted, 3...Nc6",why:"Black develops instead of keeping the pawn.",m:`
d4
d5
c4
dxc4
e3
Nc6 The knight blocks the c-pawn.
Bxc4 Take the pawn back.
Nf6
Nf3 Develop.
e6
O-O Castle.
Be7
Nc3 Full centre and easy play. Next comes e4.`},
 {id:"marshall2",name:"2...Nf6 and 4...Nb6",why:"The other knight retreat.",m:`
d4
d5
c4
Nf6
cxd5
Nxd5
e4
Nb6 The knight stands offside.
Nc3 Develop behind your centre.
e6
Nf3 Protect d4 again.
Be7
Bd3 Aim at h7.
O-O
O-O You have more space and freer pieces.`},
 {id:"qxd5",name:"Punish 3...Qxd5",why:"The queen comes out too early.",m:`
d4
d5
c4
Nf6
cxd5
Qxd5 Black takes with the queen.
Nc3 Gain time on it.
Qa5
Nf3 Develop.
e6
Bd2 Threaten a discovered attack on the queen.
Bb4
e4 The whole centre is yours.`},
 {id:"chigorin",name:"Black plays 2...Nc6",why:"The knight stands in front of the c-pawn.",m:`
d4
d5
c4
Nc6 Black prefers pieces to pawns.
Nc3 More pressure on d5.
e6
Nf3 Protect d4 and develop.
Nf6
Bg5 The usual pin.
Be7
e3 Solid. Black has trouble freeing the game without ...c5.`}]},
{id:"scotch",name:"Scotch Game",side:"w",level:"Direct and simple",first:"1.e4 e5 2.Nf3 Nc6 3.d4",
 blurb:"Opens the centre on move three. Less theory than the Italian, with active pieces at once.",
 plan:["Recapture on d4 with the knight and develop quickly.","Castle early. The centre is open and the kings are exposed.","If Black trades on d4, your queen there is strong because no knight can chase it.","Watch the d4 knight: always know how many times it is attacked."],
 lines:[
 {id:"nf6",name:"4...Nf6",why:"Black's most natural move.",m:`
e4 Take the centre.
e5
Nf3 Attack e5.
Nc6
d4 Open the centre right away.
exd4 Black should take.
Nxd4 The knight stands well in the middle.
Nf6 Black attacks e4.
Nc3 Protect e4 and develop.
Bb4 Black pins the knight and threatens e4 again.
Nxc6 Trade first, so that e4 can be protected calmly.
bxc6
Bd3 Protects e4 and prepares to castle.
d5 Black breaks in the centre.
exd5 Trade, and Black keeps a slightly loose centre.
cxd5
O-O King safe. Pieces will go to g5 and f3.
O-O
Bg5 The pin is annoying for Black.`},
 {id:"bc5",name:"4...Bc5",why:"Black attacks your knight.",m:`
e4
e5
Nf3
Nc6
d4
exd4
Nxd4
Bc5 The knight on d4 is attacked twice.
Be3 Protects the knight and sets a trap: Nxc6 would uncover an attack on c5.
Qf6 Black adds a third attacker.
c3 A solid second support for d4.
Nge7 Black develops without blocking the queen.
Bc4 Develop and look at f7.
O-O
O-O Both sides are safe. You have more space.`},
 {id:"qh4",name:"4...Qh4",why:"An early queen raid on e4.",m:`
e4
e5
Nf3
Nc6
d4
exd4
Nxd4
Qh4 The queen attacks e4 at once.
Nc3 Protect the pawn by developing.
Bb4 Black pins the defender.
Be2 Let the pawn go. Development matters more.
Qxe4 Black takes it.
Nb5 Threatens Nxc7+, with a fork of king and rook.
Bxc3+
bxc3 Recapture. Nxc7+ is still a threat.
Kd8 The only good way to protect c7. Black can no longer castle.
O-O A pawn down, but your king is safe and Black's is not.`},
 {id:"nxd4",name:"4...Nxd4",why:"Very common under 1200.",m:`
e4
e5
Nf3
Nc6
d4
exd4
Nxd4
Nxd4 This trade helps you.
Qxd4 The queen is strong here. No black knight can chase it.
d6 Black opens the c8 bishop.
Nc3 Develop.
Nf6
Bg5 Pin the knight.
Be7
O-O-O Castle on the side where the rook lands on d1, facing d6.
O-O
f4 Prepare e5 and an attack on the king.`},
 {id:"bb4",name:"4...Bb4+",why:"A check that loses time.",m:`
e4
e5
Nf3
Nc6
d4
exd4
Nxd4
Bb4+ Black gives check because it is possible.
c3 Block with gain of time.
Bc5 The bishop has moved twice.
Be3 Protect d4 again. You have a better version of 4...Bc5.
Bb6
Bc4 Easy development.
Nf6
O-O Castle. Black must worry about Nxc6 and Bg5.`},
 {id:"d6",name:"Black plays 3...d6",why:"Black keeps e5 protected and does not take.",m:`
e4
e5
Nf3
Nc6
d4
d6 A passive answer.
Bb5 Pin the knight that protects e5.
Bd7 Black breaks the pin.
Nc3 Develop and keep the tension.
exd4 Black finally takes.
Nxd4 You have more space and freer pieces.
Nf6
O-O Castle, then Re1 and Bg5.`},
 {id:"nxd4nf6",name:"4...Nxd4 and 5...Nf6",why:"Black forgets that e5 comes with tempo.",m:`
e4
e5
Nf3
Nc6
d4
exd4
Nxd4
Nxd4
Qxd4
Nf6 A mistake here.
e5 Your queen protects the pawn, and the knight must run.
Ng8 Back home.
Nc3 Develop. You are far ahead.
Ne7
Bf4 Control d6 and prepare to castle queenside.`},
 {id:"c5",name:"4...Nxd4 and 5...c5",why:"Black chases the queen and leaves holes.",m:`
e4
e5
Nf3
Nc6
d4
exd4
Nxd4
Nxd4
Qxd4
c5 This weakens d5 and d6 for good.
Qe5+ Give check first.
Qe7
Qxe7+ Trade queens. The weaknesses stay.
Bxe7
Nc3 The knight heads for d5 or b5.
d6
Bf4 Attack the weak d6 pawn.
Nf6
O-O-O The rook joins in. The pawn on d6 will not hold.`},
 {id:"nf6early",name:"3...Nf6 and 3...f6",why:"Black does not take on d4.",m:`
e4
e5
Nf3
Nc6
d4
Nf6 Black attacks e4 instead.
dxe5 Take, and attack the knight.
Nxe4
Bc4 Look at f7. Qd5 is coming.
Bc5
Qd5 A double threat: mate on f7 and the knight on e4.
Bxf2+
Ke2 Step up. Black cannot save everything.`},
 {id:"f6",name:"Punish 3...f6",why:"It protects e5 and opens the king.",m:`
e4
e5
Nf3
Nc6
d4
f6 The diagonal to g8 is now open.
Bc4 Take it. Black can no longer castle easily.
exd4
O-O Development comes before the pawn.
Nge7
Nxd4 You are far ahead.`}]},
{id:"scandi",name:"Scandinavian Defence",side:"b",level:"Little theory, one plan",first:"1.e4 d5",
 blurb:"Challenges the centre on move one and leads to the same solid setup in most games.",
 plan:["Play ...Nf6, ...c6, ...Bf5 and ...e6 in that order.","Bring the c8 bishop out before you play ...e6.","The pawn on c6 gives your queen an escape square on c7 or d8.","Castle, then trade a pair of minor pieces to relieve the pressure."],
 lines:[
 {id:"main",name:"Main line, 3...Qa5",why:"What strong players choose.",m:`
e4
d5 Challenge the pawn immediately.
exd5 White takes.
Qxd5 Recapture. The queen is active, but it will be chased.
Nc3 White gains time on the queen.
Qa5 A safe square that pins ideas around c3.
d4 White takes space.
Nf6 Develop and guard e4.
Nf3
c6 An escape route for the queen and control of d5.
Bc4
Bf5 The bishop comes out before ...e6.
Bd2 White prepares a discovered attack on your queen.
e6 Solid. The bishop is already outside.
Nd5 White uncovers an attack on your queen.
Qd8 Step back calmly.
Nxf6+
Qxf6 Everything is developed. Black is solid.`},
 {id:"nf3",name:"White plays 3.Nf3",why:"White delays Nc3.",m:`
e4
d5
exd5
Qxd5
Nf3 White develops the other knight first.
Bg4 Pin it. Your queen is not under attack yet.
Be2 White breaks the pin.
Nc6 Fast development.
d4
O-O-O Castle queenside. The rook now presses on d4, and ...Bxf3 is a real threat.`},
 {id:"advance",name:"White plays 2.e5",why:"The most common way to avoid the main line.",m:`
e4
d5
e5 White gains space and closes the centre.
Bf5 Bring the bishop out first. You are in an improved French.
d4
e6 Now support the centre.
Nf3
c5 Attack the base of the pawn chain.
c3
Nc6 More pressure on d4.
Be2
Qb6 Hits d4 and b2.
O-O
cxd4 Trade before you develop, so that White cannot take on c5.
cxd4
Nge7 The knight goes to f5 or g6. Your position is comfortable.`},
 {id:"nc3",name:"White plays 2.Nc3",why:"White protects e4 with a knight.",m:`
e4
d5
Nc3 White invites you to push.
d4 Gain time on the knight.
Nce2
e5 Take the centre. You have more space.
Ng3
Be6 Develop and cover c4.
Nf3
f6 Protects e5 firmly.`},
 {id:"d3",name:"White plays 2.d3",why:"Very common among beginners.",m:`
e4
d5
d3 White protects e4 quietly.
dxe4 Trade.
dxe4
Qxd1+ Trade queens. White must recapture with the king.
Kxd1 White can no longer castle.
e5 Take your share of the centre.
Nf3
Nc6 Protect e5. You have an easy game.`},
 {id:"d4",name:"White plays 3.d4",why:"White skips Nc3.",m:`
e4
d5
exd5
Qxd5
d4
Nc6 Attack d4 at once. Your queen helps.
Nf3
Bg4 Pin the defender of d4.
Be2
O-O-O Castle with pressure on the d-file.
Nc3 White finally chases the queen.
Qa5 A safe square with an active position.`},
 {id:"nf3trap",name:"White plays 2.Nf3",why:"Take the pawn, then take the centre.",m:`
e4
d5
Nf3 A gambit that many players try.
dxe4 Take it.
Ng5 White wants the pawn back.
e5 Do not cling to the pawn. Take the centre instead.
Nxe4
f5 Chase the knight and gain more space.
Ng3
Nf6 Develop. You own the centre and White has moved one knight four times.`},
 {id:"nd5",name:"2.Nc3 and 3.Nd5",why:"The white knight goes for a walk.",m:`
e4
d5
Nc3
d4
Nd5 White jumps forward.
e6 Chase it.
Nf4
e5 Chase it again. You gain space for free.
Nfe2
Nf6 Attack e4 with a better position.`},
 {id:"bdg",name:"White plays 2.d4",why:"A gambit: take and develop.",m:`
e4
d5
d4 White offers a pawn.
dxe4 Take it.
Nc3
Nf6 Protect the pawn.
f3 White wants open lines.
exf3 Take the second pawn too.
Nxf3
g6 Your bishop will be solid on g7, in front of the king.
Bc4
Bg7 Castle next. You are a pawn up, so trades help you.`},
 {id:"f3",name:"White plays 2.f3",why:"It weakens the white king.",m:`
e4
d5
f3
dxe4 Take.
fxe4
e5 Stop d4 and open the way for ...Qh4+.
Nf3
Bc5 The bishop looks at g1. White cannot castle.
Nxe5 A blunder: the king is too exposed.
Qh4+ Check, and the pawn on e4 falls.
g3
Qxe4+ Check again, with the knight and the rook both attacked.`}]}
];
(function(){
 for(const c of COURSES){const notes={};
  for(const l of c.lines){let path="";l.key=c.id+"/"+l.id;
   l.moves=l.m.trim().split("\n").map(r=>{const i=r.indexOf(" "),s=i<0?r:r.slice(0,i),n=i<0?"":r.slice(i+1).trim();path+=" "+s;if(n)notes[path]=n;return{s,n:n||notes[path]||""}});
   delete l.m}}
})();
if(typeof module!=="undefined")module.exports=COURSES;
