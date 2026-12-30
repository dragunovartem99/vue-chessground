import { describe, expect, it } from "vitest";

import {
	isPromotionMove,
	normalizeCastlingMove,
	promotionLetter,
	toChessgroundDests,
	toLastMove,
	turnFromFen,
} from "../lib/index";

const INITIAL = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

describe("castling normalization", () => {
	it.each([
		["e1", "h1", "g1"],
		["e1", "a1", "c1"],
		["e8", "h8", "g8"],
		["e8", "a8", "c8"],
	])("converts %s%s rook drop to standard king destination", (from, to, expectedTo) => {
		expect(normalizeCastlingMove({ from: from as never, to: to as never })).toEqual({
			from,
			to: expectedTo,
		});
	});

	it("leaves regular moves untouched", () => {
		expect(normalizeCastlingMove({ from: "g1", to: "f3" })).toEqual({ from: "g1", to: "f3" });
	});
});

describe("isPromotionMove", () => {
	it("detects white and black pawn promotions to the last rank", () => {
		expect(
			isPromotionMove({ fen: "7k/3P4/8/8/8/8/8/4K3 w - - 0 1", from: "d7", to: "d8" })
		).toBe(true);
		expect(
			isPromotionMove({ fen: "4k3/8/8/8/8/8/3p4/7K b - - 0 1", from: "d2", to: "d1" })
		).toBe(true);
	});

	it("supports capture promotions", () => {
		expect(
			isPromotionMove({ fen: "6k1/7P/8/8/8/8/8/K7 w - - 0 1", from: "h7", to: "g8" })
		).toBe(true);
	});

	it("rejects non-promotions, wrong colors, and invalid squares", () => {
		expect(isPromotionMove({ fen: INITIAL, from: "e2", to: "e4" })).toBe(false);
		expect(
			isPromotionMove({ fen: "7k/8/8/8/8/8/8/R3K3 w Q - 0 1", from: "a1", to: "a8" })
		).toBe(false);
		expect(
			isPromotionMove({ fen: "4k3/8/8/8/8/8/3p4/7K b - - 0 1", from: "d2", to: "d8" })
		).toBe(false);
		expect(isPromotionMove({ fen: INITIAL, from: "e4", to: "e8" })).toBe(false);
		expect(isPromotionMove({ fen: INITIAL, from: "zz", to: "99" })).toBe(false);
	});
});

describe("config helpers", () => {
	it("reads side to move from FEN", () => {
		expect(turnFromFen(INITIAL)).toBe("white");
		expect(turnFromFen("4k3/8/8/8/8/8/8/4K3 b - - 0 1")).toBe("black");
	});

	it("maps promotion roles to letters", () => {
		expect(promotionLetter("queen")).toBe("q");
		expect(promotionLetter("knight")).toBe("n");
	});

	it("copies dests into chessground keys without sharing arrays", () => {
		const source = new Map([["e2", ["e3", "e4"]]]);
		const dests = toChessgroundDests(source);

		expect(dests.get("e2" as never)).toEqual(["e3", "e4"]);
		expect(dests.get("e2")).not.toBe(source.get("e2"));
		expect(toChessgroundDests().size).toBe(0);
	});

	it("normalizes last moves from tuples, objects, and null", () => {
		expect(toLastMove(["e2", "e4"])).toEqual(["e2", "e4"]);
		expect(toLastMove({ from: "g1", to: "f3" })).toEqual(["g1", "f3"]);
		expect(toLastMove(null)).toBeUndefined();
	});
});
