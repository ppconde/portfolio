import { bindings, defineConfig, triggers } from "cf/config";

// Migrated from wrangler.json with `cf migrate` for @cloudflare/vite-plugin v2.
// Notes on what didn't carry over 1:1:
// - `preview_bucket_name` has no equivalent; `cf dev` uses a local R2 simulation instead.
// - `previews.r2_buckets` pointed at the same bucket as production, so previews
//   share the production bucket binding.
// - `upload_source_maps`: the Vite plugin emits Worker source maps by default and
//   `cf deploy` uploads them.
// - `assets.directory` (./dist/client) is the Vite client build output, which the
//   plugin wires up automatically.
export default defineConfig((ctx) => ({
	worker: {
		name: "portfolio",
		compatibilityDate: "2025-04-01",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "./src/worker/index.ts",
		workersDev: true,
		previewUrls: true,
		observability: {
			enabled: true,
		},
		assets: {
			notFoundHandling: "single-page-application",
		},
		// Preview uploads reject routes, so only production gets the custom-domain route.
		triggers: ctx.isPreview
			? []
			: [
					triggers.fetch({
						pattern: "ppconde.com",
					}),
				],
		env: {
			PORTFOLIO_BUCKET: bindings.r2({
				name: "portfolio-bucket",
			}),
		},
	},
}));
