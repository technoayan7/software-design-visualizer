import type { Lang } from "../patterns/types";

/** What stands under the journey: for every part, what you need, the files, and the point people get wrong. */
export interface GuideFile {
  /** Used in the address: `/journeys/production#dockerfile`. */
  id: string;
  name: string;
  /** One sentence: what this file is for. */
  about: string;
  lang: Lang;
  text: string;
  /** The words in it that matter, and what they do. */
  notes: Array<[code: string, meaning: string]>;
}

export interface GuidePart {
  needs: Array<[name: string, why: string]>;
  files: GuideFile[];
  mixup: string;
  ask: { q: string; a: string };
}

export const GUIDE: Record<string, GuidePart> = {
  build: {
    needs: [
      ["A Git repository", "Keeps the code, every old version of it, and who changed what."],
      ["A Dockerfile", "The recipe for your image: what goes in, in which order, and how to start it."],
      ["A pipeline", "Runs by itself after every change. GitHub Actions, GitLab CI and Jenkins all do this job."],
      ["A scanner", "Looks through the image for parts with known security holes. Trivy is a free one."],
      ["A registry", "The shelf for your images: Amazon ECR, Docker Hub or GitHub Packages."],
    ],
    files: [
      {
        id: "dockerfile",
        name: "Dockerfile",
        about: "It builds the program in one image, and copies only the result into a second, small one.",
        lang: "dockerfile",
        text: `# 1. Build the program. This big image is thrown away.
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src src
RUN mvn package

# 2. Keep only what is needed to run it.
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /src/target/shop.jar app.jar
USER 1000
ENTRYPOINT ["java", "-jar", "app.jar"]`,
        notes: [
          ["COPY pom.xml", "comes before the code. Libraries change rarely, so Docker can reuse that layer and the next build is fast."],
          ["--from=build", "takes one file out of the first image. Maven and your source code stay behind."],
          ["USER 1000", "runs the app as a normal user, not as root. If someone breaks in, they can do less."],
        ],
      },
      {
        id: "pipeline",
        name: "pipeline.yaml",
        about: "Every change on the main branch is tested, packed, scanned and stored. If one step fails, the next ones never run.",
        lang: "yaml",
        text: `on:
  push:
    branches: [main]
permissions:
  contents: read
  packages: write
env:
  IMAGE: ghcr.io/example/shop:1.4.\${{ github.run_number }}

jobs:
  image:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with: { distribution: temurin, java-version: 25 }
      - run: mvn verify
      - uses: docker/build-push-action@v7
        with: { load: true, tags: "\${{ env.IMAGE }}" }
      - uses: aquasecurity/trivy-action@v0.36.0
        with: { image-ref: "\${{ env.IMAGE }}", severity: CRITICAL, exit-code: 1 }
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}
      - run: docker push "$IMAGE"`,
        notes: [
          ["mvn verify", "builds the code and runs all tests."],
          ["github.run_number", "goes up by one every time, so each image gets its own number."],
          ["exit-code: 1", "makes the scan fail when it finds a critical hole. Without it, the scan only prints a list."],
          ["docker push", "is last. Only an image that passed everything reaches the registry."],
        ],
      },
    ],
    mixup: "An **image** is the package on the shelf: it never changes. A **container** is that package while it runs. You can start a hundred containers from one image.",
    ask: { q: "Why not call the image `latest`?", a: "Because `latest` points to something else tomorrow. Two machines could run different code under the same name, and you couldn't go back to the version from yesterday. A fixed number always means the same package." },
  },

  deliver: {
    needs: [
      ["A Kubernetes cluster", "A group of machines that run your containers. Amazon EKS and Google GKE give you one ready to use."],
      ["A second Git repository", "Holds only settings: which version, how many copies, how much memory. One file for each place."],
      ["Helm", "Fills your templates with those settings and makes plain YAML that Kubernetes understands."],
      ["Argo CD", "Watches Git and makes the cluster look like it. This way of working is called GitOps."],
      ["A migration tool", "Liquibase or Flyway: changes the database step by step, and remembers which steps are done."],
    ],
    files: [
      {
        id: "values",
        name: "values-live.yaml",
        about: "The numbers for the real shop. There is one such file for testing and one for practice, and a new version moves through them in that order.",
        lang: "yaml",
        text: `image:
  repository: ghcr.io/example/shop
  tag: "1.4.2"
replicas: 6
resources:
  requests:
    cpu: 500m
    memory: 500Mi
  limits:
    memory: 1Gi`,
        notes: [
          ["tag", "is the line that changes with every release. The pipeline writes it."],
          ["500m", "means 500 thousandths of a CPU, so half of one."],
        ],
      },
      {
        id: "template",
        name: "deployment.yaml",
        about: "The template. Everything between double brackets is a hole that Helm fills.",
        lang: "yaml",
        text: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: shop
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels: { app: shop }
  template:
    metadata:
      labels: { app: shop }
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      containers:
        - name: shop
          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}`,
        notes: [
          [".Values.replicas", "is read from the values file: 2 in one place, 6 in the other."],
          ["checksum/config", "is a fingerprint of the settings. When a setting changes, the fingerprint changes too, so Kubernetes starts new copies. Without it, old copies keep the old settings."],
          ["matchLabels", "says which copies belong to this Deployment. You can't change it later, so choose it well."],
        ],
      },
      {
        id: "argo",
        name: "application.yaml",
        about: "Tells Argo CD which folder in Git belongs to which place in the cluster.",
        lang: "yaml",
        text: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: shop-live
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example/shop-settings
    targetRevision: main
    path: shop
    helm:
      valueFiles: [values-live.yaml]
  destination:
    server: https://kubernetes.default.svc
    namespace: shop
  syncPolicy:
    automated:
      prune: true
      selfHeal: true`,
        notes: [
          ["selfHeal", "undoes changes that somebody made by hand on the cluster."],
          ["prune", "removes things from the cluster when you remove them from Git."],
        ],
      },
      {
        id: "migration",
        name: "migration-job.yaml",
        about: "Runs once before each release and changes the database. If it fails, the release stops.",
        lang: "yaml",
        text: `apiVersion: batch/v1
kind: Job
metadata:
  name: shop-migration
  annotations:
    argocd.argoproj.io/hook: PreSync
    argocd.argoproj.io/hook-delete-policy: BeforeHookCreation
spec:
  backoffLimit: 2
  activeDeadlineSeconds: 600
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: ghcr.io/example/shop-migrations:1.4.2
          args: ["update"]
          envFrom:
            - secretRef: { name: shop-db }`,
        notes: [
          ["PreSync", "means: before anything else of this release."],
          ["backoffLimit: 2", "allows two more tries after the first one. That makes three."],
          ["activeDeadlineSeconds", "stops a job that hangs, for example because it waits for a lock."],
          ["shop-db", "is the Secret with the password. It must already be there, so create it before the very first release."],
        ],
      },
    ],
    mixup: "The old copies are still running when the database changes. So only **add** things first. Remove an old column one release later, when nobody uses it any more.",
    ask: { q: "A teammate changes the number of copies by hand on the cluster. What happens?", a: "With `selfHeal` on, Argo CD sees that the cluster is different from Git, and changes it back. To keep the change, put it in Git." },
  },

  start: {
    needs: [
      ["The control plane", "The brain of the cluster: the API server, the scheduler, the controllers, and etcd, where all is written down. On EKS or GKE, the cloud runs it for you."],
      ["A ConfigMap", "Settings that everybody may see: names, addresses, switches."],
      ["A vault", "HashiCorp Vault or AWS Secrets Manager. The only place where a password is written down."],
      ["External Secrets", "A helper in the cluster. It copies passwords from the vault into Kubernetes, and looks for new ones again and again."],
      ["A cloud role", "Says what the app may do in the cloud, for example read one S3 bucket and nothing else."],
      ["Health checks", "Small addresses in your app, like `/health/ready`, that Kubernetes can ask."],
    ],
    files: [
      {
        id: "pod",
        name: "pod.yaml",
        about: "One copy of your app, with all it needs. In real life, this part sits inside the Deployment or Rollout.",
        lang: "yaml",
        text: `spec:
  serviceAccountName: shop
  containers:
    - name: shop
      image: ghcr.io/example/shop:1.4.2
      ports:
        - { name: http, containerPort: 8080 }
        - { name: health, containerPort: 9000 }
      env:
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef: { name: shop-db, key: password }
      volumeMounts:
        - { name: config, mountPath: /config }
        - { name: tmp, mountPath: /tmp }
      startupProbe:
        httpGet: { path: /health/live, port: health }
        periodSeconds: 5
        failureThreshold: 30
      readinessProbe:
        httpGet: { path: /health/ready, port: health }
      livenessProbe:
        httpGet: { path: /health/live, port: health }
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        readOnlyRootFilesystem: true
        allowPrivilegeEscalation: false
        capabilities: { drop: [ALL] }
  volumes:
    - name: config
      configMap: { name: shop-config }
    - name: tmp
      emptyDir: {}`,
        notes: [
          ["startupProbe", "gives a slow app up to 150 seconds (30 × 5). The other two questions wait until it says yes."],
          ["readinessProbe", "says no? Then no customers are sent here, but the copy is not stopped."],
          ["livenessProbe", "says no three times? Then the container is started again."],
          ["readOnlyRootFilesystem", "stops an attacker from writing files. The app may still write to `/tmp`."],
          ["port 9000", "is only for health checks and metrics. Customers never reach it."],
        ],
      },
      {
        id: "configmap",
        name: "configmap.yaml",
        about: "Settings as a file. The app finds it as `/config/application.yaml`.",
        lang: "yaml",
        text: `apiVersion: v1
kind: ConfigMap
metadata:
  name: shop-config
data:
  application.yaml: |
    shop:
      currency: INR
      cache-host: redis
    logging:
      level:
        root: info`,
        notes: [["application.yaml: |", "puts everything below it into one file with that name."]],
      },
      {
        id: "secret",
        name: "external-secret.yaml",
        about: "It says where the password is, not what it is. So this file can safely be in Git.",
        lang: "yaml",
        text: `apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: shop-db
spec:
  refreshInterval: 1h
  secretStoreRef:
    kind: ClusterSecretStore
    name: vault
  target:
    name: shop-db
  data:
    - secretKey: password
      remoteRef:
        key: shop/database
        property: password`,
        notes: [
          ["remoteRef", "is the place in the vault."],
          ["target", "is the Kubernetes Secret that the helper makes and keeps up to date."],
          ["refreshInterval", "is how often it looks for a new password."],
        ],
      },
      {
        id: "role",
        name: "service-account.yaml",
        about: "Connects your app to a role in the cloud. This example is for Amazon EKS.",
        lang: "yaml",
        text: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: shop
  annotations:
    eks.amazonaws.com/role-arn: arn:aws:iam::123456789012:role/shop`,
        notes: [["role-arn", "is the role. The pod shows who it is and gets a badge for a short time. No key is stored anywhere."]],
      },
    ],
    mixup: "A Kubernetes **Secret** is not locked by itself. It is only written in another form (base64), and anybody who may read it can turn it back. That is why the real password lives in a vault, and why few people may read Secrets.",
    ask: { q: "You changed the password in the vault. Why does the app still use the old one?", a: "The helper copies the new one within an hour, but environment variables are read only when a container starts. The copies need a restart to see it." },
  },

  request: {
    needs: [
      ["A name", "You rent `shop.example.com`, and DNS says which address belongs to it."],
      ["A CDN with a firewall", "Amazon CloudFront or Cloudflare. Gives away pictures from close by, and stops known attacks."],
      ["A load balancer", "The public door. An ALB understands HTTP: it opens the HTTPS and can read the path. An NLB only passes the bytes on, and is faster."],
      ["An API gateway", "Kong, Apache APISIX or Amazon API Gateway. Checks who asks, and how often."],
      ["Ingress and a Service", "The last part of the way: from the path in the address to one copy that is ready."],
      ["A database, a cache and S3", "For things that must stay, for things that must be fast, and for files."],
    ],
    files: [
      {
        id: "gateway",
        name: "gateway.yaml",
        about: "The rules at the door, here for the Kong gateway. They apply before your app sees anything.",
        lang: "yaml",
        text: `_format_version: "3.0"
services:
  - name: orders
    url: http://ingress.example.internal
    routes:
      - name: orders
        hosts: [shop.example.com]
        paths: [/orders]
        strip_path: false
    plugins:
      - name: cors
        config: { origins: ["https://shop.example.com"], credentials: true }
      - name: jwt
      - name: correlation-id
        config: { header_name: X-Request-ID, generator: uuid }
      - name: rate-limiting
        config:
          minute: 100
          limit_by: consumer
          policy: redis
          redis: { host: redis.example.internal, port: 6379 }`,
        notes: [
          ["jwt", "checks the login token. A wrong one gets “401”, and the app never hears of it. A right one: Kong writes who it is in a header, `X-Consumer-Username`, and your app can trust that."],
          ["cors", "is for browsers. It says which websites may call this API from a page."],
          ["correlation-id", "gives every request a number. Put it in all your logs, and you can follow one request."],
          ["policy: redis", "keeps one count for all gateways together. With `local`, each gateway counts alone, and three gateways would allow three times as much."],
        ],
      },
      {
        id: "ingress",
        name: "ingress.yaml",
        about: "Two small things: a path that leads to a Service, and the Service that leads to the copies.",
        lang: "yaml",
        text: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: shop
spec:
  ingressClassName: internal
  rules:
    - host: shop.example.com
      http:
        paths:
          - path: /orders
            pathType: Prefix
            backend:
              service:
                name: orders
                port: { name: http }
---
apiVersion: v1
kind: Service
metadata:
  name: orders
  labels: { app: shop }
spec:
  selector: { app: shop }
  ports:
    - { name: http, port: 80, targetPort: http }
    - { name: health, port: 9000, targetPort: health }`,
        notes: [
          ["selector", "finds the copies by their label. New copies are added by themselves, and only when they are ready."],
          ["port: 80", "is the door of the Service. `targetPort` is the door of the app behind it."],
          ["Ingress", "still works, but gets no new features. For a new cluster, look at the Gateway API: it does the same job and more."],
        ],
      },
    ],
    mixup: "**API gateway** and **Ingress** look alike. The gateway cares about *who*: login, limits, partners. Ingress only cares about *where*: this path goes to that Service. Small shops often use one tool for both.",
    ask: { q: "Three copies are running, but the Service sends nothing to the third one. Why?", a: "It isn't ready. Its readiness check says no, so its address is not in the list of the Service. The copy keeps running, and gets requests as soon as it says yes." },
  },

  connect: {
    needs: [
      ["A name for every service", "Kubernetes gives one to each Service, like `payments.payments`. Never write down the address of a copy: it changes."],
      ["A way out", "A NAT gateway in your cloud network. Give its address to partners who only let known callers in."],
      ["Time limits", "For every call: how long to wait, how often to try again, and when to stop asking."],
      ["A door for callbacks", "A route in your gateway for each partner, and a secret to check the signature."],
      ["Kafka or a queue", "For news that others may read later. Amazon MSK and SQS are run for you."],
    ],
    files: [
      {
        id: "clients",
        name: "clients.yaml",
        about: "How your app calls others. This is a settings file for Java with Spring Boot and Resilience4j; every language has something like it.",
        lang: "yaml",
        text: `clients:
  payments: # inside: the name of the Service
    url: http://payments.payments.svc.cluster.local
    timeout: 2s
  bank: # outside: on the internet
    url: https://api.bank.example
    timeout: 2s

resilience4j:
  retry:
    instances:
      bank:
        max-attempts: 2
        wait-duration: 200ms
  circuitbreaker:
    instances:
      bank:
        sliding-window-size: 10
        minimum-number-of-calls: 5
        failure-rate-threshold: 50
        wait-duration-in-open-state: 30s`,
        notes: [
          ["payments.payments", "is the name of the Service, then its namespace. From the same namespace, `payments` is enough."],
          ["timeout: 2s", "is our own setting: your code gives it to its HTTP client. Many clients wait for ever if you say nothing."],
          ["max-attempts: 2", "counts the first try too. So this is one more try, not two."],
          ["failure-rate-threshold: 50", "opens the fuse when half of the last calls failed, but only after at least 5 calls."],
          ["wait-duration-in-open-state", "is how long nobody asks the bank. Then a few test calls find out whether it is back."],
        ],
      },
      {
        id: "webhook",
        name: "webhook-route.yaml",
        about: "A second door in the Kong gateway, only for the bank.",
        lang: "yaml",
        text: `_format_version: "3.0"
services:
  - name: bank-callbacks
    url: http://ingress.example.internal
    routes:
      - name: bank-callbacks
        hosts: [shop.example.com]
        paths: [/callbacks/bank]
        methods: [POST]
        strip_path: false
    plugins:
      - name: ip-restriction
        config: { allow: [198.51.100.7/32] }
      - name: rate-limiting
        config: { minute: 1000, limit_by: ip, policy: local }`,
        notes: [
          ["allow", "lists the addresses that may call. Everybody else gets “403”. Behind a load balancer, first tell Kong to trust it (`trusted_ips`), or it only sees the load balancer."],
          ["methods: [POST]", "opens the door for one kind of call only."],
          ["bank-callbacks", "has no login, so your app must check the signature in the request. An address alone is not proof."],
        ],
      },
      {
        id: "topic",
        name: "kafka-topic.yaml",
        about: "A list of events that others can read. This file needs Strimzi, which runs Kafka in Kubernetes.",
        lang: "yaml",
        text: `apiVersion: kafka.strimzi.io/v1
kind: KafkaTopic
metadata:
  name: order-events
  labels:
    strimzi.io/cluster: events
spec:
  partitions: 6
  replicas: 3
  config:
    min.insync.replicas: 2
    retention.ms: 604800000`,
        notes: [
          ["partitions: 6", "lets up to six copies of one service share the reading."],
          ["replicas: 3", "keeps every event on three machines."],
          ["retention.ms", "keeps events for seven days. A service that was off for a day can still read all of them."],
        ],
      },
      {
        id: "egress",
        name: "egress-policy.yaml",
        about: "Where the app may go. A thief inside it can't send your data just anywhere.",
        lang: "yaml",
        text: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: shop-out
spec:
  podSelector:
    matchLabels: { app: shop }
  policyTypes: [Egress]
  egress:
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kube-system }
      ports: [{ port: 53, protocol: UDP }, { port: 53, protocol: TCP }]
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: payments }
    - to:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: kafka }`,
        notes: [
          ["port: 53", "is DNS. People forget it, and then no name works any more."],
          ["egress", "is a full list. Your database, the cache and S3 need a line too, by address: `ipBlock`."],
          ["payments", "is the only other team this app talks to. The bank isn't here, because only Payments calls it."],
        ],
      },
    ],
    mixup: "A **call** waits for an answer: “Is this paid?” An **event** tells what happened, and waits for nobody: “Order 52 is paid.” Too many calls in a row make an app slow, and it breaks when one of them breaks.",
    ask: { q: "The call to the bank took too long. May you just try again?", a: "Only if doing it twice is safe. Maybe the bank did move the money, and only its answer got lost. Send the same order number again, a so-called idempotency key. Then the bank knows that it is the same payment." },
  },

  release: {
    needs: [
      ["Argo Rollouts", "Does the steps of a canary release. It takes the place of the normal Deployment."],
      ["A way to split traffic", "The Gateway API or a service mesh. It can really send 25% of the requests to the new version."],
      ["Good numbers", "Requests and errors for each version. Without them, nobody can tell whether the new one is fine."],
      ["A limit", "Decide before the release how many errors are too many."],
    ],
    files: [
      {
        id: "rollout",
        name: "rollout.yaml",
        about: "The steps: a quarter, half, everybody, with a check in between.",
        lang: "yaml",
        text: `apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: shop
spec:
  replicas: 6
  selector:
    matchLabels: { app: shop }
  strategy:
    canary:
      stableService: shop-stable
      canaryService: shop-canary
      trafficRouting:
        plugins:
          argoproj-labs/gatewayAPI: { httpRoute: shop, namespace: shop }
      steps:
        - setWeight: 25
        - analysis:
            templates: [{ templateName: few-errors }]
        - setWeight: 50
        - analysis:
            templates: [{ templateName: few-errors }]
        - setWeight: 100
  template: {} # the same pod as in a Deployment`,
        notes: [
          ["setWeight: 25", "sends 25% of the requests to the new version."],
          ["trafficRouting", "does the split. Without it, the split is only as good as the number of copies: with 4 copies, 25% is one copy."],
          ["analysis", "runs the check below, and goes on only if it is happy."],
        ],
      },
      {
        id: "analysis",
        name: "analysis.yaml",
        about: "The robot's question: did at least 99 of 100 requests to the new version go well?",
        lang: "yaml",
        text: `apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: few-errors
spec:
  metrics:
    - name: good-answers
      interval: 1m
      count: 3
      failureLimit: 0
      successCondition: len(result) > 0 && result[0] >= 0.99
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            sum(rate(http_requests_total{service="shop-canary", status!~"5.."}[2m]))
            /
            sum(rate(http_requests_total{service="shop-canary"}[2m]))`,
        notes: [
          ["count: 3", "asks three times, one minute apart."],
          ["failureLimit: 0", "stops the release at the first bad answer."],
          ["len(result) > 0", "says that no numbers is also a bad answer. A broken graph must not look like good news."],
        ],
      },
    ],
    mixup: "**Rolling update**: swaps copies one by one, and only looks whether they start. **Canary**: gives the new version a few customers and looks at the numbers. **Blue-green**: runs two full sets, and moves everybody at once.",
    ask: { q: "The canary was stopped, and everybody is back on the old version. Are you done?", a: "No. Git still asks for the new version, so Git and the cluster are different. Change the number back in Git, then look for the bug in peace." },
  },

  grow: {
    needs: [
      ["Requests and limits", "How much CPU and memory a copy is promised, and how much memory it may use at most."],
      ["An HPA", "The Horizontal Pod Autoscaler: more copies when it's busy, fewer when it's quiet."],
      ["A VPA", "The Vertical Pod Autoscaler: a better size for each copy. You install it yourself."],
      ["A node autoscaler", "Cluster Autoscaler or Karpenter: rents machines when copies don't fit, and gives them back."],
      ["A disruption budget", "How many copies may be away at the same time when somebody repairs a machine."],
      ["A network policy", "Who may talk to your app."],
    ],
    files: [
      {
        id: "hpa",
        name: "hpa.yaml",
        about: "Between 6 and 20 copies, and each one about 60% busy.",
        lang: "yaml",
        text: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: shop
spec:
  scaleTargetRef:
    apiVersion: argoproj.io/v1alpha1
    kind: Rollout
    name: shop
  minReplicas: 6
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 600`,
        notes: [
          ["averageUtilization: 60", "is 60% of the CPU that you asked for in `requests`. Without `requests`, the HPA can't do its sum."],
          ["stabilizationWindowSeconds", "waits ten quiet minutes before it removes copies. So a short break doesn't stop copies that are needed again a minute later."],
        ],
      },
      {
        id: "limits",
        name: "resources.yaml",
        about: "A promise and a fence for each container.",
        lang: "yaml",
        text: `resources:
  requests:
    cpu: 500m
    memory: 500Mi
  limits:
    memory: 1Gi`,
        notes: [
          ["requests", "is the promise. Kubernetes only uses a machine that has this much left."],
          ["limits.memory", "is the fence. Who crosses it is stopped: “OOMKilled”, exit code 137."],
          ["no CPU limit", "is a choice. Too much CPU doesn't stop a container, it only makes it slower. Some teams set one, others don't."],
        ],
      },
      {
        id: "vpa",
        name: "vpa.yaml",
        about: "Looks at real use and suggests a size. Here it only gives advice, and only for memory.",
        lang: "yaml",
        text: `apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: shop
spec:
  targetRef:
    apiVersion: argoproj.io/v1alpha1
    kind: Rollout
    name: shop
  updatePolicy:
    updateMode: "Off"
  resourcePolicy:
    containerPolicies:
      - containerName: shop
        controlledResources: [memory]`,
        notes: [
          ['updateMode: "Off"', "only writes down its advice. With `Recreate`, it also stops copies and starts them with the new size, so do that at a quiet time."],
          ["[memory]", "keeps it away from CPU. The HPA already works with CPU, and two helpers on the same number fight each other."],
        ],
      },
      {
        id: "pdb",
        name: "pdb.yaml",
        about: "One line that makes repairs harmless.",
        lang: "yaml",
        text: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: shop
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: shop }`,
        notes: [["maxUnavailable: 1", "lets only one copy be away during planned work. It can't help when a machine simply dies."]],
      },
      {
        id: "network",
        name: "network-policy.yaml",
        about: "As soon as this exists, everybody who is not on the list is turned away.",
        lang: "yaml",
        text: `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: shop
spec:
  podSelector:
    matchLabels: { app: shop }
  policyTypes: [Ingress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: gateway }
      ports: [{ port: http }]
    - from:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: monitoring }
      ports: [{ port: health }]`,
        notes: [
          ["policyTypes: [Ingress]", "is about traffic that comes in. The word has nothing to do with the Ingress from the request part."],
          ["namespaceSelector", "lets a whole part of the cluster in, here the gateway and the monitoring."],
        ],
      },
    ],
    mixup: "**HPA** changes how *many* copies there are. **VPA** changes how *big* each one is. Busy because of many customers? More copies. Always short of memory, even at night? A bigger copy.",
    ask: { q: "A machine dies. How long until Kubernetes starts the lost copies somewhere else?", a: "Often a few minutes. First it must notice that the machine is silent, and then it waits about five minutes in case it comes back. Until then the other copies do the work, so always run more than one." },
  },

  watch: {
    needs: [
      ["Logs", "A collector on every machine sends all lines to one place: Loki, Elasticsearch or Datadog."],
      ["Metrics", "Prometheus asks every copy for its numbers and keeps them."],
      ["Traces", "OpenTelemetry follows one request through all parts, and sends the story to Jaeger, Tempo or Datadog."],
      ["A dashboard", "Grafana or Datadog. Four graphs are a good start: traffic, errors, speed, and how full it is."],
      ["Alerts", "Only for things that hurt customers, and always with a link that says what to do."],
    ],
    files: [
      {
        id: "scrape",
        name: "service-monitor.yaml",
        about: "Tells Prometheus where your numbers are. It needs the Prometheus Operator.",
        lang: "yaml",
        text: `apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: shop
spec:
  selector:
    matchLabels: { app: shop }
  endpoints:
    - port: health
      path: /metrics
      interval: 15s`,
        notes: [["interval: 15s", "asks each copy every 15 seconds. A problem shorter than that may not be in the graph."]],
      },
      {
        id: "alert",
        name: "alert.yaml",
        about: "Wakes somebody up when one in twenty answers takes longer than a second, for five minutes.",
        lang: "yaml",
        text: `apiVersion: monitoring.coreos.com/v1
kind: PrometheusRule
metadata:
  name: shop
spec:
  groups:
    - name: shop
      rules:
        - alert: ShopIsSlow
          expr: |
            histogram_quantile(0.95,
              sum by (le) (rate(http_request_duration_seconds_bucket{service="orders"}[5m]))
            ) > 1
          for: 5m
          labels: { severity: page }
          annotations:
            summary: Customers wait longer than 1 second
            runbook_url: https://wiki.example.com/shop-is-slow`,
        notes: [
          ["0.95", "is the p95: 95 of 100 answers are faster than this number. An average hides the slow ones."],
          ["for: 5m", "waits, so that one short peak doesn't wake anybody."],
          ["runbook_url", "is a page with the first steps. At night, nobody remembers them."],
        ],
      },
      {
        id: "commands",
        name: "First commands",
        about: "When a copy doesn't work, look in this order. The first strange answer is usually the reason.",
        lang: "shell",
        text: `# 1. Do the copies run? How often did they restart?
kubectl get pods -n shop
# 2. What did the last one say before it stopped?
kubectl logs -n shop shop-7d9f-abcde --previous
# 3. Why was it stopped, or why can't it start?
kubectl describe pod -n shop shop-7d9f-abcde
# 4. Are there ready copies behind the Service?
kubectl get endpointslices -n shop -l kubernetes.io/service-name=orders
# 5. Does the cluster know the name of the other service?
kubectl run test -n shop --rm -it --restart=Never --image=busybox -- nslookup payments.payments.svc.cluster.local
# 6. Is a release going on? Stop it if it looks bad.
kubectl argo rollouts get rollout shop -n shop
kubectl argo rollouts abort shop -n shop`,
        notes: [
          ["--previous", "shows the lines of the container that already stopped. The new one hasn't seen the problem yet."],
          ["describe", "ends with a list of events: “OOMKilled”, “image not found”, “no machine has enough memory”."],
          ["nslookup", "asks the DNS of the cluster. No answer? Then the name is wrong, or a network policy blocks DNS."],
          ["endpointslices", "is the list of addresses behind a Service. Empty? Then no copy is ready, or the labels don't match."],
        ],
      },
    ],
    mixup: "**Metrics** are cheap, so keep them for everything: they show *that* something is wrong. **Logs** and **traces** cost more, but they show *why* and *where*. Start with metrics, then go deeper.",
    ask: { q: "Errors went up at 21:04. What do you check first?", a: "What changed just before 21:04. Most problems come from a change: a release, a setting, a new customer. If it was a release, go back first and look for the reason later." },
  },
};

/** Building it for the first time: one step after the other, and it works after each of them. */
export const FIRST_STEPS: Array<[step: string, why: string]> = [
  ["Run it in Docker on your laptop", "Write the Dockerfile. If it doesn't run here, it won't run anywhere."],
  ["Let a pipeline build it", "Tests, image, registry. From now on, nobody builds by hand."],
  ["Start it in a small cluster", "A Deployment with two copies, a Service, and the three health checks."],
  ["Take settings and passwords out", "ConfigMap for the first, a vault and External Secrets for the second."],
  ["Open the door", "DNS, a load balancer with HTTPS, and Ingress. Add a gateway when you have partners, limits or many services."],
  ["Give every call a time limit", "Calls to other services and to the outside: two seconds, one more try, then stop. Kafka for what can wait."],
  ["Put everything into Helm and Git", "Then let Argo CD do the releases."],
  ["Look at it", "Logs, four graphs, and one alert that matters. Do this before you have many customers."],
  ["Make it strong", "Memory limits, an HPA, a disruption budget and a network policy."],
  ["Release in small steps", "A canary needs good numbers, so it comes last."],
];

/** The part that a file belongs to. */
export const partOfFile = (id: string) => Object.keys(GUIDE).find((part) => GUIDE[part].files.some((f) => f.id === id));
