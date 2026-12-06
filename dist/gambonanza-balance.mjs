// See GAMBONANZA-AUDIT.md for the observations and the estimated weights.
export const tokens=[
 {kind:'slot',tier:1,cost:4},{kind:'slot',tier:2,cost:7},{kind:'slot',tier:3,cost:10},
 {kind:'pin',tier:1,cost:4},{kind:'pin',tier:2,cost:6},{kind:'capsule',tier:1,cost:5}
]
export const rarityWeights={
 // Smoothed estimate from 21 legible (selection-biased) shop tooltips.
 shop:{Common:45,Rare:45,Epic:10},
 cave:{Common:43,Rare:42,Epic:10,Legendary:5},
 capsule:{Common:40,Rare:30,Epic:20,Legendary:11}
}
export const pieceWeights={
 start:{P:30,N:20,B:20,K:15,R:10,Q:5},
 transform:{P:30,N:20,B:20,K:15,R:10,Q:5},
 shop:{P:1,N:1,B:1,R:1,K:1,Q:1},
 reel:{P:30,N:20,B:20,K:15,R:10,Q:5}
}
export const rewardByRound=[2,3,4,5,6]
export const crumbleDelay=enhanced=>enhanced?10:5
export function weighted(weights,roll,allowed=()=>true){
 const entries=Object.entries(weights).filter(([key,weight])=>weight>0&&allowed(key))
 let cursor=roll*entries.reduce((sum,[,weight])=>sum+weight,0)
 for(const [key,weight] of entries){
  cursor-=weight
  if(cursor<0)return key
 }
}

// One pool per game, back rank first. Suffixes encode enemy traits.
// 104 wiki diagrams plus the second boss seen at 21:20 in Azuw_D-_RW4.
export const formations=[
 [[".P.P."],["P...P"],[".....","P...P"],[".....",".P.P."]],
 [["P.P.P",".P.P."],[".P.P.","P.P.P"],["PPPPP"],[".PPP.","P...P"],["P...P",".PPP."]],
 [["P.R.P",".P.P."],["P.N.P",".P.P."],["P.B.P",".P.P."],[".P.P.","P.R.P"],[".P.P.","P.N.P"],[".P.P.","P.B.P"],["NP...","PP..."],["...PN","...PP"]],
 [[".R.R.","P.P.P"],[".N.N.","P.P.P"],[".B.B.","P.P.P"],["R...R","P.P.P"],["B...B","P.P.P"]],
 [["Re...R",".B.B."],["Ne...N",".R.R."],["..Ne..",".R.R."],["..Ke..",".B.B."]],
 [["....P.","...RKmR","....P."],[".P....","RKcR...",".P...."],["...P..","..RKcR.","...P.."],["..P...",".RKcR..","..P..."],["B....B",".Km..K."],[".B..B.",".K..Ki."],[".B..B.","..KcK.."]],
 [["R....Rc","..NN.."],["R....Nc","..NR.."],[".Pc..P.","RR..RR"],["R....B",".B..Rc."],["..NNc..","N....N"]],
 [["..NN..",".RBBR."],["..KK..",".RBBR."],["BK..KB","..KK.."],["NK..KN","..KK.."]],
 [["PQiP...","PPP..."],["...PQcP","...PPP"],["Pm.RR.Pc","......","..PP.."],["..PP..","..RR..","..PmPc.."],["......","..PPi..",".PmBBPc."]],
 [[".NRRNe.","PPPPPP"],[".NBBNe.","PPPPPP"],[".NPPNe.","PBPPBP"],[".NRRNe.","RPPPPR"],["PNRRNeP",".PPPP."]],
 [["..NQeN..","..PPP.."],["..RQeR..","..PPP.."],["RQeR....","PPP...."],["....NQeN","....PPP"],["NQeN....","PPP...."],["....RQeR","....PPP"]],
 [["R.NKiN.R",".......","..PPP.."],["B.RKiR.B",".......","..PPP.."],["..N.N..","B..Ki..B","..PPP.."],["..N.N..","N..Ki..N","..PPP.."]],
 [["..RKR..",".Q.R.Qc."],["..RKR..",".Qc.R.Q."],["..RNR..",".Q.R.Q."]],
 [[".N.Q.N.","PPBPBPP"],[".R.Q.R.","PPBPBPP"],[".R.Q.R.","PP.P.PP","..B.B.."],["...Q...","PPBPBPP",".R...R."]],
 [["RNBQeBNR",".PPPPP."],["NRNQeNRN",".PPPPP."],["KRNQeNRK",".PPPPP."],["NRKQeKRN",".PPPPP."]],
 [["NRiN..NRN","PPP..PPP"],["NRcN..NRN","PPP..PPP"],["NRN..NRcN","PPP..PPP"],["NRN..NRiN","PPP..PPP"]],
 [[".P....P.","PQcP..PQP",".P....P."],[".P....P.","PQP..PQcP",".P....P."],[".Pc....P.","PQP..PQP",".P....P."],[".P....Pc.","PQP..PQP",".P....P."]],
 [["B.RKiKR.B",".P.PP.P."],["B.NKKcN.B",".P.PP.P."],["N.PKKmP.N","..NPPN.."]],
 [["RPNQQiNPR","...PP..."],["RPNQcQNPR","...PP..."]],
 [["RBNQeQNBR","P.P.P.P.",".P.P.P.P"],["RBNQeQNRB","P.P.P.P.",".P.P.P.P"],["RPNQeQNPR","P.B.B.P.",".P.P.P.P"]],
 [["Q.N..N.Q","PQP..PQP","...PP..."]],
 [["PB....BP","P.PNNP.P",".P.RR.P."]],
 [["BN.PP.NB",".Kc.PP.Km.","Q......Q"]],
 [[".RB..BR.",".Pm.QQ.Pm.","K.K..K.K"]],
 [["RNBKQeBNR","P.P..P.P",".P.PP.P."]],
 [["R.NQQNc.R",".KeB..BK.",".P.PP.P."],["R.NcQQN.R",".KB..BKe.",".P.PP.P."]],
 [[".N.QeQ.N.","PPPiPPPmPP",".R.RR.R."],[".N.QQe.N.","PPNcPPNiPP",".R.RR.R."]],
 [["KKK..KKK","KQcK..KQiK","KKeK..KKK"],["KKK..KKK","KQmK..KQcK","KKK..KKeK"]],
 [["R.NeQNQ.R","PPPPcPm.N.",".N.PPPPP"],["R.NQNeQ.R","PPPPmPc.N.",".N.PPPPP"]],
 [["NQcR..RQeN","P.PPPP.P",".QmPPPPQi."],["NQmR..RQcN","P.PPPP.P",".QiPPPPQe."],["NQiR..RQmN","P.PPPP.P",".QePPPPQc."]]
]
