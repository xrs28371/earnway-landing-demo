importScripts("rules.js?v=1231r14");
onmessage = ({data:[board,d]}) => {
  let choice = best(board,-1,d);
  if (d === 5) {
    // Compare the strongest counters and our best recapture.
    let high = -Infinity;
    const deadline = performance.now()+650;
    for (const [i,j] of moves(board,-1).sort((a,b)=>value(board[b[1]])-value(board[a[1]]))) {
      const next = moved(board,i,j);
      let low = Infinity;
      for (const [u,v] of moves(next,1)) {
        const reply = moved(next,u,v);
        let gain = -20000;
        for (const [,to] of moves(reply,-1)) gain = Math.max(gain,value(reply[to]));
        low = Math.min(low,value(board[j])-value(next[v])+gain*.82+(check(next,1)?2:0));
        if (low<=high) break;
        if (performance.now()>deadline) return postMessage(choice);
      }
      if (low>high) { high=low; choice=[i,j]; }
    }
  }
  postMessage(choice);
};
