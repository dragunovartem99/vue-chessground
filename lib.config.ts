/// <reference types="vitest/config" />

import { resolve } from "node:path";

import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import dts from "vite-plugin-dts";

export default defineConfig({
	test: {
		environment: "jsdom",
	},
	build: {
		lib: {
			entry: {
				"vue-chessground": resolve(import.meta.dirname, "lib/index.ts"),
				"chessops": resolve(import.meta.dirname, "lib/adapters/chessops.ts"),
			},
			formats: ["es"],
			fileName: (_format, entryName) => `${entryName}.js`,
			cssFileName: "style",
		},
		rollupOptions: {
			external: ["vue", "chessops", "chessops/compat", /^@lichess-org\/chessground/u],
		},
		copyPublicDir: false,
	},
	plugins: [
		vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === "piece" } } }),
		dts({
			processor: "vue",
			tsconfigPath: "./tsconfig.app.json",
			entryRoot: "lib",
			include: ["lib"],
			exclude: ["**/*.test.ts"],
			bundleTypes: true,
		}),
	],
});
