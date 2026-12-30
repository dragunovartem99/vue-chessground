import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const peerAssets = resolve(root, "node_modules/@lichess-org/chessground/assets");
const out = resolve(root, "dist");

for (const name of ["chessground.base.css", "chessground.brown.css", "chessground.cburnett.css"]) {
	copyFileSync(resolve(peerAssets, name), resolve(out, name));
}

const theme = ["chessground.base.css", "chessground.brown.css", "chessground.cburnett.css"]
	.map((name) => readFileSync(resolve(peerAssets, name), "utf8"))
	.join("\n");

writeFileSync(resolve(out, "theme.css"), theme);
