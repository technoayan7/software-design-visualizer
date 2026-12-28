import type { PatternId } from "../patterns/catalog";
import type { CourseInfo, TopicInfo } from "./types";

const t = (id: string, name: string, more: { lessons?: PatternId[]; words?: string } = {}): TopicInfo => ({ id, name, ...more });

/** Every course with its topics in order. The texts are in `content/<id>.ts` and load when a course is opened. */
export const COURSES: CourseInfo[] = [
  {
    id: "ai-engineering",
    name: "AI Engineering",
    tagline: "From your first prompt to agents that are safe, tested and affordable",
    intro: "For people who can program and want to build AI apps, without training models themselves. At the end you know the words, can build an assistant and an agent, and can say if they're any good.",
    icon: "bot",
    color: "#e879f9",
    sections: [
      {
        name: "Start here",
        topics: [
          t("the-job", "What an AI engineer does", { words: "role career machine learning ML engineer" }),
          t("words-models", "The words you'll hear: models", { lessons: ["llm", "tokens"], words: "terms glossary LLM weights inference hallucination multimodal cutoff" }),
          t("words-apps", "The words you'll hear: apps and agents", { lessons: ["aiAgents"], words: "terms glossary RAG tool agent harness MCP guardrail eval trace" }),
        ],
      },
      {
        name: "How models behave",
        topics: [
          t("tokens-context", "Tokens and the context window", { lessons: ["tokens"], words: "overflow stateless history price" }),
          t("sampling", "Temperature and top-p", { lessons: ["llm"], words: "sampling random deterministic" }),
          t("reasoning", "Models that think first", { words: "reasoning tokens effort chain of thought thinking" }),
          t("choose-model", "Choosing a model", { lessons: ["evals", "llmGateway"], words: "model selection benchmark ranking" }),
          t("streaming", "Streaming", { lessons: ["aiChat", "realtime"], words: "SSE server-sent events first token" }),
          t("multimodal", "Pictures, documents and voice", { words: "multimodal vision speech audio voice agent" }),
        ],
      },
      {
        name: "Talking to the model",
        topics: [
          t("system-user", "System and user prompts", { lessons: ["prompts"], words: "system prompt instructions role" }),
          t("few-shot", "Showing examples", { lessons: ["prompts"], words: "few-shot zero-shot" }),
          t("prompt-versions", "Templates and versions", { words: "prompt template version git management" }),
          t("chaining", "Several small steps", { lessons: ["agentTeams"], words: "prompt chaining pipeline" }),
          t("structured-output", "Answers a program can read", { lessons: ["toolCalling"], words: "structured output JSON schema" }),
          t("tool-calling", "Tool calling", { lessons: ["toolCalling"], words: "function calling" }),
          t("context-engineering", "Context engineering", { lessons: ["contextEngineering"], words: "context rot budget order" }),
          t("compaction", "When a chat gets too long", { lessons: ["contextEngineering", "agentMemory"], words: "compaction compression summary history" }),
        ],
      },
      {
        name: "Your own data",
        topics: [
          t("embeddings", "Embeddings", { lessons: ["embeddings"], words: "vector cosine similarity semantic search" }),
          t("parsing", "Reading PDFs and scans", { words: "document parsing PDF OCR ingestion tables" }),
          t("chunking", "Cutting documents into pieces", { lessons: ["rag"], words: "chunking overlap" }),
          t("vector-index", "Vector databases and filters", { lessons: ["vectorDb"], words: "HNSW metadata filter Pinecone Qdrant Weaviate pgvector Milvus" }),
          t("hybrid-rerank", "Hybrid search and reranking", { lessons: ["hybridSearch"], words: "BM25 RRF reranker" }),
          t("query-rewriting", "Better searches and agentic RAG", { lessons: ["hybridSearch", "rag"], words: "query rewriting agentic RAG" }),
          t("rag-or-tuning", "RAG or fine-tuning?", { lessons: ["rag", "fineTuning"], words: "fine-tuning LoRA training" }),
        ],
      },
      {
        name: "Agents",
        topics: [
          t("agent-loop", "Look, think, act", { lessons: ["aiAgents"], words: "agent loop observe ReAct planning" }),
          t("workflow-or-agent", "Workflow or agent?", { lessons: ["agentTeams"], words: "workflow router orchestrator" }),
          t("agent-memory", "Memory", { lessons: ["agentMemory"], words: "short-term long-term memory" }),
          t("multi-agent", "Several agents", { lessons: ["agentTeams"], words: "multi-agent subagent orchestrator" }),
          t("human-loop", "When a person decides", { lessons: ["agentHarness", "agentSafety"], words: "human in the loop approval" }),
          t("frameworks", "Frameworks", { words: "LangGraph LangChain OpenAI Agents SDK Google ADK CrewAI Claude Agent SDK" }),
          t("computer-use", "Agents that use a screen", { words: "computer use browser agent" }),
        ],
      },
      {
        name: "Tools and the harness",
        topics: [
          t("mcp", "MCP", { lessons: ["mcp"], words: "Model Context Protocol server client host resources prompts" }),
          t("mcp-security", "MCP and security", { lessons: ["mcp", "guardrails"], words: "OAuth tool poisoning authorization" }),
          t("a2a", "A2A: agents that work together", { words: "Agent2Agent agent card task artifact protocol" }),
          t("agent-skills", "Agent Skills", { words: "SKILL.md progressive disclosure" }),
          t("harness", "Harness engineering", { lessons: ["agentHarness"], words: "runtime loop limits budget" }),
          t("checkpoints", "Checkpoints", { lessons: ["agentHarness", "idempotency"], words: "resume state durable retry" }),
        ],
      },
      {
        name: "Is it any good?",
        topics: [
          t("evals", "Evals", { lessons: ["evals"], words: "evaluation test set dataset regression" }),
          t("llm-judge", "A model as judge", { lessons: ["evals"], words: "LLM-as-judge bias calibration" }),
          t("rag-evals", "Testing RAG", { lessons: ["hybridSearch", "evals"], words: "recall precision faithfulness groundedness" }),
          t("agent-evals", "Testing agents", { lessons: ["evals"], words: "trajectory end state" }),
          t("tracing", "Traces", { lessons: ["monitoring"], words: "observability OpenTelemetry Langfuse LangSmith Arize Phoenix" }),
          t("feedback-loop", "Learning from real talks", { lessons: ["evals"], words: "feedback error analysis production monitoring" }),
        ],
      },
      {
        name: "Ready for real users",
        topics: [
          t("gateway", "Gateway, routing and fallback", { lessons: ["llmGateway"], words: "LLM gateway model routing failover rate limit 429" }),
          t("caches", "Two kinds of cache", { lessons: ["llmGateway", "contextEngineering"], words: "prompt caching semantic cache" }),
          t("batch-parallel", "Batches, and side by side", { lessons: ["asyncTasks"], words: "batch parallel async concurrency" }),
          t("latency", "Making it fast", { words: "latency TTFT p95 time to first token" }),
          t("serving", "Running a model yourself", { lessons: ["aiChat"], words: "vLLM self-hosting GPU quantization distillation speculative decoding inference" }),
          t("cost", "What it costs", { lessons: ["llmGateway"], words: "price budget tokens cost tracking" }),
        ],
      },
      {
        name: "Safe",
        topics: [
          t("prompt-injection", "Prompt injection", { lessons: ["guardrails"], words: "jailbreak indirect injection attack" }),
          t("data-leaks", "Private data", { lessons: ["agentSafety"], words: "PII masking leakage privacy" }),
          t("output-checks", "Checking what comes out", { lessons: ["guardrails", "agentSafety"], words: "output validation guardrails" }),
          t("permissions-sandbox", "Small rights and a closed box", { lessons: ["agentSafety"], words: "least privilege sandbox permissions" }),
          t("limits", "Limits and a kill switch", { lessons: ["agentSafety", "rateLimiter"], words: "rate limit spend limit kill switch" }),
          t("owasp", "The OWASP lists", { lessons: ["guardrails"], words: "OWASP Top 10 LLM agentic security checklist" }),
          t("ai-rules", "Laws and rules", { words: "EU AI Act GDPR compliance transparency governance" }),
        ],
      },
      {
        name: "Build it",
        topics: [
          t("project-assistant", "Project 1: a document assistant", { lessons: ["rag", "hybridSearch"], words: "portfolio RAG knowledge assistant" }),
          t("project-agent", "Project 2: an agent for backend work", { lessons: ["agentHarness", "mcp"], words: "portfolio autonomous agent on-call" }),
          t("project-gateway", "Project 3: a model gateway", { lessons: ["llmGateway"], words: "portfolio Go gateway" }),
          t("six-months", "A plan for six months", { words: "roadmap study plan career" }),
        ],
      },
    ],
  },
  {
    id: "go",
    name: "Go",
    tagline: "From your first variable to a web API that does many things at once",
    intro: "For people who can program a little and are new to Go. At the end you can read a Go service, add an endpoint to it, and use goroutines without breaking things.",
    icon: "code",
    color: "#22d3ee",
    sections: [
      {
        name: "Basic syntax",
        topics: [
          t("lexer-and-types", "How Go reads your code: tokens and types", { words: "lexer compiler static typing" }),
          t("variables", "Variables and data types", { words: "var := zero value int string bool float64" }),
          t("fmt", "Formatting text with fmt", { words: "Printf Sprintf %v verbs" }),
          t("constants-iota", "Constants and iota", { words: "const enum" }),
          t("comma-ok", "The \"comma ok\" form", { words: "type assertion map lookup" }),
        ],
      },
      {
        name: "Data structures",
        topics: [
          t("pointers", "Pointers", { words: "address & * nil" }),
          t("arrays", "Arrays"),
          t("slices", "Slices", { words: "append len cap make" }),
          t("maps", "Maps", { words: "hash table dictionary" }),
          t("structs", "Structs", { words: "fields embedding tags" }),
        ],
      },
      {
        name: "Logic and control flow",
        topics: [
          t("conditionals", "Conditions: if and switch"),
          t("loops", "Loops", { words: "for range break continue" }),
          t("functions", "Functions and several return values", { words: "error handling" }),
          t("methods", "Methods", { words: "receiver pointer value" }),
          t("interfaces", "Interfaces", { lessons: ["strategy", "adapter"], words: "implicit nil any" }),
          t("defer-panic-recover", "defer, panic and recover"),
        ],
      },
      {
        name: "Data and web basics",
        topics: [
          t("files-io", "Files and IO", { words: "io.Reader os bufio" }),
          t("web-requests", "Web requests and URLs", { lessons: ["openWebsite"], words: "http client timeout net/url" }),
          t("get-post", "GET and POST", { words: "http methods body query" }),
          t("modules", "Modules", { words: "go.mod go.sum import package" }),
        ],
      },
      {
        name: "Building an API",
        topics: [
          t("routing", "REST routes and endpoints", { lessons: ["apiStyles"], words: "ServeMux handler status code" }),
          t("json", "JSON in and out", { words: "marshal unmarshal encoding tags" }),
          t("database-crud", "Talking to a database (CRUD)", { lessons: ["transactions"], words: "database/sql query exec rows" }),
          t("handlers", "Handlers and controllers", { words: "layers service repository context" }),
          t("env-dependencies", "Settings from the environment, and dependencies", { words: "env config go get go mod tidy" }),
        ],
      },
      {
        name: "Concurrency",
        topics: [
          t("goroutines", "Goroutines", { lessons: ["threads", "threadPool"], words: "scheduler WaitGroup" }),
          t("synchronization", "Synchronization", { lessons: ["raceCondition", "deadlock"], words: "sync Mutex atomic race detector" }),
          t("channels", "Channels", { lessons: ["asyncTasks"], words: "select buffered close" }),
        ],
      },
    ],
  },
  {
    id: "java-spring",
    name: "Java and Spring Boot",
    tagline: "Core Java, then a real service with Spring Boot",
    intro: "For people starting with Java at work. At the end you know what Spring does behind your back, and you can build, test, secure and ship a small service.",
    icon: "boxes",
    color: "#84cc16",
    sections: [
      {
        name: "Core Java",
        topics: [
          t("java-basics", "Java basics", { words: "variables types operators if switch loops String equals" }),
          t("oop", "Object-oriented programming", { lessons: ["solid"], words: "class object inheritance polymorphism abstraction encapsulation interface" }),
          t("exceptions", "Exceptions", { words: "try catch finally throw throws checked" }),
        ],
      },
      {
        name: "Spring Core",
        topics: [
          t("ioc-di", "What Spring is: inversion of control and dependency injection", { lessons: ["factory"], words: "IoC DI container" }),
          t("beans", "Spring beans", { lessons: ["singleton", "proxy"], words: "@Component @Bean @Autowired lifecycle scope" }),
          t("configuration", "Configuration and profiles", { words: "@Configuration @Profile application.yaml @Value" }),
        ],
      },
      {
        name: "Spring Boot",
        topics: [
          t("boot-intro", "What Spring Boot adds", { words: "starters auto-configuration" }),
          t("project-setup", "Setting up a project", { words: "Spring Initializr Maven Gradle" }),
          t("rest-api", "Building a REST API", { lessons: ["apiStyles"], words: "@RestController @RequestMapping PathVariable RequestParam RequestBody ResponseEntity" }),
          t("spring-data-jpa", "Reading and saving data with Spring Data JPA", { lessons: ["transactions"], words: "@Entity @Id JpaRepository CrudRepository Hibernate" }),
          t("database-connection", "Connecting to a database", { words: "datasource driver HikariCP Flyway" }),
          t("security", "Spring Security basics", { lessons: ["authTokens", "chain"], words: "login filter SecurityFilterChain password CSRF" }),
          t("testing", "Testing with JUnit and Mockito", { words: "unit test mock @SpringBootTest @WebMvcTest" }),
          t("logging-monitoring", "Logging and monitoring", { lessons: ["monitoring"], words: "SLF4J Logback Actuator health" }),
          t("deployment", "Packaging and deploying", { lessons: ["dockerLayers", "cicd"], words: "jar war docker CI/CD" }),
        ],
      },
    ],
  },
  {
    id: "kafka",
    name: "Kafka",
    tagline: "A shared diary of events that many services can read",
    intro: "For people whose service sends or reads Kafka messages. At the end you know where a message goes, why some arrive twice, and how to use Kafka from Spring Boot.",
    icon: "partition",
    color: "#a78bfa",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("what-is-kafka", "What Kafka is, and what it's for", { lessons: ["pubSub"], words: "event streaming use cases log" }),
          t("topics-partitions-offsets", "Topics, partitions and offsets", { lessons: ["kafkaGroups"] }),
          t("brokers-clusters", "Brokers, clusters and ZooKeeper", { words: "KRaft controller leader replica ISR" }),
          t("producers-consumers", "Producers and consumers", { words: "key batch poll commit acks" }),
          t("consumer-groups", "Consumer groups", { lessons: ["kafkaGroups"], words: "rebalance lag" }),
        ],
      },
      {
        name: "Setup and first commands",
        topics: [
          t("install", "Download and install Kafka", { words: "docker" }),
          t("start", "Start a broker (with or without ZooKeeper)", { words: "KRaft kafka-storage" }),
          t("create-topic", "Create a topic", { words: "kafka-topics partitions replication" }),
          t("cli-producer", "Send messages from the command line", { words: "kafka-console-producer" }),
          t("cli-consumer", "Read messages from the command line", { words: "kafka-console-consumer from-beginning" }),
        ],
      },
      {
        name: "Kafka with Spring Boot",
        topics: [
          t("spring-dependency", "Add Spring Kafka", { words: "spring-kafka dependency" }),
          t("spring-config", "Configure producer and consumer", { words: "bootstrap-servers group-id auto-offset-reset" }),
          t("kafka-template", "Send messages with KafkaTemplate", { lessons: ["outbox"] }),
          t("kafka-listener", "Receive messages with @KafkaListener", { lessons: ["idempotency"], words: "retry dead letter ack" }),
        ],
      },
      {
        name: "Going further",
        topics: [
          t("serdes", "Turning objects into bytes and back (SerDes)", { words: "serializer deserializer JSON Avro schema registry" }),
          t("connect", "Kafka Connect", { words: "source sink connector Debezium CDC" }),
          t("streams", "Kafka Streams", { words: "real-time windows KTable KStream" }),
          t("ordering-guarantees", "Order and delivery guarantees", { lessons: ["idempotency", "outbox"], words: "at least once exactly once at most once idempotent" }),
        ],
      },
    ],
  },
  {
    id: "prometheus",
    name: "Prometheus",
    tagline: "Collect numbers from your services, and ring when they look wrong",
    intro: "For people who own a service and want to know how it's doing. At the end your app shows its own numbers, you can ask questions about them, and the right alert reaches the right person.",
    icon: "activity",
    color: "#fb923c",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("what-is-prometheus", "What Prometheus is", { lessons: ["prometheus", "monitoring"], words: "metrics alerting" }),
          t("pull-model", "It pulls, you don't push", { lessons: ["prometheus"], words: "scrape Pushgateway" }),
          t("architecture", "The parts: server, exporters, Alertmanager", { lessons: ["prometheus"] }),
          t("metric-types", "Four kinds of metric", { lessons: ["promql"], words: "counter gauge histogram summary" }),
          t("labels", "Labels", { lessons: ["prometheus"], words: "cardinality" }),
        ],
      },
      {
        name: "Setup and configuration",
        topics: [
          t("install", "Install Prometheus", { words: "docker local 9090" }),
          t("prometheus-yml", "A basic prometheus.yml"),
          t("scrape-configs", "Scrape configs and jobs", { words: "targets service discovery relabel" }),
        ],
      },
      {
        name: "Numbers from your own app",
        topics: [
          t("expose-metrics", "Show metrics from an app", { words: "/metrics client library" }),
          t("micrometer", "Spring Boot with Micrometer", { words: "MeterRegistry Timer Counter" }),
          t("actuator-endpoint", "The /actuator/prometheus page", { words: "management endpoints exposure" }),
        ],
      },
      {
        name: "Asking questions with PromQL",
        topics: [
          t("promql-intro", "What PromQL is", { lessons: ["promql"], words: "instant vector range vector" }),
          t("basic-queries", "First queries: up, rate() and sum by()", { lessons: ["promql"], words: "increase irate" }),
          t("filter-aggregate", "Filter and add up", { lessons: ["promql"], words: "avg max topk without histogram_quantile" }),
        ],
      },
      {
        name: "Alerting",
        topics: [
          t("alertmanager", "Set up Alertmanager", { words: "route receiver group silence inhibit Slack" }),
          t("alerting-rules", "Write alert rules", { words: "expr for pending firing" }),
          t("grafana-integration", "Use it from Grafana", { lessons: ["grafana"] }),
        ],
      },
    ],
  },
  {
    id: "grafana",
    name: "Grafana",
    tagline: "Turn numbers into a screen that answers questions",
    intro: "For people who look at dashboards, or have to build one. At the end you can connect your data, choose the right chart, and set an alert that's worth waking up for.",
    icon: "dashboard",
    color: "#fbbf24",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("what-is-grafana", "What Grafana is", { lessons: ["grafana"], words: "visualization dashboards" }),
          t("key-parts", "Data sources, dashboards and panels", { lessons: ["grafana"] }),
        ],
      },
      {
        name: "Setup and first steps",
        topics: [
          t("install", "Install Grafana", { words: "docker local 3000" }),
          t("ui-tour", "Find your way around", { words: "explore menu time range" }),
          t("users-teams", "Users and teams", { words: "roles viewer editor admin folder permission" }),
        ],
      },
      {
        name: "Connecting data",
        topics: [
          t("data-sources", "What a data source is"),
          t("connect-prometheus", "Connect Grafana to Prometheus", { lessons: ["prometheus"] }),
          t("other-sources", "Other sources: Loki, PostgreSQL and more", { lessons: ["monitoring"], words: "logs traces Tempo SQL" }),
        ],
      },
      {
        name: "Building dashboards",
        topics: [
          t("first-dashboard", "Make a dashboard and panels"),
          t("query-editor", "The query editor with PromQL", { lessons: ["promql"] }),
          t("visualizations", "Choose the right chart", { words: "graph gauge stat table heatmap" }),
          t("organize-panels", "Arrange the panels", { words: "rows golden signals layout" }),
        ],
      },
      {
        name: "Going further",
        topics: [
          t("variables", "One dashboard for many services: variables", { words: "template label_values $service" }),
          t("alerts", "Alerts in Grafana", { lessons: ["grafana"], words: "contact point notification policy" }),
          t("community-dashboards", "Use dashboards others made", { words: "import id json" }),
        ],
      },
    ],
  },
  {
    id: "aws",
    name: "AWS",
    tagline: "The parts of Amazon's cloud you meet first",
    intro: "For people whose code runs on AWS. At the end you can say what each service is for, who may touch it, and how a request gets from the internet to your app.",
    icon: "cloud",
    color: "#f59e0b",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("regions-zones", "Regions and Availability Zones", { words: "AZ data centre latency" }),
          t("iam", "IAM: users, groups, roles and policies", { words: "permissions least privilege access key" }),
          t("free-tier", "The Free Tier", { words: "cost budget billing credits" }),
        ],
      },
      {
        name: "Running code",
        topics: [
          t("ec2", "EC2: a computer you rent", { words: "instance security group SSH AMI" }),
          t("lambda", "Lambda: code without a server", { words: "serverless cold start function" }),
        ],
      },
      {
        name: "Databases and storage",
        topics: [
          t("rds", "RDS: a database that's looked after", { lessons: ["dbReplication"], words: "Multi-AZ backup Aurora" }),
          t("s3", "S3: files in buckets", { lessons: ["s3", "fileStorage"], words: "object storage" }),
          t("dynamodb", "DynamoDB: a NoSQL database", { lessons: ["sqlVsNoSql", "sharding"], words: "partition key sort key" }),
        ],
      },
      {
        name: "Networking",
        topics: [
          t("vpc", "VPC: your own private network", { words: "subnet public private route table NAT internet gateway" }),
          t("elb", "Elastic Load Balancing", { lessons: ["loadBalancer"], words: "ALB NLB target group health check" }),
        ],
      },
      {
        name: "Deployment and containers",
        topics: [
          t("elastic-beanstalk", "Elastic Beanstalk: hand over a jar", { words: "PaaS Spring Boot" }),
          t("ecs", "ECS: run containers the AWS way", { lessons: ["ecr"], words: "task service cluster Fargate" }),
          t("eks", "EKS: Kubernetes, looked after by AWS", { lessons: ["k8sBasics", "liveService"], words: "control plane node group" }),
        ],
      },
      {
        name: "Tools for developers",
        topics: [
          t("aws-cli", "The AWS command line", { words: "aws configure profile sso" }),
          t("sdk-java", "The AWS SDK for Java", { words: "S3Client credentials provider v2" }),
        ],
      },
    ],
  },
  {
    id: "mysql",
    name: "MySQL",
    tagline: "Tables, indexes and transactions, and why a query is slow",
    intro: "For people who write queries and want to know what the database does with them. At the end you can design tables, read an EXPLAIN plan, and use MySQL well from Spring Boot.",
    icon: "database",
    color: "#38bdf8",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("what-is-mysql", "What MySQL is", { lessons: ["sqlVsNoSql"], words: "relational database server SQL" }),
          t("normalization", "Tables and normalization (1NF, 2NF, 3NF)", { words: "relational model foreign key" }),
          t("data-types", "MySQL data types", { words: "varchar decimal datetime json int" }),
          t("acid", "ACID", { lessons: ["transactions"], words: "atomicity consistency isolation durability" }),
          t("storage-engines", "Storage engines: InnoDB and MyISAM", { words: "clustered index" }),
          t("indexes", "Primary, secondary and composite indexes", { lessons: ["dbIndexes"], words: "B-tree leftmost prefix covering" }),
          t("isolation-levels", "Isolation levels", { lessons: ["transactions"], words: "read uncommitted committed repeatable serializable phantom dirty" }),
          t("explain", "Reading an EXPLAIN plan", { lessons: ["dbIndexes"], words: "full table scan type rows filtered" }),
        ],
      },
      {
        name: "Setup and first commands",
        topics: [
          t("install", "Install MySQL", { words: "docker local" }),
          t("ddl", "Define tables: CREATE, ALTER, DROP, TRUNCATE", { words: "DDL schema" }),
          t("dml", "Change data: INSERT, UPDATE, DELETE", { words: "DML upsert" }),
        ],
      },
      {
        name: "What it's used for",
        topics: [
          t("relational-data", "Data that belongs together: joins", { words: "inner left join foreign key" }),
          t("analytics-queries", "Questions about many rows", { words: "group by having window functions OLAP" }),
          t("transactions", "Several changes as one", { lessons: ["transactions", "saga"], words: "begin commit rollback" }),
        ],
      },
      {
        name: "MySQL with Spring Boot",
        topics: [
          t("jpa-hibernate", "Spring Data JPA and Hibernate", { words: "entity lazy N+1 persistence context" }),
          t("hikaricp", "Connection pooling with HikariCP", { lessons: ["threadPool"], words: "maximumPoolSize timeout" }),
          t("native-queries", "Your own SQL with @Query", { words: "native query projection" }),
        ],
      },
      {
        name: "Going further",
        topics: [
          t("slow-query-log", "Find slow queries", { lessons: ["dbIndexes"], words: "long_query_time pt-query-digest" }),
          t("replication", "Replication and read replicas", { lessons: ["dbReplication"], words: "source replica master slave binlog lag" }),
          t("disaster-recovery", "Backups and disaster recovery", { words: "mysqldump point in time RPO RTO restore" }),
          t("locking", "Locks: one row or the whole table", { lessons: ["deadlock"], words: "row-level table-level gap lock for update" }),
        ],
      },
    ],
  },
  {
    id: "redis",
    name: "Redis",
    tagline: "A very fast store that keeps its data in memory",
    intro: "For people who use Redis as a cache, or are about to. At the end you can pick the right data type, avoid the classic traps, and keep Redis running when a server dies.",
    icon: "memory",
    color: "#f87171",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("what-is-redis", "What Redis is", { lessons: ["cacheAside"], words: "in-memory data store Valkey" }),
          t("key-value", "Keys and values", { words: "naming expire" }),
          t("data-types", "The data types", { words: "string hash list set sorted set" }),
          t("single-thread", "One command at a time", { lessons: ["asyncTasks"], words: "single-threaded atomic slow command" }),
        ],
      },
      {
        name: "Setup and first commands",
        topics: [
          t("install", "Install Redis", { words: "docker local" }),
          t("redis-cli", "Use redis-cli", { words: "monitor info scan" }),
          t("basic-commands", "SET, GET, DEL, KEYS and EXPIRE", { words: "TTL SCAN NX" }),
          t("type-commands", "Commands for each type", { words: "HSET LPUSH SADD ZADD" }),
        ],
      },
      {
        name: "What it's used for",
        topics: [
          t("caching", "Caching", { lessons: ["cacheAside", "cdn"], words: "cache-aside write-through eviction stampede" }),
          t("sessions", "Login sessions", { lessons: ["authTokens"], words: "session store sticky" }),
          t("pub-sub", "Pub/Sub messages", { lessons: ["pubSub", "chatSystem"], words: "publish subscribe streams" }),
          t("rate-limiting", "Rate limiting", { lessons: ["rateLimiter"], words: "INCR window token bucket" }),
        ],
      },
      {
        name: "Redis with Spring Boot",
        topics: [
          t("spring-dependency", "Add Spring Data Redis", { words: "starter Lettuce" }),
          t("spring-config", "Configure the connection", { words: "host port timeout" }),
          t("redis-template", "Use RedisTemplate", { words: "StringRedisTemplate serializer opsForValue" }),
          t("cacheable", "Caching with @Cacheable", { lessons: ["cacheAside", "proxy"], words: "@CacheEvict @EnableCaching" }),
        ],
      },
      {
        name: "Going further",
        topics: [
          t("persistence", "Keep the data after a restart: RDB and AOF", { words: "snapshot append only file fsync" }),
          t("sentinel", "Sentinel: a new leader when one dies", { words: "high availability failover quorum" }),
          t("cluster", "Redis Cluster: data on several servers", { lessons: ["sharding"], words: "hash slot hash tag" }),
        ],
      },
    ],
  },
  {
    id: "docker",
    name: "Docker",
    tagline: "Pack an app with everything it needs, and run it anywhere",
    intro: "For people who hear \"it works on my machine\" too often. At the end you can build an image for a Spring Boot app, keep its data, and start it together with its database.",
    icon: "container",
    color: "#60a5fa",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("containerization", "What a container is", { lessons: ["containerVsVm"], words: "containerization isolation" }),
          t("images-containers", "Images and containers", { lessons: ["dockerLayers"] }),
          t("docker-engine", "The Docker Engine", { words: "daemon client containerd runc" }),
          t("docker-hub", "Docker Hub and other registries", { lessons: ["ecr"], words: "push pull official image" }),
        ],
      },
      {
        name: "Setup and first commands",
        topics: [
          t("install", "Install Docker Desktop"),
          t("basic-commands", "run, ps, stop, images, pull and rm", { words: "docker logs exec" }),
          t("run-nginx", "Run an image someone else built", { words: "nginx" }),
        ],
      },
      {
        name: "Building images",
        topics: [
          t("dockerfile", "What a Dockerfile is", { lessons: ["dockerLayers"] }),
          t("instructions", "FROM, COPY, RUN, EXPOSE and CMD", { words: "ENTRYPOINT WORKDIR" }),
          t("spring-boot-image", "An image for a Spring Boot app", { words: "multi-stage layered jar" }),
          t("tags", "Tagging images", { lessons: ["ecr"], words: "docker build -t latest version" }),
        ],
      },
      {
        name: "Networking and volumes",
        topics: [
          t("ports", "Reaching a container: ports", { words: "--publish -p network bridge" }),
          t("volumes", "Keeping data: volumes", { lessons: ["k8sVolumes"], words: "--volume bind mount" }),
        ],
      },
      {
        name: "Docker Compose",
        topics: [
          t("what-is-compose", "What Docker Compose is"),
          t("compose-file", "Writing the compose file", { words: "docker-compose.yml services" }),
          t("multi-container", "An app and its database together", { words: "depends_on healthcheck Spring Boot" }),
        ],
      },
    ],
  },
  {
    id: "kubernetes",
    name: "Kubernetes",
    tagline: "Say what should run, and let the cluster keep it that way",
    intro: "For people whose app runs in Kubernetes. At the end you can read a manifest, find out why a pod doesn't start, and put a Spring Boot app online.",
    icon: "helm",
    color: "#818cf8",
    sections: [
      {
        name: "Core ideas",
        topics: [
          t("orchestration", "What container orchestration is", { lessons: ["selfHealing"] }),
          t("architecture", "Control plane and worker nodes", { lessons: ["k8sBasics"], words: "master API server etcd scheduler kubelet" }),
          t("declarative", "Say what you want, not how", { lessons: ["k8sBasics", "argoCd"], words: "declarative YAML desired state reconcile" }),
        ],
      },
      {
        name: "Setup and first commands",
        topics: [
          t("local-cluster", "A cluster on your own computer", { words: "minikube Docker Desktop kind" }),
          t("kubectl-intro", "What kubectl is", { words: "kubeconfig context" }),
          t("kubectl-commands", "get, describe, apply, delete and logs", { words: "exec debug" }),
        ],
      },
      {
        name: "The main objects",
        topics: [
          t("pod", "Pod", { lessons: ["k8sBasics", "selfHealing"] }),
          t("deployment", "Deployment", { lessons: ["rollingUpdate", "hpa"], words: "ReplicaSet" }),
          t("service", "Service", { lessons: ["k8sBasics", "ingress"], words: "ClusterIP selector DNS" }),
          t("configmap-secret", "ConfigMap and Secret", { lessons: ["vault"], words: "env base64" }),
          t("namespace", "Namespace", { words: "quota isolate" }),
        ],
      },
      {
        name: "Writing manifests",
        topics: [
          t("yaml-structure", "The parts of a manifest", { lessons: ["helm"], words: "apiVersion kind metadata spec" }),
          t("deployment-manifest", "A Deployment manifest", { words: "selector labels template probes" }),
          t("service-manifest", "A Service manifest: ClusterIP and NodePort", { words: "LoadBalancer port targetPort" }),
        ],
      },
      {
        name: "A Spring Boot app, from code to cluster",
        topics: [
          t("dockerize", "Put the app in an image", { lessons: ["dockerLayers"] }),
          t("push-image", "Push the image to a registry", { lessons: ["ecr"] }),
          t("write-yaml", "Write deployment.yaml and service.yaml"),
          t("apply", "Apply them", { words: "kubectl apply rollout status" }),
          t("access", "Open the running app", { lessons: ["ingress", "liveService"], words: "port-forward minikube service" }),
        ],
      },
    ],
  },
];

export const courseInfo = (id: string) => COURSES.find((c) => c.id === id);
export const topicsOf = (course: CourseInfo): TopicInfo[] => course.sections.flatMap((s) => s.topics);
