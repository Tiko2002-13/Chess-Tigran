function movements(piece) {
   const moveHandlers = {
      "pawn" : pawnMoves,
      "rook" : rookMoves,
      "knight" : knightMoves,
      "bishop" : bishopMoves,
      "king" : kingMoves,
      "queen" : queenMoves
   }

   function availableMovements(moves) {
    return {
        canGoTop : moves.canGoTop,
        canGoSide: moves.canGoSide,
        canGoDiagonal : moves.canGoDiagonal,
        canGoBack: moves.canGoBack,
        canHitTop: moves.canHitTop,
        canHitSide: moves.canHitSide,
        canHitDiagonal: moves.canHitDiagonal,
        canHitBack: moves.canHitBack,
        canHitOneSquareOnly: moves.canHitOneSquareOnly 
      }
   }

   function pawnMoves() {
      return availableMovements({
        canGoTop: true,
        canGoSide: false,
        canGoDiagonal: false,
        canGoBack: false,
        canHitTop: false,
        canHitSide: false,
        canHitDiagonal: true,
        canHitBack: false,
        canHitOneSquareOnly: true
      })
   }

   function rookMoves() {
    return availableMovements({
      canGoTop: true,
      canGoSide: true,
      canGoDiagonal: false,
      canGoBack: true,
      canHitTop: true,
      canHitSide: true,
      canHitDiagonal: false,
      canHitBack: true,
      canHitOneSquareOnly: false
    })
 }

 function bishopMoves() {
    return availableMovements({
      canGoTop: false,
      canGoSide: false,
      canGoDiagonal: true,
      canGoBack: false,
      canHitTop: false,
      canHitSide: false,
      canHitDiagonal: true,
      canHitBack: false,
      canHitOneSquareOnly: false
    })
 }

 function queenMoves() {
    return availableMovements({
      canGoTop: true,
      canGoSide: true,
      canGoDiagonal: true,
      canGoBack: true,
      canHitTop: true,
      canHitSide: true,
      canHitDiagonal: true,
      canHitBack: true,
      canHitOneSquareOnly: false
    })
 }

 function kingMoves() {
    return availableMovements({
      canGoTop: true,
      canGoSide: true,
      canGoDiagonal: true,
      canGoBack: true,
      canHitTop: true,
      canHitSide: true,
      canHitDiagonal: true,
      canHitBack: true,
      canHitOneSquareOnly: true
    })
 }

 function knightMoves() {
    return availableMovements({
      canGoTop: false,
      canGoSide: false,
      canGoDiagonal: false,
      canGoBack: false,
      canHitTop: false,
      canHitSide: false,
      canHitDiagonal: false,
      canHitBack: false,
      canHitOneSquareOnly: false
    })
 }

 return moveHandlers[piece]();
}


export default movements;