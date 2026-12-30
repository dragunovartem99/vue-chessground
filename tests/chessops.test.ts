import { Chess } from "chessops/chess";
import { INITIAL_FEN, parseFen } from "chessops/fen";
import { describe, expect, it } from "vitest";

import { chessopsDests } from "../lib/adapters/chessops";

describe("chessopsDests", () => {
	it("converts chessops legal moves into a chessground dests map", () => {
		const position = Chess.fromSetup(parseFen(INITIAL_FEN).unwrap()).unwrap();
		const dests = chessopsDests(position);

		expect(dests.get("e2" as never)).toEqual(expect.arrayContaining(["e3", "e4"]));
		expect(dests.get("b1" as never)).toEqual(expect.arrayContaining(["a3", "c3"]));
	});
});
