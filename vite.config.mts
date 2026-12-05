import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig({
	root: "site",
	plugins: [svelte()],
	build: {
		outDir: "../public",
		emptyOutDir: false,
		assetsDir: "site"
	}
});
