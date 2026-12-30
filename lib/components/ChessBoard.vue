<script setup lang="ts">
import type { Key } from "@lichess-org/chessground/types";
import { computed, nextTick, ref, watch } from "vue";

import { buildBoardConfig } from "../config";
import { isPromotionMove, normalizeCastlingMove } from "../moves";
import type { BoardMove, ChessBoardProps, PromotionRole, SquareMove } from "../types";
import { useChessground } from "../useChessground";
import PromotionPicker from "./PromotionPicker.vue";

import "./chess-board.css";

const {
	fen,
	dests,
	orientation = "white",
	turnColor,
	check,
	lastMove,
	viewOnly = false,
	interactive = true,
	playable,
	movableColor,
	autoCastle = true,
	coordinates = true,
	coordinatesOnSquares = false,
	animationDuration = 150,
	premove = false,
	premoveMove,
	shapes,
	brushes,
	drawable = true,
	loading = false,
	resetKey,
	promotionLabel,
	promotionLabels,
	promotionMode = "picker",
	resyncOnMove = false,
	highlightCustom,
	disableContextMenu = false,
} = defineProps<ChessBoardProps>();

const emit = defineEmits<{
	move: [move: BoardMove];
	premove: [move: SquareMove];
	premoveCancel: [];
}>();

const element = ref<HTMLElement>();
const pending = ref<SquareMove>();

const config = computed(() =>
	buildBoardConfig({
		fen,
		dests,
		orientation,
		turnColor,
		check,
		lastMove,
		viewOnly,
		interactive,
		playable,
		movableColor,
		autoCastle,
		coordinates,
		coordinatesOnSquares,
		animationDuration,
		premove,
		shapes,
		brushes,
		drawable,
		highlightCustom,
		disableContextMenu,
		onAfter: handleAfter,
		onPremove: (move) => emit("premove", move),
		onPremoveCancel: () => emit("premoveCancel"),
	})
);

const api = useChessground(element, config);
const turn = computed(() => config.value.turnColor ?? "white");

function handleAfter(from: Key, to: Key) {
	const move = normalizeCastlingMove({ from, to });
	if (promotionMode === "picker" && isPromotionMove({ fen, from: move.from, to: move.to })) {
		pending.value = move;
		return;
	}
	emit("move", move);
	if (resyncOnMove) nextTick(() => api.value?.set(config.value));
}

function promote(role: PromotionRole) {
	const move = pending.value;
	pending.value = undefined;
	if (move) emit("move", { ...move, promotion: role });
}

// Chessground already moved the pawn, while the FEN prop did not change: no watcher will fire,
// so cancelling must push the original config back explicitly.
function cancel() {
	pending.value = undefined;
	api.value?.set(config.value);
}

watch([() => fen, () => resetKey], () => {
	pending.value = undefined;
});

watch([() => premoveMove, () => fen, () => resetKey], () => {
	if (!premoveMove) api.value?.cancelPremove();
});

defineExpose({ api, cancelPromotion: cancel });
</script>

<template>
	<div
		class="vcg-board"
		:aria-busy="loading || undefined"
	>
		<div
			ref="element"
			class="vcg-board__ground cg-wrap"
		/>
		<div
			v-if="loading"
			class="vcg-board__loading"
		>
			<span class="vcg-board__spinner" />
		</div>
		<PromotionPicker
			v-if="pending"
			:color="turn"
			:label="promotionLabel"
			:labels="promotionLabels"
			@pick="promote"
			@cancel="cancel"
		/>
	</div>
</template>
