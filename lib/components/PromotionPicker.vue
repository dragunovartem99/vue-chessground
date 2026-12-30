<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";

import type { PromotionRole, PromotionPickerProps } from "../types";

import "./promotion-picker.css";

const ROLES: { role: PromotionRole; code: string; shortcut: string; fallback: string }[] = [
	{ role: "queen", code: "KeyQ", shortcut: "Q", fallback: "Queen" },
	{ role: "rook", code: "KeyR", shortcut: "R", fallback: "Rook" },
	{ role: "bishop", code: "KeyB", shortcut: "B", fallback: "Bishop" },
	{ role: "knight", code: "KeyN", shortcut: "N", fallback: "Knight" },
];

const {
	color,
	label = "Choose promotion piece",
	labels,
	showShortcuts = true,
} = defineProps<PromotionPickerProps>();

const emit = defineEmits<{ pick: [role: PromotionRole]; cancel: [] }>();

function pieceLabel(item: (typeof ROLES)[number]): string {
	return labels?.[item.role] ?? item.fallback;
}

function onKeydown(event: KeyboardEvent) {
	if (event.defaultPrevented || event.repeat) return;
	if (event.ctrlKey || event.metaKey || event.altKey) return;

	if (event.key === "Escape") {
		event.preventDefault();
		emit("cancel");
		return;
	}

	const item = ROLES.find(
		(entry) => entry.code === event.code || entry.role[0] === event.key.toLowerCase()
	);
	if (!item) return;
	event.preventDefault();
	emit("pick", item.role);
}

onMounted(() => document.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => document.removeEventListener("keydown", onKeydown));
</script>

<template>
	<div
		class="vcg-promotion-backdrop"
		@click="emit('cancel')"
	>
		<div
			class="vcg-promotion-picker cg-wrap"
			role="dialog"
			aria-modal="true"
			:aria-label="label"
			@click.stop
		>
			<button
				v-for="item in ROLES"
				:key="item.role"
				type="button"
				:aria-label="pieceLabel(item)"
				:title="showShortcuts ? `${pieceLabel(item)} (${item.shortcut})` : pieceLabel(item)"
				@click="emit('pick', item.role)"
			>
				<piece :class="[item.role, color]" />
				<kbd
					v-if="showShortcuts"
					class="vcg-promotion-kbd"
					>{{ item.shortcut }}</kbd
				>
			</button>
		</div>
	</div>
</template>
