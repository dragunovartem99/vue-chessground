import type { Api } from "@lichess-org/chessground/api";
import type { Config } from "@lichess-org/chessground/config";
import type { Key } from "@lichess-org/chessground/types";
import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import ChessBoard from "../lib/components/ChessBoard.vue";

const mocks = vi.hoisted(() => ({
	chessground: vi.fn<(el: HTMLElement, config: Config) => unknown>(),
	set: vi.fn<(config: Config) => void>(),
	destroy: vi.fn<() => void>(),
	cancelPremove: vi.fn<() => void>(),
}));

vi.mock("@lichess-org/chessground", () => ({ Chessground: mocks.chessground }));

const PROMO_FEN = "7k/3P4/8/8/8/8/8/4K3 w - - 0 1";
const CASTLE_FEN = "4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1";

function activeConfig(): Config {
	return (mocks.set.mock.calls.at(-1)?.[0] ?? mocks.chessground.mock.calls.at(-1)?.[1]) as Config;
}

function after(from: string, to: string) {
	activeConfig().movable?.events?.after?.(from as Key, to as Key, {} as never);
}

afterEach(() => {
	document.body.innerHTML = "";
});

describe("ChessBoard moves", () => {
	beforeEach(() => {
		mocks.chessground.mockReset();
		mocks.set.mockReset();
		mocks.chessground.mockReturnValue({
			set: mocks.set,
			destroy: mocks.destroy,
			cancelPremove: mocks.cancelPremove,
		} as unknown as Api);
	});

	it("emits normal moves, normalizes castling drops, and passes premoves", () => {
		const wrapper = mount(ChessBoard, {
			props: { fen: CASTLE_FEN, dests: new Map([["e1", ["g1", "h1"]]]) },
		});

		after("g1", "f3");
		expect(wrapper.emitted("move")?.at(-1)).toEqual([{ from: "g1", to: "f3" }]);
		after("e1", "h1");
		expect(wrapper.emitted("move")?.at(-1)).toEqual([{ from: "e1", to: "g1" }]);

		activeConfig().premovable?.events?.set?.("a7" as Key, "a6" as Key);
		expect(wrapper.emitted("premove")?.[0]).toEqual([{ from: "a7", to: "a6" }]);
		wrapper.unmount();
	});

	it("opens promotion picker and emits move with the chosen role on hotkeys", async () => {
		const wrapper = mount(ChessBoard, { props: { fen: PROMO_FEN } });

		after("d7", "d8");
		await nextTick();
		expect(wrapper.find("[role=dialog]").exists()).toBe(true);
		expect(wrapper.emitted("move")).toBeUndefined();
		expect(wrapper.find("piece.rook.white").exists()).toBe(true);

		document.dispatchEvent(new KeyboardEvent("keydown", { key: "r", code: "KeyR" }));
		await nextTick();
		expect(wrapper.emitted("move")?.[0]).toEqual([{ from: "d7", to: "d8", promotion: "rook" }]);
		expect(wrapper.find("[role=dialog]").exists()).toBe(false);
		wrapper.unmount();
	});
});

describe("ChessBoard lifecycle and cancel", () => {
	beforeEach(() => {
		mocks.chessground.mockReset();
		mocks.set.mockReset();
		mocks.destroy.mockReset();
		mocks.cancelPremove.mockReset();
		mocks.chessground.mockReturnValue({
			set: mocks.set,
			destroy: mocks.destroy,
			cancelPremove: mocks.cancelPremove,
		} as unknown as Api);
	});

	it("restores the FEN through api.set when promotion is cancelled with Escape", async () => {
		const wrapper = mount(ChessBoard, { props: { fen: PROMO_FEN } });
		after("d7", "d8");
		await nextTick();
		mocks.set.mockClear();

		document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
		await nextTick();

		expect(wrapper.emitted("move")).toBeUndefined();
		expect(wrapper.find("[role=dialog]").exists()).toBe(false);
		expect(mocks.set).toHaveBeenCalledOnce();
		expect(mocks.set.mock.calls[0]?.[0]).toMatchObject({ fen: PROMO_FEN });
		wrapper.unmount();
	});

	it("syncs prop changes via api.set, cancels stale premoves, and destroys on unmount", async () => {
		const wrapper = mount(ChessBoard, {
			props: { fen: CASTLE_FEN, loading: true, premoveMove: { from: "a2", to: "a3" } },
		});
		expect(wrapper.attributes("aria-busy")).toBe("true");
		expect(wrapper.find(".vcg-board__loading").exists()).toBe(true);

		await wrapper.setProps({ fen: PROMO_FEN, premoveMove: null, loading: false });
		expect(mocks.set).toHaveBeenCalledWith(expect.objectContaining({ fen: PROMO_FEN }));
		expect(mocks.cancelPremove).toHaveBeenCalled();

		wrapper.unmount();
		expect(mocks.destroy).toHaveBeenCalledOnce();
	});
});
