import type { Config } from "@lichess-org/chessground/config";
import type { Key } from "@lichess-org/chessground/types";
import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import ChessBoard from "../lib/components/ChessBoard.vue";

const mocks = vi.hoisted(() => ({
	chessground: vi.fn<(el: HTMLElement, config: Config) => unknown>(),
	set: vi.fn<(config: Config) => void>(),
	cancelPremove: vi.fn<() => void>(),
	destroy: vi.fn<() => void>(),
}));

vi.mock("@lichess-org/chessground", () => ({ Chessground: mocks.chessground }));

const PROMO_FEN = "7k/3P4/8/8/8/8/8/4K3 w - - 0 1";

function activeConfig(): Config {
	return (mocks.set.mock.calls.at(-1)?.[0] ?? mocks.chessground.mock.calls.at(-1)?.[1]) as Config;
}

function after(from: string, to: string) {
	activeConfig().movable?.events?.after?.(from as Key, to as Key, {} as never);
}

describe("ChessBoard manual promotion and resync", () => {
	beforeEach(() => {
		mocks.chessground.mockReset();
		mocks.set.mockReset();
		mocks.chessground.mockReturnValue({
			set: mocks.set,
			cancelPremove: mocks.cancelPremove,
			destroy: mocks.destroy,
		});
	});

	it("emits promotion moves immediately without opening picker in manual mode", () => {
		const wrapper = mount(ChessBoard, {
			props: { fen: PROMO_FEN, promotionMode: "manual" },
		});

		after("d7", "d8");
		expect(wrapper.emitted("move")?.[0]).toEqual([{ from: "d7", to: "d8" }]);
		expect(wrapper.find("[role=dialog]").exists()).toBe(false);
		wrapper.unmount();
	});

	it("resyncs FEN through api.set on the next tick when resyncOnMove is set", async () => {
		const wrapper = mount(ChessBoard, {
			props: { fen: PROMO_FEN, promotionMode: "manual", resyncOnMove: true },
		});
		expect(mocks.set).not.toHaveBeenCalled();

		after("d7", "d8");
		await nextTick();

		expect(mocks.set).toHaveBeenCalledOnce();
		expect(mocks.set.mock.calls[0]?.[0]).toMatchObject({ fen: PROMO_FEN });
		wrapper.unmount();
	});
});
