import { describe, expect, it, vi } from "vitest";

import { buildBoardConfig, HINT_BRUSHES } from "../lib/index";

const FEN = "4k3/8/8/8/8/8/8/4K2R w K - 0 1";

describe("buildBoardConfig movement", () => {
	it("builds movable config from plain dests and playable colors", () => {
		const config = buildBoardConfig({
			fen: FEN,
			dests: new Map([["h1", ["g1", "h2"]]]),
			playable: ["white"],
			lastMove: { from: "e2", to: "e4" },
		});

		expect(config.turnColor).toBe("white");
		expect(config.movable?.color).toBe("white");
		expect(config.movable?.dests?.get("h1" as never)).toEqual(["g1", "h2"]);
		expect(config.lastMove).toEqual(["e2", "e4"]);
		expect(config.draggable?.enabled).toBe(true);
		expect(config.drawable?.brushes).toBe(HINT_BRUSHES);
	});

	it("locks interaction when not playable, view-only, or non-interactive", () => {
		const notPlayable = buildBoardConfig({ fen: FEN, playable: ["black"] });
		const viewOnly = buildBoardConfig({ fen: FEN, viewOnly: true });
		const passive = buildBoardConfig({ fen: FEN, interactive: false });

		expect(notPlayable.movable?.color).toBeUndefined();
		expect(notPlayable.draggable?.enabled).toBe(false);
		expect(viewOnly.viewOnly).toBe(true);
		expect(viewOnly.movable?.color).toBeUndefined();
		expect(passive.selectable?.enabled).toBe(false);
	});
});

describe("buildBoardConfig premoves and extras", () => {
	it("supports explicit movable color and maps premove events", () => {
		const onPremove = vi.fn<(move: unknown) => void>();
		const onPremoveCancel = vi.fn<() => void>();
		const config = buildBoardConfig({
			fen: FEN,
			movableColor: "black",
			premove: { enabled: true, castle: false, showDests: false },
			onPremove,
			onPremoveCancel,
		});

		expect(config.movable?.color).toBe("black");
		expect(config.draggable?.enabled).toBe(true);
		expect(config.premovable).toMatchObject({ enabled: true, castle: false, showDests: false });

		config.premovable?.events?.set?.("e7" as never, "e6" as never);
		config.premovable?.events?.unset?.();
		expect(onPremove).toHaveBeenCalledWith({ from: "e7", to: "e6" });
		expect(onPremoveCancel).toHaveBeenCalledOnce();
	});

	it("passes shapes, brushes, check override, and move callback", () => {
		const onAfter = vi.fn<(from: string, to: string) => void>();
		const shapes = [{ orig: "e2" as never, dest: "e4" as never, brush: "blue" }];
		const config = buildBoardConfig({
			fen: FEN,
			check: true,
			shapes,
			drawable: false,
			coordinates: false,
			onAfter,
		});

		expect(config.check).toBe(true);
		expect(config.drawable).toMatchObject({ enabled: false, autoShapes: shapes });
		expect(config.coordinates).toBe(false);
		config.movable?.events?.after?.("h1" as never, "h2" as never, {} as never);
		const custom = new Map([["e1" as never, "hover-square"]]);
		const extra = buildBoardConfig({
			fen: FEN,
			highlightCustom: custom,
			disableContextMenu: true,
		});
		expect(extra.highlight?.custom).toBe(custom);
		expect(extra.disableContextMenu).toBe(true);
		expect(onAfter).toHaveBeenCalledWith("h1", "h2");
	});
});
