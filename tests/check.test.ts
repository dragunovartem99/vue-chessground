import { Chess } from "chessops/chess";
import { INITIAL_FEN, makeFen, parseFen } from "chessops/fen";
import { describe, expect, it } from "vitest";

import { fenInCheck } from "../lib/index";

describe("fenInCheck piece threats", () => {
	it.each([
		["rook check on open file", "4k3/8/8/8/8/8/4r3/4K3 w - - 0 1", true],
		["bishop diagonal check", "4k3/8/8/8/8/8/3b4/4K3 w - - 0 1", true],
		["queen diagonal check", "4k3/8/8/8/8/8/3q4/4K3 w - - 0 1", true],
		["knight check", "4k3/8/8/8/8/3n4/8/4K3 w - - 0 1", true],
		["quiet opening", INITIAL_FEN, false],
	])("%s", (_label, fen, expected) => {
		expect(fenInCheck(fen)).toBe(expected);
	});

	it("checks black pawn and white pawn diagonals, not straight moves", () => {
		expect(fenInCheck("4k3/8/8/8/8/8/3p4/4K3 w - - 0 1")).toBe(true);
		expect(fenInCheck("4k3/3P4/8/8/8/8/8/K7 b - - 0 1")).toBe(true);
		expect(fenInCheck("4k3/8/8/8/8/8/4p3/4K3 w - - 0 1")).toBe(false);
		expect(fenInCheck("4k3/8/8/8/8/4p3/8/4K3 w - - 0 1")).toBe(false);
	});

	it("stops rays at blockers and handles missing kings", () => {
		expect(fenInCheck("4k3/8/8/4r3/8/4N3/8/4K3 w - - 0 1")).toBe(false);
		expect(fenInCheck("4k3/8/8/4r3/8/8/8/4K3 w - - 0 1")).toBe(true);
		expect(fenInCheck("4k3/8/8/8/8/8/8/8 w - - 0 1")).toBe(false);
	});
});

function nextSeed(seed: number): number {
	return (seed * 1103515245 + 12345) % 2147483648;
}

function playSeeded(position: Chess, seed: number): Chess {
	const all: { from: number; to: number }[] = [];
	for (const [from, dests] of position.allDests()) {
		for (const to of dests) all.push({ from, to });
	}
	const next = position.clone();
	if (all.length === 0) return next;
	next.play(all[seed % all.length]!);
	return next;
}

describe("fenInCheck agreement with chessops", () => {
	it("matches position.isCheck() across deterministic move sequences", () => {
		let position = Chess.fromSetup(parseFen(INITIAL_FEN).unwrap()).unwrap();
		let seed = 42;

		for (let ply = 0; ply < 200; ply += 1) {
			expect(fenInCheck(makeFen(position.toSetup()))).toBe(position.isCheck());
			seed = nextSeed(seed);
			position = playSeeded(position, seed);
		}
	});
});
