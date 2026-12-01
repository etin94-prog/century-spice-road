// Stockfish.js v19.0.1 (GPL-3.0), loaded only for Hard and Hell.
export function stockfishMove(history, level, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(Error("aborted"));
      return;
    }
    const worker = new Worker(
      new URL(
        "./vendor/stockfish/stockfish-19-lite-single.js",
        import.meta.url,
      ),
    );
    function finish(move, error) {
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      worker.terminate();
      if (error) reject(error);
      else resolve(move);
    }
    const cancel = () => finish(null, Error("aborted"));
    const timeout = setTimeout(
      () => finish(null, Error("engine timeout")),
      14000,
    );
    signal.addEventListener("abort", cancel, { once: true });
    worker.onerror = () => finish(null, Error("engine unavailable"));
    worker.onmessage = ({ data }) => {
      if (data === "uciok") {
        worker.postMessage("setoption name Hash value 16");
        worker.postMessage(
          "setoption name Skill Level value " + (level === "hell" ? 20 : 9),
        );
        worker.postMessage("isready");
      } else if (data === "readyok") {
        worker.postMessage(
          "position startpos" +
            (history.length ? " moves " + history.join(" ") : ""),
        );
        worker.postMessage("go movetime " + (level === "hell" ? 1400 : 420));
      } else if (typeof data === "string" && data.startsWith("bestmove ")) {
        const move = data.split(" ")[1];
        finish({
          from: move.slice(0, 2),
          to: move.slice(2, 4),
          promotion: move[4],
          engine: "Stockfish 19",
        });
      }
    };
    worker.postMessage("uci");
  });
}
