import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig({
	worker: {
		name: "nou-bridge",
		compatibilityDate: "2026-12-01",
		entrypoint: "worker/index.ts",
		env: {
			DB: bindings.d1({ name: "nou-bridge" }),
		},
		// Busca as notícias a cada 15 minutos.
		triggers: [triggers.scheduled({ schedule: "*/15 * * * *" })],
		assets: {
			notFoundHandling: "single-page-application",
			runWorkerFirst: [
				"/api/*",
			],
		},
	},
});
