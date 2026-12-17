import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";
import { loadModule } from "./helpers.mjs";

const readSource = (relPath) =>
	readFileSync(resolve(import.meta.dirname, "..", relPath), "utf8");

describe("Gemini Decision 2 Toggle & v1beta/decisions Control Plane", () => {
	const chatModule = loadModule("src/pages/api/chat.ts");
	const decisionsLib = loadModule("src/lib/gemini-decisions.ts");

	it("1. Defaults to Cloudflare Clairic (@cf/cloudflare/clairic) when no toggle env var is set", () => {
		const cfg = chatModule.resolveDecisionConfig({});
		assert.equal(cfg.provider, "clairic");
		assert.equal(cfg.activeModel, "@cf/cloudflare/clairic");
		assert.equal(chatModule.GEMINI_DECISION_2_MODEL_ID, "gemini-decision-2");
		assert.equal(chatModule.GEMINI_DECISIONS_API_VERSION, "v1beta");
	});

	it("2. Switches cleanly via AJ_DECISION_PROVIDER, USE_GEMINI_DECISION_2, legacy EAP alias, and supports drop-in model ID swap + confidence retuning", () => {
		const gaCfg = chatModule.resolveDecisionConfig({
			AJ_DECISION_PROVIDER: "gemini-decision-2",
			GEMINI_API_KEY: "test-gemini-ga-key",
			GEMINI_DECISION_CONFIDENCE_THRESHOLD: "0.35",
		});
		assert.equal(gaCfg.provider, "gemini-decisions");
		assert.equal(gaCfg.activeModel, "gemini-decision-2");
		assert.equal(gaCfg.confidenceThreshold, 0.35);

		const boolFlagCfg = chatModule.resolveDecisionConfig({
			AJ_DECISION_PROVIDER: "clairic",
			USE_GEMINI_DECISION_2: "true",
		});
		assert.equal(boolFlagCfg.provider, "gemini-decisions");
		assert.equal(boolFlagCfg.activeModel, "gemini-decision-2");

		const legacyEapAliasCfg = chatModule.resolveDecisionConfig({
			AJ_DECISION_PROVIDER: "gemini-decision-2-eap",
		});
		assert.equal(legacyEapAliasCfg.provider, "gemini-decisions");
		assert.equal(legacyEapAliasCfg.activeModel, "gemini-decision-2");

		const modelSwapCfg = chatModule.resolveDecisionConfig({
			AJ_DECISION_PROVIDER: "gemini-decisions",
			GEMINI_DECISION_MODEL: "gemini-decision-1",
		});
		assert.equal(modelSwapCfg.provider, "gemini-decisions");
		assert.equal(modelSwapCfg.activeModel, "gemini-decision-1");
	});

	it("3. Allows per-request decisionProvider override in dev while locking production to server configuration", async () => {
		const req = new Request(
			"https://dev.codingcat.dev/api/chat?decisionProvider=gemini-decision-2",
		);
		const devCfg = chatModule.resolveDecisionConfig(
			{ ENVIRONMENT: "dev", AJ_DECISION_PROVIDER: "clairic" },
			{ request: req },
		);
		assert.equal(devCfg.provider, "gemini-decisions");
		assert.equal(devCfg.activeModel, "gemini-decision-2");

		const prodCfg = chatModule.resolveDecisionConfig(
			{ ENVIRONMENT: "production", AJ_DECISION_PROVIDER: "clairic" },
			{ request: req },
		);
		assert.equal(prodCfg.provider, "clairic");
		assert.equal(prodCfg.activeModel, "@cf/cloudflare/clairic");

		const prodWithKeyCfg = chatModule.resolveDecisionConfig(
			{
				ENVIRONMENT: "production",
				AJ_DECISION_PROVIDER: "clairic",
				GEMINI_API_KEY: "test-gemini-ga-key",
			},
			{ request: req },
		);
		assert.equal(prodWithKeyCfg.provider, "gemini-decisions");
		assert.equal(prodWithKeyCfg.activeModel, "gemini-decision-2");

		const statusRes = await chatModule.GET({ request: req });
		assert.equal(statusRes.status, 200);
		const statusData = await statusRes.json();
		assert.equal(statusData.decisionProvider, "gemini-decisions");
		assert.equal(statusData.extractionModel, "gemini-decision-2");
		assert.equal(statusData.decisionsApiVersion, "v1beta");
	});

	it("4. Calls POST /v1beta/decisions with x-goog-api-key and typed noul + choice questions, honoring confidence threshold retuning", async () => {
		let capturedUrl = "";
		let capturedHeaders = {};
		let capturedBody = null;

		const mockFetch = async (url, init) => {
			capturedUrl = String(url);
			capturedHeaders = init?.headers || {};
			capturedBody = JSON.parse(String(init?.body || "{}"));
			return new Response(
				JSON.stringify({
					answers: {
						in_scope: { type: "noul", noul: 0.98, confidence: 0.98 },
						intent: {
							type: "choice",
							choice: "topic_search",
							confidence: 0.42,
							probabilities: {
								topic_search: 0.42,
								recent_content: 0.25,
								top_videos: 0.15,
								author_lookup: 0.1,
								joke_or_kb: 0.08,
							},
						},
						content_type: {
							type: "choice",
							choice: "podcast",
							confidence: 0.91,
							probabilities: { podcast: 0.91, all: 0.09 },
						},
						has_topic_query: { type: "noul", noul: 0.97, confidence: 0.97 },
					},
					usage: {
						total_input_tokens: 182,
						total_output_tokens: 0,
						total_tokens: 182,
					},
				}),
				{ status: 200, headers: { "Content-Type": "application/json" } },
			);
		};

		// Default threshold (0.5) gates out 0.42 confidence and falls back cleanly to deterministic fastpath
		const gated = await decisionsLib.extractIntentWithGeminiDecision(
			"Find me 4 podcast episodes about Sanity CMS",
			{
				apiKey: "test-gemini-ga-key",
				model: "gemini-decision-2",
				confidenceThreshold: 0.5,
				fetchImpl: mockFetch,
			},
		);
		assert.equal(
			capturedUrl,
			"https://generativelanguage.googleapis.com/v1beta/decisions",
		);
		assert.equal(capturedHeaders["x-goog-api-key"], "test-gemini-ga-key");
		assert.equal(capturedBody.model, "gemini-decision-2");
		assert.equal(
			capturedBody.input,
			"Find me 4 podcast episodes about Sanity CMS",
		);
		assert.equal(capturedBody.questions.intent.type, "choice");
		assert.equal(capturedBody.questions.in_scope.type, "noul");
		assert.equal(gated.source, "fastpath");
		assert.ok(gated.geminiDecisionError.includes("below threshold"));

		// Retuned threshold (0.35) accepts the 0.42 Gemini Decision 2 classification
		const accepted = await decisionsLib.extractIntentWithGeminiDecision(
			"Find me 4 podcast episodes about Sanity CMS",
			{
				apiKey: "test-gemini-ga-key",
				model: "gemini-decision-2",
				confidenceThreshold: 0.35,
				fetchImpl: mockFetch,
			},
		);
		assert.equal(accepted.source, "gemini-decision-2");
		assert.equal(accepted.model, "gemini-decision-2");
		assert.equal(accepted.intent, "topic_search");
		assert.equal(accepted.contentType, "podcast");
		assert.equal(accepted.searchQuery, "Sanity CMS");
		assert.equal(accepted.limit, 4);
		assert.equal(accepted.confidence, 0.42);
	});

	it("5. Accepts an injected @google/genai v3.2+ GoogleGenAI client instance (client.decisions.create) and falls back safely when GEMINI_API_KEY is absent", async () => {
		let sdkCalled = false;
		const mockGenAiSdkClient = {
			decisions: {
				async create(params) {
					sdkCalled = true;
					assert.equal(params.model, "gemini-decision-2");
					return {
						answers: {
							in_scope: { type: "noul", noul: 0.99, confidence: 0.99 },
							intent: {
								type: "choice",
								choice: "recent_content",
								confidence: 0.94,
								probabilities: { recent_content: 0.94, topic_search: 0.06 },
							},
							content_type: {
								type: "choice",
								choice: "course",
								confidence: 0.96,
								probabilities: { course: 0.96, all: 0.04 },
							},
							has_topic_query: { type: "noul", noul: 0.03, confidence: 0.97 },
						},
					};
				},
			},
		};

		const sdkRes = await decisionsLib.extractAgentDecision(
			"What courses are available on CodingCat.dev?",
			{
				cfEnv: { AJ_DECISION_PROVIDER: "gemini-decision-2" },
				geminiClient: mockGenAiSdkClient,
			},
		);
		assert.equal(sdkCalled, true);
		assert.equal(sdkRes.extracted.source, "gemini-decision-2");
		assert.equal(sdkRes.extracted.intent, "recent_content");
		assert.equal(sdkRes.extracted.contentType, "course");

		const noKeyFallback = await decisionsLib.extractAgentDecision(
			"What is the latest podcast episode?",
			{
				cfEnv: { AJ_DECISION_PROVIDER: "gemini-decision-2" },
			},
		);
		assert.equal(noKeyFallback.extracted.source, "fastpath");
		assert.equal(noKeyFallback.extracted.intent, "recent_content");
		assert.ok(
			noKeyFallback.extracted.geminiDecisionError.includes(
				"Missing GEMINI_API_KEY",
			),
		);
	});

	it("6. Renders on-screen Clairic vs Decision 2 UI toggle and latency comparison in ChatModal, SearchModal, and search.astro", () => {
		const chatModalSource = readSource("src/components/ChatModal.astro");
		assert.ok(chatModalSource.includes('id="aj-chat-decision-toggle"'));
		assert.ok(chatModalSource.includes('data-decision-provider="clairic"'));
		assert.ok(
			chatModalSource.includes('data-decision-provider="gemini-decision-2"'),
		);
		assert.ok(chatModalSource.includes('id="aj-chat-latency-bar"'));
		assert.ok(chatModalSource.includes('id="aj-chat-latency-compare"'));
		assert.ok(chatModalSource.includes("cc_aj_decision_provider"));
		assert.ok(chatModalSource.includes("decisionProvider: requestedProvider"));
		assert.ok(chatModalSource.includes("x-aj-extraction-fallback"));

		const searchModalSource = readSource("src/components/SearchModal.astro");
		assert.ok(searchModalSource.includes('id="modal-decision-toggle"'));
		assert.ok(searchModalSource.includes('id="modal-latency-compare"'));
		assert.ok(searchModalSource.includes("decisionProvider="));
		assert.ok(searchModalSource.includes("X-AJ-Decision-Provider"));

		const searchPlaygroundSource = readSource(
			"src/components/SearchPlayground.astro",
		);
		assert.ok(searchPlaygroundSource.includes("search-decision-toggle"));
		assert.ok(searchPlaygroundSource.includes("search-latency-compare"));
		assert.ok(searchPlaygroundSource.includes("decisionProvider="));
		assert.ok(!searchPlaygroundSource.includes("opacity-75"));

		const searchPageSource = readSource("src/pages/search.astro");
		assert.ok(searchPageSource.includes("SearchPlayground"));
		assert.ok(!searchPageSource.includes("opacity-75"));

		const postSlugSource = readSource("src/pages/post/[slug].astro");
		assert.ok(postSlugSource.includes("SearchPlayground"));
		assert.ok(
			postSlugSource.includes("gemini-decision-2-eap-to-ga-codingcat-dev"),
		);
	});
});
