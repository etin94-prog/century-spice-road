import createGnuGo from "./vendor/gnugo/gnugo.mjs";
const files = "ABCDEFGHJ";
const vertex = (i) => (i < 0 ? "pass" : files[i % 9] + (9 - Math.floor(i / 9)));
self.onmessage = async ({ data: { moves, level, side } }) => {
  try {
    const commands = [
      "boardsize 9",
      "komi 6.5",
      ...moves.map((i, n) => "play " + (n % 2 ? "W " : "B ") + vertex(i)),
      "99 genmove " + (side ? "W" : "B"),
      "quit",
    ];
    const input = new TextEncoder().encode(commands.join("\n") + "\n"),
      out = [];
    let pos = 0;
    const instance = await createGnuGo({
      stdin: () => (pos < input.length ? input[pos++] : null),
      stdout: (b) => out.push(b),
    });
    instance.callMain([
      "--mode",
      "gtp",
      "--chinese-rules",
      "--level",
      level === "Hell" ? "10" : "5",
    ]);
    const result = new TextDecoder()
      .decode(new Uint8Array(out))
      .match(/^=99\s+(pass|[A-HJ][1-9])\b/im);
    if (!result) throw Error("No GTP move");
    const point = result[1].toUpperCase();
    postMessage(
      point === "PASS"
        ? -1
        : files.indexOf(point[0]) + 9 * (9 - Number(point[1])),
    );
  } catch {
    postMessage(null);
  }
};
