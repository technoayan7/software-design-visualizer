import { foodOrderUrl, productionUrl } from "./site";

/** The animated journeys, for the search box. The words are what people type when they look for one. */
export interface JourneyInfo {
  name: string;
  tagline: string;
  words: string;
  href: string;
}

const part = (id: string, name: string, tagline: string, words: string): JourneyInfo => ({ name, tagline, words, href: productionUrl(id) });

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
];
