import type { Config } from "@lichess-org/chessground/config";
import { mount } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, nextTick, ref } from "vue";

import { useChessground } from "../lib/index";

const mocks = vi.hoisted(() => ({
	chessground: vi.fn<(...args: unknown[]) => unknown>(),
	set: vi.fn<(config: Config) => void>(),
	destroy: vi.fn<() => void>(),
}));

vi.mock("@lichess-org/chessground", () => ({ Chessground: mocks.chessground }));

const Host = defineComponent({
	props: { initialFen: { type: String, default: "start-fen" } },
	setup(props) {
		const element = ref<HTMLElement>();
		const config = ref<Config>({ fen: props.initialFen });
		const api = useChessground(element, config);

		return { element, api, config };
	},
	template: '<div ref="element" />',
});

describe("useChessground", () => {
	beforeEach(() => {
		mocks.chessground.mockReset();
		mocks.set.mockReset();
		mocks.destroy.mockReset();
		mocks.chessground.mockReturnValue({ set: mocks.set, destroy: mocks.destroy });
	});

	it("mounts on the element, syncs config updates, and destroys on unmount", async () => {
		const wrapper = mount(Host);
		await nextTick();

		expect(mocks.chessground).toHaveBeenCalledOnce();
		expect(mocks.chessground.mock.calls[0]?.[0]).toBe(wrapper.find("div").element);

		wrapper.vm.config = { fen: "next-fen" };
		await nextTick();
		expect(mocks.set).toHaveBeenLastCalledWith({ fen: "next-fen" });

		wrapper.unmount();
		expect(mocks.destroy).toHaveBeenCalledOnce();
	});

	it("supports a reactive getter for config", async () => {
		const Comp = defineComponent({
			setup() {
				const element = ref<HTMLElement>();
				const fen = ref("fen-1");
				useChessground(element, () => ({ fen: fen.value }));
				return { element, fen };
			},
			template: '<div ref="element" />',
		});
		const wrapper = mount(Comp);
		await nextTick();

		wrapper.vm.fen = "fen-2";
		await nextTick();
		expect(mocks.set).toHaveBeenLastCalledWith({ fen: "fen-2" });
	});
});
