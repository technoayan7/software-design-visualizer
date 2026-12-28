import { aiAssistantUrl, foodOrderUrl, productionUrl } from "./site";

/** The animated journeys, for the search box. The words are what people type when they look for one. */
export interface JourneyInfo {
  name: string;
  tagline: string;
  words: string;
  href: string;
}

const partsAt = (urlOf: (part: string) => string) => (id: string, name: string, tagline: string, words: string): JourneyInfo => ({ name, tagline, words, href: urlOf(id) });
const part = partsAt(productionUrl);
const aiPart = partsAt(aiAssistantUrl);

export const JOURNEYS: JourneyInfo[] = [
  { name: "What happens when you order food", tagline: "From your phone to the kitchen and back", words: "food order delivery kitchen", href: foodOrderUrl() },
  part("whole", "How real software runs", "From a code change to a customer's answer, all in one picture", "production end to end flow devops deploy setup overview architecture"),
  part("build", "How code becomes an image", "Real software, part 1: Git, tests, Docker and the registry", "build pipeline cicd ci dockerfile image scan trivy ecr registry github actions jenkins layers multi stage pull policy"),
  part("deliver", "How a new version gets delivered", "Real software, part 2: Helm, Argo CD and the database job", "deliver deployment helm chart values template argo argocd gitops migration liquibase job sync labels selector immutable reconciliation three way merge backofflimit"),
  part("start", "How a new copy starts", "Real software, part 3: settings, passwords, cloud roles and health checks", "start pod control plane scheduler kubelet configmap secret secrets vault external eso iam role s3 probe probes readiness liveness environment etcd kubelet proxy downward emptydir seccomp capabilities fsgroup irsa"),
  part("request", "How a request travels", "Real software, part 4: from a tap on the phone to the database", "request dns cdn cloudfront waf alb nlb cors load balancer api gateway kong ingress service redis cache database s3 rate limit 429 l4 l7 layer discovery endpointslice clusterip nodeport externalname sliding window token bucket"),
  part("connect", "How services talk to each other", "Real software, part 5: internal calls, a bank outside, webhooks and Kafka", "connect internal service call discovery coredns microservices kafka event queue webhook callback nat egress timeout retry circuit breaker partner"),
  part("release", "How a canary release works", "Real software, part 6: a few customers first, then everybody", "release canary rollout rollouts blue green rolling analysis abort rollback maxsurge maxunavailable sigterm graceful shutdown"),
  part("grow", "How it survives a busy night", "Real software, part 7: more copies, more machines, and limits", "grow scale scaling autoscaling hpa vpa replicas pdb disruption budget network policy limits requests oomkilled node qos guaranteed burstable heap jvm keda zero trust flapping"),
  part("watch", "How you find out what is wrong", "Real software, part 8: logs, metrics, traces and alerts", "watch monitoring observability logs metrics traces prometheus grafana datadog alert alerts dashboard kubectl debug daemonset opentelemetry crashloopbackoff percentile p99 rate increase"),
  aiPart("whole", "How an AI assistant works", "From a customer's question to an answer you can trust, all in one picture", "ai engineering engineer agent chatbot assistant llm genai end to end flow architecture overview"),
  aiPart("answer", "How a model writes an answer", "AI assistant, part 1: the context, tokens, attention and the next word", "llm large language model token tokens tokenizer attention transformer context window prompt system prompt temperature top-p sampling hallucination streaming inference training fine-tuning"),
  aiPart("look-up", "How an AI finds the right page", "AI assistant, part 2: pieces, embeddings, two searches and a reranker", "rag retrieval augmented generation embedding embeddings vector database pgvector qdrant chunk chunking hybrid search bm25 rerank reranker hnsw citation source recall precision"),
  aiPart("act", "How an AI agent does things", "AI assistant, part 3: tools, the harness, and a person who says yes", "agent agents agentic tool calling function calling harness loop react mcp a2a human in the loop approval memory skills langgraph timeout retry idempotency multi agent"),
  aiPart("protect", "How guardrails protect an AI", "AI assistant, part 4: masks, a sandbox, small keys and a last check", "guardrail guardrails safety security prompt injection jailbreak pii sandbox permissions least privilege owasp red teaming data leak llama guard privacy eu ai act"),
  aiPart("serve", "How an AI serves many people", "AI assistant, part 5: a gateway, caches, small and large models, and a spare one", "serve gateway routing router fallback cost budget cache semantic cache prompt cache kv cache batching continuous vllm sglang gpu quantization speculative decoding distillation latency ttft litellm"),
  aiPart("check", "How you test an AI", "AI assistant, part 6: real questions, a judge, and a trace of every step", "eval evals evaluation judge llm as a judge golden dataset regression trace tracing observability opentelemetry langfuse phoenix a/b canary quality metrics"),
];

/** The journey that shows a whole subject at once, by track and by learning path. */
export const JOURNEY_OF: Partial<Record<string, Pick<JourneyInfo, "name" | "href">>> = {
  hld: { name: "What happens when you order food", href: foodOrderUrl() },
  ai: { name: "How an AI assistant works", href: aiAssistantUrl() },
  infra: { name: "How real software runs", href: productionUrl() },
};
