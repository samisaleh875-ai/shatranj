/* endgames-data-en.js — English endgame encyclopedia data, same ids as endgames-data.js. */
window.Endgames = [
 {
  "id": "qk",
  "cat": "mate",
  "title": "King and queen vs king",
  "fen": "7k/8/6K1/8/8/8/8/1Q6 w - - 0 1",
  "goal": "Deliver mate to a lone king with your queen and your king.",
  "idea": "The queen cannot mate on her own. Your king has to stand a knight's move away from the enemy king and cover the queen while she checks. First bring your king up, and at the end the queen checks from a square your king protects.",
  "rule": "The kings are a knight's move apart, and the queen checks from a square next to the enemy king.",
  "steps": [
   "Walk your king up until it is a knight's move from the enemy king.",
   "Watch the opposition: the enemy king has to be the one to move.",
   "The queen gives the final check from a square your king protects."
  ],
  "practice": [
   {
    "fen": "7k/8/6K1/8/8/8/8/1Q6 w - - 0 1",
    "to": "b8",
    "ask": "Move the queen from b1 to b8, that is the final mate.",
    "hint": "Your king on g6 covers g7 and h7.",
    "ok": "Checkmate: the queen is protected by the king."
   },
   {
    "fen": "7k/Q7/6K1/8/8/8/8/8 w - - 0 1",
    "to": "h7",
    "ask": "The same mate on the h-file.",
    "hint": "The king on g6 protects h7.",
    "ok": "Another checkmate."
   }
  ]
 },
 {
  "id": "rk",
  "cat": "mate",
  "title": "King and rook vs king",
  "fen": "7k/8/6K1/8/8/8/8/R7 w - - 0 1",
  "goal": "Mate with the rook once the enemy king reaches the edge.",
  "idea": "The rook cannot mate alone. The idea: the rook cuts off a rank or a file and squeezes the king, your king pushes it back to the edge, and then the check along the edge rank is mate.",
  "rule": "The enemy king is on the edge, your king is a knight's move in front of it, and the rook checks along the edge.",
  "steps": [
   "The rook cuts off a whole rank so the king cannot run.",
   "The king pushes the enemy king back one step at a time to the edge.",
   "The final check comes from the rook along the edge rank."
  ],
  "practice": [
   {
    "fen": "7k/8/6K1/8/8/8/8/R7 w - - 0 1",
    "to": "a8",
    "ask": "Deliver mate with the rook.",
    "hint": "Your king on g6 covers g7 and h7.",
    "ok": "Checkmate with the rook and king."
   },
   {
    "fen": "k7/8/1K6/8/8/8/8/7R w - - 0 1",
    "to": "h8",
    "ask": "The same idea on the other side.",
    "hint": "Your king on b6 covers a7 and b7.",
    "ok": "Another mate."
   }
  ]
 },
 {
  "id": "backrank",
  "cat": "mate",
  "title": "Back-rank mate",
  "fen": "6k1/5ppp/8/8/8/8/5PPP/R6K w - - 0 1",
  "goal": "See the most common mate in chess before it happens to you.",
  "idea": "A king sitting behind its own pawns is boxed in with no escape square. Any check on its rank that nobody can block is mate. The same thing happens to you if you leave your king's rank open.",
  "rule": "One pawn that can move in the king's rank means the back-rank mate is open.",
  "steps": [
   "Look at the enemy king's rank: who is standing on it?",
   "If the barrier is pawns, that rank is weak.",
   "Bring your rook or queen to the same rank and check."
  ],
  "practice": [
   {
    "fen": "6k1/5ppp/8/8/8/8/5PPP/R6K w - - 0 1",
    "to": "a8",
    "ask": "Move the rook from a1 to a8.",
    "hint": "The eighth rank is empty and the enemy king is trapped behind its pawns.",
    "ok": "Checkmate."
   },
   {
    "fen": "7k/6pp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
    "to": "e8",
    "ask": "The same idea from another file.",
    "hint": "The king on h8 is behind two pawns.",
    "ok": "The same mate."
   },
   {
    "fen": "7k/6pp/8/8/8/8/5PPP/3Q3K w - - 0 1",
    "to": "d8",
    "ask": "Now with the queen.",
    "hint": "The queen covers the whole rank.",
    "ok": "Mate with the queen."
   }
  ]
 },
 {
  "id": "smother",
  "cat": "mate",
  "title": "Smothered mate",
  "fen": "6rk/6pp/8/6N1/8/8/8/7K w - - 0 1",
  "goal": "Mate with a single knight, without touching anything else.",
  "idea": "When the enemy king is smothered by its own pieces, the knight mates on its own. The knight is the only piece that attacks squares nobody is watching, and that is what makes this mate possible.",
  "rule": "A king boxed in by its own pieces plus a knight checking from an unattacked square is mate.",
  "steps": [
   "Look at the enemy king: what is blocking it in?",
   "If its own pieces are the block, the knight is enough.",
   "The knight checks from a square no piece can take it from."
  ],
  "practice": [
   {
    "fen": "6rk/6pp/8/6N1/8/8/8/7K w - - 0 1",
    "to": "f7",
    "ask": "Jump the knight from g5 to f7, that is checkmate.",
    "hint": "The king on h8 is boxed in by its own rook and pawns.",
    "ok": "Smothered mate: the king has no square and nobody can take the knight."
   }
  ]
 },
 {
  "id": "qedge",
  "cat": "mate",
  "title": "King and queen: the king on the edge",
  "fen": "7k/Q7/6K1/8/8/8/8/8 w - - 0 1",
  "goal": "Deliver the final mate with the queen once the king is on the edge.",
  "idea": "A king on the edge loses half its squares. The queen checks from a square beside it, protected by your king, and every square the king can reach is covered.",
  "rule": "Enemy king on the edge plus your king a knight's move away plus a protected queen is mate.",
  "steps": [
   "Push the king to the edge with the opposition.",
   "Bring the queen to a square beside the king.",
   "Make sure it is your king that protects the queen."
  ],
  "practice": [
   {
    "fen": "7k/Q7/6K1/8/8/8/8/8 w - - 0 1",
    "to": "h7",
    "ask": "Move the queen to h7 and mate.",
    "hint": "The king on g6 protects h7.",
    "ok": "Checkmate."
   }
  ]
 },
 {
  "id": "promo",
  "cat": "pawn",
  "title": "Pawn promotion",
  "fen": "7k/P7/8/8/8/8/8/7K w - - 0 1",
  "goal": "Take the pawn to the last rank and get a queen in its place.",
  "idea": "A pawn that reaches the eighth rank promotes to any piece: queen, rook, bishop or knight. Most of the time the queen is right, and sometimes a knight mates faster.",
  "rule": "The pawn promotes when it reaches the last rank, and nobody can stop it if the path is clear.",
  "steps": [
   "Clear the path in front of the pawn.",
   "Cover the promotion square if the enemy is close.",
   "Take the queen, unless a knight mates sooner."
  ],
  "practice": [
   {
    "fen": "7k/P7/8/8/8/8/8/7K w - - 0 1",
    "to": "a8",
    "ask": "Take the pawn to a8 and promote it.",
    "hint": "Nothing blocks the a-file.",
    "ok": "The pawn is a queen."
   },
   {
    "fen": "7k/1P6/8/8/8/8/8/7K w - - 0 1",
    "to": "b8",
    "ask": "A pawn on b7. Promote it.",
    "hint": "The enemy king on h8 is far from the path.",
    "ok": "Another promotion."
   }
  ]
 },
 {
  "id": "square",
  "cat": "pawn",
  "title": "The rule of the square",
  "fen": "7k/8/8/P7/8/8/8/7K w - - 0 1",
  "goal": "Tell at a glance whether the enemy king can catch the pawn.",
  "idea": "Draw a square from the pawn to the last rank on the same file. If the enemy king is inside that square it catches the pawn; if it is outside, the pawn gets there first. The rule saves you a lot of counting in endgames.",
  "rule": "Enemy king inside the square means it catches the pawn. Outside the square means the pawn wins.",
  "steps": [
   "Count the pawn's steps to the last rank.",
   "Draw a square of the same width from the pawn.",
   "See whether the enemy king is inside or outside."
  ],
  "practice": []
 },
 {
  "id": "kingfirst",
  "cat": "pawn",
  "title": "King in front of the pawn",
  "fen": "8/8/8/8/8/8/4P3/4K2k w - - 0 1",
  "goal": "Know when to walk the king up and when to push the pawn.",
  "idea": "In a king and pawn ending the king does the work: it goes in front of the pawn, protects it and blocks the enemy king. Pushing the pawn early without support just loses it.",
  "rule": "Your king is in front of the pawn, and the pawn behind it moves once the king has made room.",
  "steps": [
   "Bring your king in front of the pawn.",
   "Take squares away from the enemy king with the opposition.",
   "Push the pawn a step when the path is clear."
  ],
  "practice": []
 },
 {
  "id": "connected",
  "cat": "pawn",
  "title": "Connected pawns",
  "fen": "7k/8/8/8/8/8/1PP5/7K w - - 0 1",
  "goal": "Know why pawns side by side beat two pawns apart.",
  "idea": "Connected pawns protect each other, so the enemy king cannot take either one. One of them advances and the other guards it, and in the end one of them promotes.",
  "rule": "Pawns side by side are one unit. Pawns apart are two easy targets.",
  "steps": [
   "Advance the pawn that is not protected first.",
   "Keep the other one guarding it.",
   "Use the king to make room for promotion."
  ],
  "practice": []
 },
 {
  "id": "rookcage",
  "cat": "rook",
  "title": "The rook cuts off ranks",
  "fen": "8/8/8/4k3/8/8/8/R6K w - - 0 1",
  "goal": "Know how a rook alone stops the king from advancing.",
  "idea": "The rook does not need to take anything to be strong: it cuts off a rank or a file and the enemy king is locked in a small box. The smaller the box, the closer your king gets, until mate.",
  "rule": "The rook cuts off a rank, the king comes closer, and the box shrinks until mate.",
  "steps": [
   "Pick the rank or file that cuts the king's path.",
   "Keep the rook out of the king's reach.",
   "Bring your king up while the rook is safe."
  ],
  "practice": []
 },
 {
  "id": "tworooks",
  "cat": "rook",
  "title": "Two rooks vs king",
  "fen": "7k/8/8/8/8/8/8/R3K1R1 w - - 0 1",
  "goal": "Mate quickly with two rooks and no help from the king.",
  "idea": "Two rooks mate on their own: one cuts off the rank behind the king and the other checks along the rank in front of it. The king steps back one rank at a time until it reaches the edge.",
  "rule": "One rook cuts off, the other checks. Nothing can block the check, so the king keeps walking to the edge.",
  "steps": [
   "One rook cuts off the rank behind the king.",
   "The other rook checks along the rank in front of it.",
   "Repeat until the king reaches the edge."
  ],
  "practice": []
 },
 {
  "id": "bishops",
  "cat": "piece",
  "title": "Two bishops vs king",
  "fen": "7k/5K2/8/8/8/8/8/1BB5 w - - 0 1",
  "goal": "Mate with the two bishops once the enemy king reaches the edge.",
  "idea": "The bishops cover both colours together, so no escape square is left. Your king pushes the enemy king to the edge, one bishop takes away the last square, and the other gives the check.",
  "rule": "Enemy king on the edge plus your king a knight's move away plus a bishop covering the escape square is mate.",
  "steps": [
   "Bring your king up until it is a knight's move from the enemy king.",
   "Keep the enemy king on the edge and let the other bishop cover the escape square.",
   "The first bishop checks along the diagonal."
  ],
  "practice": [
   {
    "fen": "7k/5K2/8/8/8/8/8/1BB5 w - - 0 1",
    "to": "b2",
    "ask": "Move the bishop from c1 to b2 and mate.",
    "hint": "The bishop on b1 covers h7, and your king on f7 covers g8 and g7.",
    "ok": "Checkmate with the two bishops."
   }
  ]
 },
 {
  "id": "bnk",
  "cat": "piece",
  "title": "Bishop and knight vs king",
  "fen": "7k/8/8/8/8/8/8/1B1K1N2 w - - 0 1",
  "goal": "Know that bishop and knight mate, but slowly and precisely.",
  "idea": "Bishop and knight do not cover every square the way two bishops do, so the mate comes in a corner of the bishop's colour. The road is long: push the king to the edge first, then start the mate.",
  "rule": "The king in the corner of the bishop's colour, your king close, and the knight covering the last escape square.",
  "steps": [
   "Push the enemy king to the edge.",
   "Make it walk to the corner of your bishop's colour.",
   "The king and knight take squares away, and the bishop gives the final check."
  ],
  "practice": [
   {
    "fen": "7k/8/8/8/8/8/8/1B1K1N2 w - - 0 1",
    "to": "e2",
    "ask": "Bring the king from d1 to e2.",
    "hint": "It is the king that pushes the enemy king, not the pieces.",
    "ok": "A right first step: the king comes closer."
   }
  ]
 },
 {
  "id": "opposition",
  "cat": "pawn",
  "title": "The opposition",
  "fen": "4k3/8/8/8/8/8/8/4K3 w - - 0 1",
  "goal": "Understand the opposition: whoever has to move gives up a square.",
  "idea": "When the kings face each other with one square between them, the side to move has to give way. This is the most important idea in all king and pawn endings.",
  "rule": "One square between the kings and the enemy to move means you are winning.",
  "steps": [
   "Walk your king until one square separates it from the enemy king.",
   "Make sure it is the enemy's turn.",
   "The enemy king steps back and you take the next square."
  ],
  "practice": [
   {
    "fen": "4k3/8/8/8/8/8/8/4K3 w - - 0 1",
    "to": "e2",
    "ask": "Bring your king from e1 to e2.",
    "hint": "The kings are still far apart, come closer first.",
    "ok": "The king moved a step closer."
   }
  ]
 },
 {
  "id": "kpkwin",
  "cat": "pawn",
  "title": "King and pawn: the king in front of its pawn",
  "fen": "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",
  "goal": "Know when king and pawn win on their own.",
  "idea": "If your king is in front of your pawn and the enemy king is far away, the pawn walks to promotion while the king protects it. The rule: king in front of the pawn wins, king behind the pawn usually draws.",
  "rule": "Your king is in front of the pawn, and the enemy king cannot take the square in front of it.",
  "steps": [
   "Bring your king up before the pawn.",
   "Keep your king in front of the pawn on the same file.",
   "The pawn walks to promotion while your king protects it."
  ],
  "practice": [
   {
    "fen": "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",
    "to": "e4",
    "ask": "Push the pawn from e2 to e4.",
    "hint": "Two steps saves time.",
    "ok": "The pawn advanced."
   }
  ]
 },
 {
  "id": "kpkdraw",
  "cat": "pawn",
  "title": "King and pawn: the defence",
  "fen": "8/8/8/4k3/4P3/4K3/8/8 w - - 0 1",
  "goal": "Know how to defend and draw against a single pawn.",
  "idea": "If the enemy king stands in front of the pawn on the square directly ahead of it, and the pawn has not crossed the fifth rank, the defence draws. The defender stands in front of the pawn and never gives up the square.",
  "rule": "The defending king in front of the pawn plus a pawn that has not advanced means a draw.",
  "steps": [
   "Stand your king in front of the pawn on the same file.",
   "Make sure the pawn owner has to move at the critical moment.",
   "If the pawn advances, step back with it and keep the opposition."
  ],
  "practice": [
   {
    "fen": "8/8/8/4k3/4P3/4K3/8/8 w - - 0 1",
    "to": "d3",
    "ask": "Take your king off the file: from e3 to d3.",
    "hint": "The defending king stands in front of the pawn, not beside it.",
    "ok": "You made room to come back to the opposition."
   }
  ]
 },
 {
  "id": "rookpawn",
  "cat": "pawn",
  "title": "The rook pawn on the edge",
  "fen": "k7/P7/K7/8/8/8/8/8 w - - 0 1",
  "goal": "Know that a rook pawn on the edge draws if the defender stands correctly.",
  "idea": "A rook pawn does not win if the enemy king reaches the corner it promotes on: the king is trapped with no move, and that is stalemate. To win, your king has to be two squares in front of the pawn.",
  "rule": "A pawn on the a- or h-file plus the enemy king in the corner is a draw.",
  "steps": [
   "The defending king goes to the corner the pawn promotes on.",
   "If your king is not in front of the pawn, the draw is certain.",
   "Do not push the pawn early."
  ],
  "practice": [
   {
    "fen": "k7/P7/K7/8/8/8/8/8 w - - 0 1",
    "to": "b6",
    "ask": "Take your king off the edge: from a6 to b6.",
    "hint": "On the edge the king has no room.",
    "ok": "You moved off the edge."
   }
  ]
 },
 {
  "id": "pawnrace",
  "cat": "pawn",
  "title": "The pawn race",
  "fen": "8/8/8/8/1k6/8/P6p/5K2 w - - 0 1",
  "goal": "Count who gets there first before you run.",
  "idea": "In a pawn race the first to promote wins, unless the promotion comes with check or the opponent promotes on the same move. Count the moves before you push.",
  "rule": "Count: each pawn needs as many moves as it has ranks left. Fewer moves wins.",
  "steps": [
   "Count your pawn's moves and the enemy pawn's moves.",
   "If you are first, push straight away.",
   "If the enemy is first, look for a check or a way to stop it."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/1k6/8/P6p/5K2 w - - 0 1",
    "to": "a3",
    "ask": "Push your pawn from a2 to a3.",
    "hint": "Every move counts in the race.",
    "ok": "The pawn moved two squares."
   }
  ]
 },
 {
  "id": "zp",
  "cat": "pawn",
  "title": "The protected passed pawn",
  "fen": "8/8/8/8/3P4/4P3/8/4K2k w - - 0 1",
  "goal": "Know that a protected passed pawn wins on its own.",
  "idea": "A passed pawn guarded by another pawn keeps the enemy king away, and the second pawn guards the first. The rule: connected passed pawns win without help from the king.",
  "rule": "A passed pawn plus a pawn guarding it means the lone king can do nothing.",
  "steps": [
   "Keep the pawns side by side on the same rank.",
   "Push the passed pawn a step.",
   "If the king attacks the guarded pawn, move the other one."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/3P4/4P3/8/4K2k w - - 0 1",
    "to": "d5",
    "ask": "Push the passed pawn from d4 to d5.",
    "hint": "The pawn on e3 guards d4.",
    "ok": "The passed pawn advanced."
   }
  ]
 },
 {
  "id": "twopawns",
  "cat": "pawn",
  "title": "Two pawns against one",
  "fen": "8/8/8/4k3/4p3/4P3/4P3/4K3 w - - 0 1",
  "goal": "Know why two pawns against one usually win.",
  "idea": "Two pawns against one: the enemy cannot stop both. If it takes one, the other walks. What matters is that your king is close enough to protect the pawn that is left.",
  "rule": "Two connected pawns against one pawn wins if the king is close.",
  "steps": [
   "Bring your king closer.",
   "Keep the pawns side by side.",
   "If the enemy takes one, the other goes on."
  ],
  "practice": [
   {
    "fen": "8/8/8/4k3/4p3/4P3/4P3/4K3 w - - 0 1",
    "to": "d1",
    "ask": "Move the king from e1 to d1 to come closer to the wing.",
    "hint": "The king is what protects the pawn that is left.",
    "ok": "The king headed for the pawns."
   }
  ]
 },
 {
  "id": "bishopwrong",
  "cat": "piece",
  "title": "The wrong bishop",
  "fen": "7k/8/8/8/8/8/P7/2B4K w - - 0 1",
  "goal": "Know when a bishop and a rook pawn cannot win.",
  "idea": "If the pawn is on the a- or h-file and the bishop is not on the colour of the promotion square, the defending king sits in the corner the bishop can never reach, and the position is a draw even with an extra bishop.",
  "rule": "A rook pawn plus a bishop of the wrong colour plus the enemy king in the corner is a draw.",
  "steps": [
   "Look at the colour of the promotion square.",
   "If your bishop is on the other colour, there is no mate.",
   "The fix: put the pawn on another file, or change the bishop."
  ],
  "practice": [
   {
    "fen": "7k/8/8/8/8/8/P7/2B4K w - - 0 1",
    "to": "d2",
    "ask": "Move the bishop from c1 to d2.",
    "hint": "This bishop does not cover the pawn's promotion square.",
    "ok": "The bishop moved."
   }
  ]
 },
 {
  "id": "rookvspawn",
  "cat": "rook",
  "title": "Rook against a pawn",
  "fen": "8/8/8/8/8/4k3/4p3/4K2R w - - 0 1",
  "goal": "Stop a pawn close to promotion with a rook.",
  "idea": "The rook attacks the pawn from behind or from the side, and when the king protects the pawn the rook checks from far away, steps aside and comes back. The rule: the rook works from a distance, never up close.",
  "rule": "The rook attacks the pawn from the file behind it, and steps away with a check when the king comes near.",
  "steps": [
   "Put the rook on the pawn's file, behind the pawn.",
   "When the king comes closer, check from a distance and go back.",
   "Repeat until your king arrives or you take the pawn."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/8/4k3/4p3/4K2R w - - 0 1",
    "to": "h8",
    "ask": "Move the rook from h1 to h8.",
    "hint": "The rook works from a distance, not next to the king.",
    "ok": "The rook is far away and attacking along the file."
   }
  ]
 },
 {
  "id": "bridge",
  "cat": "rook",
  "title": "Building the bridge",
  "fen": "3k4/3P4/3K4/8/8/8/8/R7 w - - 0 1",
  "goal": "Build the bridge so the promoting pawn is protected.",
  "idea": "The king stands in front of its pawn and protects it, but it cannot move. The fix: the rook comes to the fourth rank beside the king, so the rook protects the pawn and the king is free to move.",
  "rule": "Rook on the fourth rank, the king beside it, the pawn on the seventh rank: that wins.",
  "steps": [
   "The rook goes to the fourth rank.",
   "The king goes up to the sixth rank.",
   "The rook drops to the seventh rank and protects the pawn."
  ],
  "practice": [
   {
    "fen": "3k4/3P4/3K4/8/8/8/8/R7 w - - 0 1",
    "to": "a4",
    "ask": "Take the rook from a1 to a4.",
    "hint": "The fourth rank is where the bridge is built.",
    "ok": "The rook is ready for the bridge."
   }
  ]
 },
 {
  "id": "philidor",
  "cat": "rook",
  "title": "The Philidor defence",
  "fen": "8/8/8/4k3/4p3/8/4K3/7R w - - 0 1",
  "goal": "Defend correctly against a pawn close to promotion with the rook.",
  "idea": "In the Philidor defence the defender puts the rook on the third rank to stop the king advancing, and when the king tries to pass, the rook checks from behind. It is the best defence against a pawn on a file.",
  "rule": "The defending rook on the third rank plus the king in front of the pawn usually draws.",
  "steps": [
   "The rook takes the third rank.",
   "When the king advances, the rook steps away and comes back with a check.",
   "Return to the third rank again."
  ],
  "practice": [
   {
    "fen": "8/8/8/4k3/4p3/8/4K3/7R w - - 0 1",
    "to": "h3",
    "ask": "Drop the rook from h1 to h3.",
    "hint": "The third rank is what stops the king.",
    "ok": "The rook is on the third rank."
   }
  ]
 },
 {
  "id": "qvspawn",
  "cat": "queen",
  "title": "Queen against a pawn close to promotion",
  "fen": "8/8/8/8/8/1k6/1p6/Q6K w - - 0 1",
  "goal": "Stop a pawn on the seventh rank with the queen alone.",
  "idea": "The queen alone stops any pawn that is not on the edge: she sits behind the pawn and keeps the king from coming up, and when the king steps away she checks and comes back. The method: drag the king away from the pawn, then take the pawn.",
  "rule": "Queen behind the pawn plus a check whenever the king moves away stops the pawn.",
  "steps": [
   "Put the queen behind the pawn on the same file.",
   "If the king comes near, step away with a check.",
   "Drag the king away and take the pawn."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/8/1k6/1p6/Q6K w - - 0 1",
    "to": "b1",
    "ask": "Put the queen behind the pawn: from a1 to b1.",
    "hint": "From behind the pawn the queen keeps the king from advancing.",
    "ok": "The queen is behind the pawn."
   }
  ]
 },
 {
  "id": "trap_stalemate",
  "cat": "mate",
  "title": "The stalemate trap",
  "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
  "goal": "Do not fall into stalemate while a queen up.",
  "idea": "When the enemy king is boxed in with no legal move and you are not giving check, the position is stalemate and a draw. The most common mistake: bringing the queen or the king one square too close at the last moment.",
  "rule": "Before any move in the endgame: if the enemy is not in check and cannot move, that is not mate, it is stalemate.",
  "steps": [
   "Make sure the enemy king is in check before you celebrate.",
   "Leave it at least one square if you are not checking.",
   "The queen checks from a square your king protects."
  ],
  "practice": [
   {
    "fen": "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
    "to": "g7",
    "ask": "Instead of stalemate, mate: queen from f7 to g7.",
    "hint": "The queen is beside the king, and your king on g6 protects her.",
    "ok": "A correct checkmate."
   }
  ]
 },
 {
  "id": "knightcheck",
  "cat": "piece",
  "title": "The knight checks from where nobody looks",
  "fen": "7k/8/8/6N1/8/8/8/7K w - - 0 1",
  "goal": "Know that the knight checks without standing in front of the king.",
  "idea": "The knight is the only piece that attacks without touching the line. That makes a knight check hard to see, and deadly in endgames when the king is alone.",
  "rule": "The knight attacks eight squares, and none of them is on a straight line from where it stands.",
  "steps": [
   "Look at the squares the knight can reach.",
   "Put the knight on a square where it attacks the king.",
   "Make sure the king cannot take the knight."
  ],
  "practice": [
   {
    "fen": "7k/8/8/6N1/8/8/8/7K w - - 0 1",
    "to": "f7",
    "ask": "Move the knight from g5 to f7 and give check.",
    "hint": "The knight on f7 attacks h8.",
    "ok": "Check from the knight."
   }
  ]
 },
 {
  "id": "luft",
  "cat": "mate",
  "title": "Make a flight square for your king",
  "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
  "goal": "Protect yourself from the back-rank mate before it happens.",
  "idea": "A king behind its own pawns has no escape square, and any check on that rank is mate. The fix is simple: move one pawn in the king's rank to make a flight square (luft).",
  "rule": "One pawn that can move in the king's rank is the door the back-rank mate comes through.",
  "steps": [
   "Look at your king's rank: all pawns?",
   "Move one of them a single step.",
   "Keep that square free for the king."
  ],
  "practice": [
   {
    "fen": "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1",
    "to": "h3",
    "ask": "Move the h-pawn from h2 to h3.",
    "hint": "The h2 square becomes the king's escape.",
    "ok": "You made a flight square."
   }
  ]
 },
 {
  "id": "activerook",
  "cat": "rook",
  "title": "The active rook behind the pawn",
  "fen": "8/8/8/8/8/4k3/4p3/R3K3 w - - 0 1",
  "goal": "Know that an active rook beats a passive one.",
  "idea": "A rook that sits behind the pawn attacks it every move, and the king cannot advance. A rook that stays back to guard a pawn is passive and losing. The rule: the active rook stops the pawn.",
  "rule": "Rook behind the pawn is active. Rook in front of the pawn is passive.",
  "steps": [
   "Put the rook behind the pawn.",
   "Every time the king advances, check and step away.",
   "Bring your king closer to help."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/8/4k3/4p3/R3K3 w - - 0 1",
    "to": "a3",
    "ask": "Drop the rook from a1 to a3 and give check.",
    "hint": "The third rank stops the king from advancing.",
    "ok": "Check from behind the pawn."
   }
  ]
 },
 {
  "id": "breakthrough",
  "cat": "pawn",
  "title": "The pawn breakthrough",
  "fen": "8/8/8/8/3P4/4P3/8/3K1k2 w - - 0 1",
  "goal": "Make a passed pawn without help from the pieces.",
  "idea": "When your pawns are side by side and the king faces them, a breakthrough makes a passed pawn: push the middle pawn, and if the enemy takes it, the other pawn walks through.",
  "rule": "Two connected pawns plus the king nearby means the breakthrough wins.",
  "steps": [
   "Push the pawn nearest the king.",
   "If the enemy takes, take back with the other pawn.",
   "The passed pawn goes on alone."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/3P4/4P3/8/3K1k2 w - - 0 1",
    "to": "e4",
    "ask": "Push the pawn from e3 to e4.",
    "hint": "The breakthrough starts by pushing the middle pawn.",
    "ok": "The breakthrough has started."
   }
  ]
 },
 {
  "id": "kpk_vs_kpk",
  "cat": "pawn",
  "title": "The opposition decides the ending",
  "fen": "8/8/8/3k4/8/3K4/3P4/8 w - - 0 1",
  "goal": "Know that the opposition in a two-pawn ending decides who wins.",
  "idea": "In an ending where each side has a pawn, whoever wins the opposition walks in with the king and takes the enemy pawn. The distance between the kings is the whole story.",
  "rule": "The king that wins the opposition gets into the enemy's squares.",
  "steps": [
   "Keep your king facing the enemy king.",
   "Make sure the enemy has to move at the critical moment.",
   "Walk in and take the pawn."
  ],
  "practice": [
   {
    "fen": "8/8/8/3k4/8/3K4/3P4/8 w - - 0 1",
    "to": "c3",
    "ask": "Move the king from d3 to c3.",
    "hint": "Change the file to win the opposition.",
    "ok": "You gained ground on the wing."
   }
  ]
 },
 {
  "id": "rook_seventh",
  "cat": "rook",
  "title": "The rook on the seventh rank",
  "fen": "6k1/4Rppp/8/8/8/8/5PPP/6K1 w - - 0 1",
  "goal": "Know that a rook on the seventh rank hits every enemy pawn from behind.",
  "idea": "A rook on the seventh rank attacks the pawns from the square behind them, so a pawn cannot advance without being taken. The enemy has to freeze its king to guard the pawns, and you gain time to bring your king up.",
  "rule": "A rook on the seventh means the enemy pawns cannot advance.",
  "steps": [
   "Put the rook on the seventh rank behind the pawns.",
   "Bring your king up to support it.",
   "If the enemy moves a pawn, take it or attack it."
  ],
  "practice": [
   {
    "fen": "6k1/4Rppp/8/8/8/8/5PPP/6K1 w - - 0 1",
    "to": "b7",
    "ask": "Move the rook from e7 to b7 along the seventh rank.",
    "hint": "A rook on the seventh works on both wings.",
    "ok": "The rook on b7 hits f7 and h7 from behind."
   }
  ]
 },
 {
  "id": "knight_blockade",
  "cat": "piece",
  "title": "The knight blockades a passed pawn",
  "fen": "k7/8/8/3p4/8/5N2/6K1/8 w - - 0 1",
  "goal": "Know that the knight is the best blockader, because it attacks the square in front of it without being tied down.",
  "idea": "A passed pawn is stopped on the square directly in front of it. A knight is comfortable while blockading, and it attacks other squares too, unlike a rook or a queen that get tied to the pawn.",
  "rule": "Blockade the passed pawn with a knight on the square in front of it.",
  "steps": [
   "Find the square directly in front of the pawn.",
   "Put the knight there.",
   "Support the knight if the enemy attacks it with the king."
  ],
  "practice": [
   {
    "fen": "k7/8/8/3p4/8/5N2/6K1/8 w - - 0 1",
    "to": "d4",
    "ask": "Jump the knight from f3 to d4, the square in front of the pawn.",
    "hint": "The square in front of the pawn on the d-file is d4.",
    "ok": "The knight on d4 blocks the pawn and attacks c6 and e6."
   }
  ]
 },
 {
  "id": "distant_opposition",
  "cat": "pawn",
  "title": "Distant opposition",
  "fen": "8/8/4k3/8/8/4K3/8/8 w - - 0 1",
  "goal": "Win the opposition from far away, before the kings meet.",
  "idea": "The opposition does not need the kings to be touching. When an even number of squares separates them and the enemy has to move, you have won the distant opposition, and the first side to step closer loses ground.",
  "rule": "The same number of squares between the kings plus the enemy to move means the opposition is yours.",
  "steps": [
   "Keep an odd number of squares between you and the enemy king.",
   "Make sure it is the enemy's turn.",
   "Step closer when the enemy steps back."
  ],
  "practice": [
   {
    "fen": "8/8/4k3/8/8/4K3/8/8 w - - 0 1",
    "to": "e4",
    "ask": "Bring the king from e3 to e4.",
    "hint": "The kings will be one square apart with the enemy to move.",
    "ok": "Now the enemy king is the one that has to step back."
   }
  ]
 },
 {
  "id": "knight_fork_pawn",
  "cat": "piece",
  "title": "Knight fork on king and pawn",
  "fen": "k7/8/1p6/1p1N4/8/8/8/5K2 w - - 0 1",
  "goal": "Stop two running pawns with one fork.",
  "idea": "The knight attacks two things at once: a check on the king and an attack on the pawn. The enemy has to answer the check, and you take the pawn on the next move.",
  "rule": "The check first, then take the pawn.",
  "steps": [
   "Find the knight square that attacks the king and the pawn together.",
   "Play it as a check.",
   "When the king moves, take the pawn."
  ],
  "practice": [
   {
    "fen": "k7/8/1p6/1p1N4/8/8/8/5K2 w - - 0 1",
    "to": "c7",
    "ask": "Jump the knight from d5 to c7: check to the king on a8 and an attack on the pawn on b5.",
    "hint": "c7 attacks a8 and b5 at the same time.",
    "ok": "A fork: the king has to move, and you take b5."
   }
  ]
 },
 {
  "id": "pawn_majority",
  "cat": "pawn",
  "title": "A pawn majority on one wing",
  "fen": "8/8/8/8/8/1P6/1PP2PPP/3K1k2 w - - 0 1",
  "goal": "Know that a wing majority makes a passed pawn if you push them together.",
  "idea": "When you have more pawns on one wing, you push them together and squeeze. The enemy cannot stop the whole advance, and in the end one pawn gets through and becomes passed.",
  "rule": "A pawn majority on a wing makes a passed pawn.",
  "steps": [
   "Push the pawn in front first.",
   "Bring your king to support.",
   "If the enemy takes, take back with the other and go through."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/8/1P6/1PP2PPP/3K1k2 w - - 0 1",
    "to": "b4",
    "ask": "Push the pawn from b3 to b4, the first step of the majority.",
    "hint": "The wing has three pawns against one.",
    "ok": "The majority has started moving."
   }
  ]
 },
 {
  "id": "king_activity",
  "cat": "pawn",
  "title": "The active king wins the ending",
  "fen": "8/8/4k3/8/4P3/8/4K3/8 w - - 0 1",
  "goal": "Know that in the endgame the king is a working piece, not something to hide.",
  "idea": "In the opening the king hides, in the endgame it is the opposite: the king that comes up and stands in front of its pawn is the one that wins. A king asleep on the edge loses positions that were won.",
  "rule": "In the endgame the king has to come close to the pawn and to the enemy king.",
  "steps": [
   "Take your king off the edge.",
   "Walk it behind your pawn to support it.",
   "Take the opposition at the right moment."
  ],
  "practice": [
   {
    "fen": "8/8/4k3/8/4P3/8/4K3/8 w - - 0 1",
    "to": "e3",
    "ask": "Bring the king from e2 to e3, next to the pawn.",
    "hint": "The king belongs behind the pawn or beside it.",
    "ok": "The king is active and holding the road."
   }
  ]
 },
 {
  "id": "rook_cut",
  "cat": "rook",
  "title": "Cut the king off with the rook",
  "fen": "8/8/8/3k4/8/8/8/R5K1 w - - 0 1",
  "goal": "Know that the rook cages the enemy king when it cuts its path.",
  "idea": "The rook does not need to attack to do work. When it takes a file or a rank and cuts the king's path, the king is caged and cannot help its pawns. That is the first step in any rook ending.",
  "rule": "Cut the enemy king off before you run after the pawns.",
  "steps": [
   "See where the enemy king wants to go.",
   "Put the rook on the file or rank that cuts it.",
   "Move your own king freely on the other wing."
  ],
  "practice": [
   {
    "fen": "8/8/8/3k4/8/8/8/R5K1 w - - 0 1",
    "to": "a5",
    "ask": "Move the rook from a1 to a5: a check and a cut on the fifth rank at the same time.",
    "hint": "The rook on a5 checks and keeps the king from crossing.",
    "ok": "The king is cut off: it cannot cross the fifth rank."
   }
  ]
 },
 {
  "id": "bishop_vs_knight",
  "cat": "piece",
  "title": "Bishop or knight in the endgame",
  "fen": "8/8/4k3/8/8/2N1B3/8/6K1 w - - 0 1",
  "goal": "Know how to choose: the bishop in open positions, the knight in closed ones.",
  "idea": "The bishop works across the whole board, so it is better when the pawns are on both wings. The knight hops around nearby squares, so it is better in closed positions with many pawns in the middle.",
  "rule": "Open board means the bishop. Closed board means the knight.",
  "steps": [
   "Look at the pawns: one wing or two?",
   "If open, keep the bishop free on a long diagonal.",
   "If closed, bring the knight to a strong square."
  ],
  "practice": [
   {
    "fen": "8/8/4k3/8/8/2N1B3/8/6K1 w - - 0 1",
    "to": "d4",
    "ask": "Move the bishop from e3 to d4, onto the long diagonal.",
    "hint": "The bishop strengthens the diagonal where most of the pawns are.",
    "ok": "The bishop is on an open diagonal."
   }
  ]
 },
 {
  "id": "two_connected_seventh",
  "cat": "rook",
  "title": "Two connected pawns against a rook",
  "fen": "4r3/8/2PP4/8/8/8/8/K6k w - - 0 1",
  "goal": "Know that two connected pawns on the sixth or seventh beat a rook on its own.",
  "idea": "A rook stops one pawn, but two connected pawns support each other. As soon as they reach the sixth rank the rook cannot hold them alone, and every attempt costs the rook.",
  "rule": "Two connected pawns on the sixth rank are stronger than a rook.",
  "steps": [
   "Push the pawn that is not protected first.",
   "Let the other one support it.",
   "Run one of them to the promotion square."
  ],
  "practice": [
   {
    "fen": "4r3/8/2PP4/8/8/8/8/K6k w - - 0 1",
    "to": "c7",
    "ask": "Push the pawn from c6 to c7, one step from promotion.",
    "hint": "d6 supports c7, so the rook cannot take it.",
    "ok": "c7 is protected by d6 and cannot be stopped."
   }
  ]
 },
 {
  "id": "opposite_bishops_draw",
  "cat": "piece",
  "title": "Opposite-coloured bishops: a draw",
  "fen": "8/8/4k3/8/8/2B5/4P3/4K2b w - - 0 1",
  "goal": "Know why a position with bishops on opposite colours draws even with an extra pawn.",
  "idea": "Each bishop controls one colour, so neither can attack the other's squares. The king defends one colour and the bishop the other, and the extra pawn cannot get through.",
  "rule": "Bishops on opposite colours plus a defending king usually draws.",
  "steps": [
   "Put your bishop on the diagonal that covers the promotion squares.",
   "Keep your king in the middle.",
   "Never let the pawn through on your bishop's colour."
  ],
  "practice": [
   {
    "fen": "8/8/4k3/8/8/2B5/4P3/4K2b w - - 0 1",
    "to": "d4",
    "ask": "Move the bishop from c3 to d4, onto the diagonal that covers the promotion squares.",
    "hint": "The bishop has to be on the same colour as the promotion square.",
    "ok": "The bishop on d4 closes the road for the pawn."
   }
  ]
 },
 {
  "id": "doubled_pawns_end",
  "cat": "pawn",
  "title": "Doubled pawns in the endgame",
  "fen": "8/8/4k3/8/2P5/2P5/8/4K3 w - - 0 1",
  "goal": "Know that doubled pawns alone do not make a passed pawn, and the king has to help.",
  "idea": "The rear pawn is stuck behind the one in front, so it cannot get through. The fix is to bring the king up to support the front pawn, with the rear pawn as a reserve.",
  "rule": "Doubled pawns need a king, not a passed pawn.",
  "steps": [
   "Bring your king towards the pawns.",
   "Push the front pawn.",
   "Use the rear pawn as support or as a second threat."
  ],
  "practice": [
   {
    "fen": "8/8/4k3/8/2P5/2P5/8/4K3 w - - 0 1",
    "to": "e2",
    "ask": "Bring the king from e1 to e2, it has to support the pawns.",
    "hint": "The pawns will not get through on their own.",
    "ok": "The king is on the right road."
   }
  ]
 },
 {
  "id": "rook_pawn_defense",
  "cat": "rook",
  "title": "The rook stops promotion from the first rank",
  "fen": "8/8/8/8/8/8/p6R/K1k5 w - - 0 1",
  "goal": "Know how to sit on the first rank with the rook and block the pawn's road.",
  "idea": "A pawn about to promote is stopped if the rook waits on the first rank: any promotion gets taken by the rook, and your king shields the rook from checks.",
  "rule": "A rook on the first rank means the pawn does not promote.",
  "steps": [
   "Drop the rook to the first rank.",
   "Keep your king beside it or behind it.",
   "When the pawn promotes, take the queen."
  ],
  "practice": [
   {
    "fen": "8/8/8/8/8/8/p6R/K1k5 w - - 0 1",
    "to": "h1",
    "ask": "Drop the rook from h2 to h1, on the first rank.",
    "hint": "The first rank is the line the pawn promotes on.",
    "ok": "The rook on h1 blocked the promotion."
   }
  ]
 },
 {
  "id": "outside_passer_pawn",
  "cat": "pawn",
  "title": "The outside passed pawn",
  "fen": "8/8/4k3/8/P7/8/4K3/8 w - - 0 1",
  "goal": "Know that an outside passed pawn pulls the enemy king away and leaves you the rest of the board.",
  "idea": "A passed pawn on the far wing forces the enemy king to walk after it. You take your own king to the other wing and eat the enemy pawns. This is the most important idea in pawn endings.",
  "rule": "A distant passed pawn keeps the enemy king busy while you are free.",
  "steps": [
   "Push the passed pawn.",
   "Walk your king towards the enemy pawns.",
   "If the enemy king goes after the pawn, eat the other wing."
  ],
  "practice": [
   {
    "fen": "8/8/4k3/8/P7/8/4K3/8 w - - 0 1",
    "to": "a5",
    "ask": "Push the passed pawn from a4 to a5.",
    "hint": "Every step brings the pawn closer to promotion.",
    "ok": "The pawn is closer, and the enemy king has to deal with it."
   }
  ]
 }
];
