import type { Key } from "@lichess-org/chessground/types";
import type { Position } from "chessops/chess";
import { chessgroundDests } from "chessops/compat";

// Thin bridge to chessops; importing the root package never requires `chessops` to be installed.
export function chessopsDests(position: Position): Map<Key, Key[]> {
	return chessgroundDests(position);
}
