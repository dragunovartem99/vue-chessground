import { Chessground } from "@lichess-org/chessground";
import type { Api } from "@lichess-org/chessground/api";
import type { Config } from "@lichess-org/chessground/config";
import { onBeforeUnmount, onMounted, shallowRef, toValue, watch } from "vue";
import type { MaybeRefOrGetter, Ref, ShallowRef } from "vue";

// Chessground mutates its DOM container directly, so updates go through `api.set` and Vue
// never re-renders inside `element`.
export function useChessground(
	element: Ref<HTMLElement | undefined>,
	config: MaybeRefOrGetter<Config>
): ShallowRef<Api | undefined> {
	const api = shallowRef<Api>();

	onMounted(() => {
		if (element.value) api.value = Chessground(element.value, toValue(config));
	});

	watch(
		() => toValue(config),
		(next) => api.value?.set(next)
	);

	onBeforeUnmount(() => {
		api.value?.destroy();
		api.value = undefined;
	});

	return api;
}
