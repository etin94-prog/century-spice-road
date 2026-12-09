// Stockfish.js v19.0.1 (GPL-3.0), loaded only for Hard and Hell.
// One engine worker is kept for the page and reused move after move: starting it costs a 1.85MB wasm load, the UCI
// handshake and a fresh hash table. Searches run one at a time. A cancelled search is stopped, not killed, and the
// worker is replaced only after an error or a timeout.
let engine = null;

function boot() {
  const worker = new Worker(
    new URL("./vendor/stockfish/stockfish-19-lite-single.js", import.meta.url),
  );
  const e = { worker, listen: null, fail: null, busy: Promise.resolve() };
  worker.onmessage = ({ data }) => e.listen?.(data);
  worker.onerror = () => {
    const fail = e.fail;
    retire(e);
    fail?.(Error("engine unavailable"));
  };
  e.ready = new Promise((resolve, reject) => {
    e.fail = reject;
    e.listen = (data) => {
      if (data === "uciok") {
        worker.postMessage("setoption name Hash value 16");
        worker.postMessage("isready");
      } else if (data === "readyok") {
        e.listen = e.fail = null;
        resolve();
      }
    };
    worker.postMessage("uci");
  });
  e.ready.catch(() => {});
  return e;
}

function retire(e) {
  if (engine === e) engine = null;
  e.listen = e.fail = null;
  e.worker.terminate();
}

function search(e, history, level, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(Error("aborted"));
      return;
    }
    let stopped = false,
      done = false;
    function finish(move, error) {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      if (engine === e) e.listen = e.fail = null;
      if (error) reject(error);
      else resolve(move);
    }
    // A cancelled search is told to stop; its bestmove then frees the engine for the next one.
    const cancel = () => {
      stopped = true;
      e.worker.postMessage("stop");
    };
    const timeout = setTimeout(() => {
      retire(e);
      finish(null, Error("engine timeout"));
    }, 14000);
    signal.addEventListener("abort", cancel, { once: true });
    e.ready.then(
      () => {
        if (done) return;
        if (stopped) {
          finish(null, Error("aborted"));
          return;
        }
        e.fail = (error) => finish(null, error);
        e.listen = (data) => {
          if (data === "readyok") {
            if (stopped) {
              finish(null, Error("aborted"));
              return;
            }
            e.worker.postMessage(
              "position startpos" +
                (history.length ? " moves " + history.join(" ") : ""),
            );
            e.worker.postMessage(
              "go movetime " + (level === "hell" ? 1400 : 420),
            );
          } else if (typeof data === "string" && data.startsWith("bestmove ")) {
            if (stopped) {
              finish(null, Error("aborted"));
              return;
            }
            const move = data.split(" ")[1];
            finish({
              from: move.slice(0, 2),
              to: move.slice(2, 4),
              promotion: move[4],
              engine: "Stockfish 19",
            });
          }
        };
        e.worker.postMessage(
          "setoption name Skill Level value " + (level === "hell" ? 20 : 9),
        );
        e.worker.postMessage("isready");
      },
      (error) => finish(null, error),
    );
  });
}

export function stockfishMove(history, level, signal) {
  const e = (engine ||= boot());
  const run = e.busy.then(() =>
    engine === e
      ? search(e, history, level, signal)
      : stockfishMove(history, level, signal),
  );
  e.busy = run.catch(() => {});
  return run;
}
