import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";

import PromotionPicker from "../lib/components/PromotionPicker.vue";

function keydown(init: KeyboardEventInit) {
	document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, ...init }));
}

afterEach(() => {
	document.body.innerHTML = "";
});

describe("PromotionPicker keyboard", () => {
	it("emits roles for Q, R, B, N keys and keyboard shortcuts", () => {
		const wrapper = mount(PromotionPicker, { props: { color: "white" } });

		keydown({ key: "q", code: "KeyQ" });
		keydown({ key: "r", code: "KeyR" });
		keydown({ key: "b", code: "KeyB" });
		keydown({ key: "N", code: "KeyN" });
		keydown({ key: "r", code: "KeyK" });

		expect(wrapper.emitted("pick")?.map((args) => args[0])).toEqual([
			"queen",
			"rook",
			"bishop",
			"knight",
			"rook",
		]);
		wrapper.unmount();
	});

	it("cancels on Escape and ignores modified, repeated, and unknown keys", () => {
		const wrapper = mount(PromotionPicker, { props: { color: "white" } });

		keydown({ key: "q", code: "KeyQ", ctrlKey: true });
		keydown({ key: "q", code: "KeyQ", metaKey: true });
		keydown({ key: "q", code: "KeyQ", altKey: true });
		keydown({ key: "q", code: "KeyQ", repeat: true });
		keydown({ key: "x", code: "KeyX" });
		expect(wrapper.emitted("pick")).toBeUndefined();

		keydown({ key: "Escape" });
		expect(wrapper.emitted("cancel")).toHaveLength(1);
		wrapper.unmount();
	});
});

describe("PromotionPicker pointer and labels", () => {
	it("cancels on backdrop click, but not inside the dialog", async () => {
		const wrapper = mount(PromotionPicker, { props: { color: "black" } });

		await wrapper.find(".vcg-promotion-picker").trigger("click");
		expect(wrapper.emitted("cancel")).toBeUndefined();

		await wrapper.find(".vcg-promotion-backdrop").trigger("click");
		expect(wrapper.emitted("cancel")).toHaveLength(1);
		wrapper.unmount();
	});

	it("uses custom labels and hides shortcuts when requested", async () => {
		const wrapper = mount(PromotionPicker, {
			props: {
				color: "white",
				label: "Promote pawn",
				labels: { queen: "Royal Queen" },
				showShortcuts: false,
			},
		});

		expect(wrapper.find("[role=dialog]").attributes("aria-label")).toBe("Promote pawn");
		expect(wrapper.find("button").attributes("aria-label")).toBe("Royal Queen");
		expect(wrapper.find("button").attributes("title")).toBe("Royal Queen");
		expect(wrapper.find("kbd").exists()).toBe(false);

		await wrapper.findAll("button")[1]?.trigger("click");
		expect(wrapper.emitted("pick")?.[0]).toEqual(["rook"]);
		wrapper.unmount();
	});
});
