import type { TopicContent } from "../courses/types";

/** The ideas behind the files: not only what a setting does, but why it is set this way, and what happens when it is wrong. */
export interface Theory {
  name: string;
  what: string;
  compare?: TopicContent["compare"];
  /** Why this, and not the other way. */
  why?: string;
  /** What you see when it is wrong. */
  wrong?: string;
}

export const THEORY: Record<string, Theory[]> = {
  build: [
    {
      name: "Layers: why the order in a Dockerfile matters",
      what: "Every line that adds files makes a layer. Docker keeps old layers, and uses them again until something in that line changes. Everything after a changed line is built again.",
      why: "Libraries change once a month, your code changes ten times a day. So libraries come first and code comes last.",
      wrong: "With the code first, every small change downloads all libraries again. A build of 30 seconds takes 5 minutes.",
    },
    {
      name: "Two stages: one image to build, one to run",
      what: "The first image has Maven, the compiler and your source code. The second one only gets the finished program.",
      why: "The server never compiles anything. What isn't in the image can't be attacked, and a small image starts faster on a new machine.",
      wrong: "With one stage you ship your source code and hundreds of tools that nobody updates. The scanner will find holes in them.",
    },
    {
      name: "A number that never changes its meaning",
      what: "A good image name says which build it is, like `1.4.2`. It is used once and never again.",
      why: "Then “which code is running?” has one answer, and going back means asking for the number from before.",
      wrong: "`latest` means something else every day. Two machines can run different code under the same name.",
    },
    {
      name: "Pull always, or only when it's missing?",
      what: "`imagePullPolicy` says when a machine asks the registry. `IfNotPresent`: only if it doesn't have the image yet. `Always`: every time a container starts.",
      why: "If your numbers never change their meaning, `IfNotPresent` is enough, and faster. `Always` is safer when somebody may use a number again. It doesn't download layers that are already there.",
      wrong: "With `Always`, no new copy can start while the registry is down. With `IfNotPresent` and a number that was used twice, some machines keep the old code.",
    },
    {
      name: "CI and CD: two halves of one line",
      what: "CI builds and tests every change. CD brings a tested version to the servers.",
      why: "They need different rights. CI may write to the registry, but it doesn't need any key to your live cluster.",
      wrong: "A pipeline that holds the key to everything is the best target for an attacker.",
    },
  ],

  deliver: [
    {
      name: "You say what you want, not what to do",
      what: "You write down the end result: six copies of `1.4.2`. Kubernetes compares it with what is running, again and again, and fixes the difference. This is called reconciliation.",
      why: "A list of commands is run once and then forgotten. A wish is still true at three in the morning, when a machine dies.",
      wrong: "People change things by hand, and nobody knows any more how the cluster should look.",
    },
    {
      name: "How Helm finds out what to change",
      what: "Helm fills the templates and gets plain YAML. Classic Helm then compares three versions: what it sent last time, what is running now, and what you want now. Helm 4 leaves this to Kubernetes for new installs: server-side apply.",
      why: "With only two versions, Helm couldn't know if somebody added a field on purpose, or if you removed it.",
      wrong: "With Argo CD, Helm only fills the templates, and Argo CD does the rest. So `helm list` is empty, and `helm rollback` doesn't work: go back in Git.",
    },
    {
      name: "Pull, not push: why Argo CD lives in the cluster",
      what: "The pipeline only changes a file in Git. Argo CD, inside the cluster, sees it and does the work.",
      why: "Nobody outside needs a key to the cluster. Every change has a name, a date and a review, because it is in Git.",
      wrong: "If the pipeline pushes by itself, a change by hand stays hidden until the next release writes over it.",
    },
    {
      name: "One template, many places",
      what: "Test, practice and live use the same templates. Each has its own small file with values: how many copies, how much memory, which address.",
      why: "What you tested is then really what goes live. Only the numbers are different.",
      wrong: "With one full copy of the YAML for each place, somebody fixes a bug in one of them and forgets the others.",
    },
    {
      name: "Labels: how Kubernetes finds things",
      what: "A label is a small tag, like `app: shop`. A Deployment or a Service finds its copies only by these tags: that is the selector.",
      why: "Copies come and go all day. A tag is still right when all names and addresses have changed.",
      wrong: "The selector of a Deployment can't be changed later: you get “field is immutable”, and you must create it again. If two apps have the same label, one Service sends requests to both.",
    },
    {
      name: "A new setting doesn't restart anything",
      what: "If only a ConfigMap changes, Kubernetes starts no new copies. So we put a fingerprint of the settings on the pod. New settings, new fingerprint, new copies.",
      why: "A change of settings then goes out like a change of code: slowly, one copy after the other, and with a way back.",
      wrong: "Without it, the new setting seems to do nothing. Next week a copy restarts for another reason, reads it, and now your copies behave differently.",
    },
    {
      name: "The settings of a job that runs once",
      what: "`backoffLimit` says how often to try again. `activeDeadlineSeconds` is the longest time it may take. `restartPolicy: Never` starts a new pod for a new try. `ttlSecondsAfterFinished` cleans up later.",
      why: "With a new pod for every try, the logs of the failed one are still there to read.",
      wrong: "Without a deadline, a job that waits for a locked table blocks your release for hours.",
    },
    {
      name: "Tags for people: whose app is this?",
      what: "Besides the tags for Kubernetes, good teams add some for people: the team, how important the app is, and where its code is.",
      why: "At night, somebody must find the right person in one minute. A small catalogue of all services can be made from these tags.",
      wrong: "An alert comes, and five teams say “not ours”.",
    },
  ],

  start: [
    {
      name: "Who does what in a cluster",
      what: "The control plane decides, the machines do the work. The first four rows are the control plane, the last four are on every machine.",
      compare: {
        heads: ["What it does", "While it is down"],
        rows: [
          ["API server", "The only door. Everybody talks to it, and only to it", "No changes. Running apps go on"],
          ["etcd", "The memory: all that you asked for", "The API server can't work"],
          ["Scheduler", "Picks a machine for each new copy", "New copies wait as “Pending”"],
          ["Controllers", "Compare what you want with what is there", "Dead copies aren't replaced"],
          ["kubelet", "Starts containers, and asks the health questions", "This machine counts as lost"],
          ["containerd", "Downloads images and runs the containers", "Nothing new starts here"],
          ["kube-proxy", "Writes the rules that lead a Service to its copies", "The rules get old"],
          ["Network plugin", "Gives every pod its own address", "New pods don't start"],
        ],
      },
      why: "The brain and the work are apart, so your shop goes on selling even when the brain is away for a while.",
    },
    {
      name: "Three health questions",
      what: "They look alike, but a “no” means something different each time.",
      compare: {
        heads: ["The question", "After a no", "A common mistake"],
        rows: [
          ["Startup", "Have you started?", "Wait. After too many, restart", "Not enough time for a slow start"],
          ["Readiness", "Can you take work now?", "Send no requests", "It always says yes"],
          ["Liveness", "Are you stuck?", "Restart", "It also checks the database"],
        ],
      },
      why: "A startup check is better than a fixed `initialDelaySeconds`: a fast start doesn't have to wait, and a slow one isn't stopped too early.",
      wrong: "If liveness also checks the database, a slow database restarts all copies at the same time. A small problem becomes a big one.",
    },
    {
      name: "A setting: as a variable or as a file?",
      what: "Kubernetes can give a setting or a password as an environment variable, or as a small file.",
      why: "A variable is simple, and good for one value. A file is good for a whole settings file or a certificate, and Kubernetes changes it after about a minute when the source changes.",
      wrong: "A variable never changes while the app runs. A file changes, but most apps read it only once. And a file that is mounted with `subPath` doesn't change at all.",
    },
    {
      name: "The pod asks: where am I?",
      what: "With `fieldRef`, a pod learns something about itself: its name, or the address of its machine (`status.hostIP`). This is called the Downward API.",
      why: "One collector for logs and traces runs on every machine. The app sends its data to the machine it is on, which is the shortest way: `http://$(HOST_IP):4317`.",
      wrong: "The variable must be defined before the one that uses it. If not, the app tries to call the text “$(HOST_IP)”.",
    },
    {
      name: "Make it hard for a thief",
      what: "Assume that one day somebody gets into your container. These settings decide how much they can do there.",
      compare: {
        heads: ["What it does"],
        rows: [
          ["`runAsNonRoot`", "The app isn't the boss (root) of its container"],
          ["`readOnlyRootFilesystem`", "Nobody can change the program or save a new one"],
          ["`allowPrivilegeEscalation: false`", "No program may get more rights than the app has"],
          ["`capabilities: drop: [ALL]`", "Takes away the special rights of Linux, one by one"],
          ["`seccompProfile: RuntimeDefault`", "Blocks calls to Linux that a normal app never needs"],
          ["`fsGroup`", "Gives your app's group the right to read the mounted files"],
        ],
      },
      why: "Each one is only a small lock. Together, a hole in your app stays a hole in one container.",
      wrong: "After you switch them on, some apps fail with “permission denied” or “read-only file system”. Give them a folder to write to, not more rights.",
    },
    {
      name: "A place to write: emptyDir",
      what: "An empty folder that lives as long as the pod. It is on the disk of the machine. With `medium: Memory` it is in memory instead, and counts for the memory limit.",
      why: "When the rest of the disk is read-only, apps still need `/tmp`: for uploads, for example.",
      wrong: "Everything in it is gone when the pod goes. Never keep anything there that you need tomorrow.",
    },
    {
      name: "Two doors in one app",
      what: "One port is for customers. A second port is only for health checks and numbers.",
      why: "The gateway only knows the first one. So nobody outside can read your numbers, or the inside of your app.",
      wrong: "With one port for everything, a page like `/env` can show your settings to the whole world.",
    },
    {
      name: "A role instead of a key",
      what: "The cluster gives the pod a signed note: “this is the shop app”. The cloud checks it, and gives back a key that works for an hour. On EKS this is called IRSA. Pod Identity is the newer way.",
      why: "A key that is written down gets copied, and works for years. This one ends by itself, and only this app can get it.",
      wrong: "If the app gets “access denied”, look at two lists: who may use the role, and what the role may do.",
    },
  ],

  request: [
    {
      name: "Load balancers: layer 4 and layer 7",
      what: "Both share the work. The difference is how much they understand of it.",
      compare: {
        heads: ["Layer 4 (NLB)", "Layer 7 (ALB)"],
        rows: [
          ["It sees", "Addresses and ports", "The whole request: path, headers, cookies"],
          ["It can", "Pass on any kind of traffic", "Choose by path, open HTTPS, send to a login"],
          ["Speed", "Almost no extra time", "A little more, because it reads"],
          ["Good for", "Databases, games, bank lines", "Websites and APIs"],
        ],
      },
      wrong: "An NLB can't send `/orders` and `/menu` to different places. It never sees the path.",
    },
    {
      name: "To the machine, or straight to the copy?",
      what: "A load balancer can send a request to any machine, which then passes it on. Or it knows the address of each copy, and goes there directly. AWS calls this “instance” and “IP” mode.",
      why: "Straight to the copy saves one step. It needs a network where each pod has a real address, as on EKS.",
      wrong: "With the step in between, your app may see the address of the machine and not of the customer.",
    },
    {
      name: "Service discovery: how a request finds a copy",
      what: "A Service is only a name and an address that never change. Behind it, Kubernetes keeps a list of all ready copies: the EndpointSlice. On every machine, kube-proxy turns this list into rules in Linux, and they pick a copy.",
      why: "Copies change their address all the time. The caller only has to know the name.",
      wrong: "If the list is empty, the caller gets “connection refused” or 503, even though all pods look fine. The labels don't match, or no copy is ready.",
    },
    {
      name: "Four kinds of Service",
      what: "They only differ in who can reach them.",
      compare: {
        heads: ["Who reaches it", "Use it for"],
        rows: [
          ["ClusterIP", "Only the cluster", "Almost everything"],
          ["NodePort", "Everybody who reaches a machine", "Trying things out"],
          ["LoadBalancer", "The outside, through a cloud load balancer", "One public door"],
          ["ExternalName", "It is only another name for an address", "Moving something without changing the callers"],
        ],
      },
      wrong: "A LoadBalancer for each app means a bill for each app, and just as many open doors.",
    },
    {
      name: "API gateway and Ingress: why both?",
      what: "Both read the path and send the request on. But they have different jobs.",
      compare: {
        heads: ["API gateway", "Ingress"],
        rows: [
          ["It asks", "Who are you, and how often?", "Which app is this for?"],
          ["It covers", "All clusters and all teams", "One cluster"],
          ["It does", "Login, limits, CORS, partners", "Host and path"],
          ["It belongs to", "The platform team", "The team of the app"],
        ],
      },
      why: "Rules for security are in one place, and each team can still change its own paths.",
      wrong: "If an app can also be reached around the gateway, all these checks are worth nothing. Close that way with a network policy.",
    },
    {
      name: "One path outside, another one inside",
      what: "Outside it is `/shop/orders`. Your app only knows `/orders`. The gateway or Ingress cuts off the first part on the way.",
      why: "The address that customers use stays the same, even if you move or split the app behind it.",
      wrong: "A cut too much or too little gives 404. Look in the logs of the app: which path did it really get?",
    },
    {
      name: "Why the limit is at the gateway, not in the app",
      what: "An app can only work on some requests at a time, often about 200. If a flood takes all these places, nobody else gets in.",
      why: "The gateway says no in less than a millisecond. The flood never touches your app or your database.",
      wrong: "With the limit inside the app, the app is already busy with saying no.",
    },
    {
      name: "Three ways to count",
      what: "“100 in a minute” sounds clear, but there is more than one way to count it.",
      compare: {
        heads: ["How it counts", "Good", "Not so good"],
        rows: [
          ["Fixed window", "From 0 again at every full minute", "Very simple", "100 at 12:00:59 and 100 at 12:01:00"],
          ["Sliding window", "Always the last 60 seconds", "No trick at the border", "A bit more to remember"],
          ["Token bucket", "Coins drop in slowly, each request takes one", "Short bursts are fine", "Two numbers to choose"],
        ],
      },
    },
    {
      name: "Whom to count, and where",
      what: "Count per address when nobody is logged in yet. Count per customer after the login. Redis keeps one count for all gateways.",
      why: "Asking Redis for every request costs a millisecond or two. So a gateway can count by itself, and share its number every few seconds. In Kong this is `sync_rate`.",
      wrong: "A whole office can share one address: a limit per address then hits all of them. And with 20 gateways that each count alone, a limit of 1,000 is really 20,000.",
    },
    {
      name: "What a good “no” looks like",
      what: "The answer is 429. It also says how much is allowed, how much is left, and when to come back: `Retry-After: 42`.",
      why: "A good program reads this, and waits for 42 seconds.",
      wrong: "Without it, every program tries again at once, and your flood gets bigger.",
    },
    {
      name: "Who tells the app who you are?",
      what: "The gateway checks the login, and writes the customer's number in a header. If somebody already sent this header from outside, the gateway throws it away.",
      why: "The login is checked in one place, and your apps stay simple.",
      wrong: "If the gateway lets the header through, anybody can write another customer's number in it.",
    },
    {
      name: "CORS: a rule for browsers",
      what: "A page from one website may not read the answers of another one, unless that one allows it. For some calls, the browser first asks with an `OPTIONS` request.",
      why: "It protects people who are logged in: a bad page can't read their data from your shop.",
      wrong: "It works in the terminal, but not in the browser? That is CORS. And it is no lock for your API, because programs don't care about it.",
    },
  ],

  connect: [
    {
      name: "The full name of a Service",
      what: "It is `payments.payments.svc.cluster.local`: the Service, its namespace, and an ending that is always the same. The DNS of the cluster, CoreDNS, answers.",
      why: "In the same namespace, `payments` is enough. From another one, add the namespace: `payments.payments`.",
      wrong: "Only `payments` from another namespace gives “unknown host”. That is the most common mistake here.",
    },
    {
      name: "Call or event?",
      what: "Two ways to talk to another service.",
      compare: {
        heads: ["Call", "Event"],
        rows: [
          ["It says", "“Do this, and tell me”", "“This happened”"],
          ["You wait", "Yes", "No"],
          ["If the other one is down", "You have a problem now", "It reads it later"],
          ["Good for", "Is this paid?", "Emails, reports, search"],
        ],
      },
      wrong: "Five calls in a row, each fine 99.9% of the time, are together only fine 99.5% of the time. And you wait for all five.",
    },
    {
      name: "A time limit, and one more try",
      what: "The time limit says when to stop waiting. A second try helps with a short problem. Wait a little before it, and not the same time for everybody.",
      why: "The other side may just be starting again. If all callers come back in the same second, it falls over again.",
      wrong: "Three services in a row that each try three times: that is up to 27 calls for one tap. Try again in one place only.",
    },
    {
      name: "The three states of a circuit breaker",
      what: "**Closed**: calls go through, and the failures are counted. **Open**: too many failed, so it says no at once. **Half open**: after a while, a few test calls find out whether all is well again.",
      why: "It protects both sides. You don't wait for something that doesn't work, and the other one gets time to recover.",
      wrong: "A limit that is too strict opens for two failed calls at night. That is why it needs a smallest number of calls.",
    },
    {
      name: "Four rules for webhooks",
      what: "Check the signature. Say “200” quickly, and do the work after that. Expect the same call twice. And ask the partner again if a call never comes.",
      why: "Partners try again when you are slow, so you *will* get the same news twice.",
      wrong: "Without the signature check, anybody who finds the address can tell you that an order is paid.",
    },
    {
      name: "Topics, partitions and groups",
      what: "A topic is a list of events. It is cut into partitions, so that several copies can read at the same time. The copies of one service form a group: each event goes to one of them.",
      why: "Events with the same key, like the order number, go to the same partition. So they stay in order.",
      wrong: "More copies than partitions? Then some of them have nothing to do. If you add partitions later, the same key may land in another one, and the order is lost for a moment.",
    },
    {
      name: "Who creates the topic?",
      what: "Either a file next to your app, which an operator like Strimzi turns into a topic. Or one central place for all topics.",
      why: "A file next to the app is easy to review, and grows with the app. A central place is better when many services share one topic.",
      wrong: "Some Kafka clusters create a topic by themselves when somebody writes to it. One typo, and your events go to a topic that nobody reads.",
    },
  ],

  release: [
    {
      name: "Three ways to bring a new version",
      what: "They differ in who sees it first, and in how you go back.",
      compare: {
        heads: ["How", "Going back", "Costs"],
        rows: [
          ["Rolling update", "Copy by copy", "Copy by copy again: minutes", "Almost nothing"],
          ["Blue-green", "Two full sets, one switch", "Switch back: seconds", "Everything twice, for a while"],
          ["Canary", "A few customers first, then more", "Send all to the old one: seconds", "Good numbers, and a way to split"],
        ],
      },
      why: "A rolling update only sees whether a copy starts. A canary sees whether customers are happy.",
    },
    {
      name: "How many at a time: maxSurge and maxUnavailable",
      what: "In a rolling update, `maxSurge: 1` allows one extra copy. `maxUnavailable: 0` says: no old copy goes before the new one is ready.",
      why: "Together they mean that you never have less than you asked for. You pay with room for one more copy.",
      wrong: "If no machine has room for the extra copy, the update stands still and waits.",
    },
    {
      name: "Deployment or Rollout, never both",
      what: "A Rollout is a Deployment that also knows canary and blue-green. One of the two may look after your copies.",
      why: "Both count copies. With two of them, you have two helpers with two different wishes.",
      wrong: "After moving to a Rollout, people forget the old Deployment. You pay for two sets, and half of your customers may still see the old version.",
    },
    {
      name: "What a good check asks",
      what: "It looks at how many requests failed, in per cent. 5xx means that *you* made a mistake, so the limit is low, like 1%. 4xx means that the *caller* made one, so it can be much higher.",
      why: "`failureLimit: 0` stops at the first bad answer. `1` forgives one, which helps when there are few requests and one error is already a lot.",
      wrong: "Is “no numbers” good or bad? Decide it. Many rules say “good”, and then a broken graph lets every bug through. Also check that you only ask about the *new* copies: with all of them, the old ones hide the problem.",
    },
    {
      name: "Splitting requests or splitting copies",
      what: "Without a router, 25% means that one of four copies is new. With one, like the Gateway API, exactly 25% of the requests go there, however many copies there are.",
      why: "With a router, even 1% is possible, and going back only changes one number.",
      wrong: "With two copies and no router, the smallest canary is half of your customers.",
    },
    {
      name: "Stop, go on, and tell the team",
      what: "`abort` sends everybody to the old version. `promote` goes on to the next step, and with `--full` all the way. A message to the team chat can tell about both.",
      why: "Nobody has to sit and watch, and everybody knows when something was stopped.",
      wrong: "Without a message, a stopped release looks like a finished one. The next day people look for a feature that never went live.",
    },
    {
      name: "How a copy stops politely",
      what: "Kubernetes takes the copy off the list and sends it a signal: SIGTERM. The app finishes its open requests. After 30 seconds, it is stopped the hard way.",
      why: "Both happen at the same time. So wait a few seconds before you close the door, for example with a `preStop` pause: some requests are still on their way.",
      wrong: "Without it, every release gives a few customers a 502. It is easy to miss, because it only lasts some seconds.",
    },
  ],

  grow: [
    {
      name: "The sum behind the HPA",
      what: "Copies needed = copies now × use now ÷ use you want, and then rounded up. Six copies at 90%, and you want 60%: 6 × 90 ÷ 60 = 9.",
      why: "The per cent is of what you *asked for* in `requests`, not of the whole machine.",
      wrong: "If your `requests` are far too high, the use looks low, and no new copies ever come.",
    },
    {
      name: "Up fast, down slowly",
      what: "`stabilizationWindowSeconds` says how long to look back before it changes something. For up it is short, for down it is long, like ten minutes.",
      why: "One copy too many costs a little money. One copy too few costs customers.",
      wrong: "With short times for both, copies come and go all day. This is called flapping.",
    },
    {
      name: "Why count CPU, and not memory?",
      what: "CPU goes up and down with the work. The memory of many programs only goes up.",
      why: "A Java app takes memory and rarely gives it back, even when the rush is over.",
      wrong: "If you grow by memory, the extra copies never go away again. For apps that read from Kafka, count the waiting events instead. KEDA can do that.",
    },
    {
      name: "A promise and a fence",
      what: "`requests` is what you are promised. `limits` is the most you may take. From both, Kubernetes knows who has to go first when a machine is full.",
      compare: {
        heads: ["You set", "Who goes first"],
        rows: [
          ["BestEffort", "Nothing", "First"],
          ["Burstable", "A promise, and maybe a higher limit", "Second, if it uses more than promised"],
          ["Guaranteed", "Promise and limit are the same, for CPU and memory", "Last"],
        ],
      },
      wrong: "Too much CPU only makes you slow. Too much memory stops you: `OOMKilled`.",
    },
    {
      name: "Java and its memory limit",
      what: "Java keeps its objects in the heap. But it also needs memory for threads, classes and buffers. All of it together must fit into the limit.",
      why: "Without a setting, Java usually takes a quarter of the limit for the heap, which wastes most of it. `-XX:MaxRAMPercentage=70` is a good start.",
      wrong: "With 100%, nothing is left for the rest. The container is `OOMKilled`, and Java never writes an error, because it was not asked.",
    },
    {
      name: "VPA only at night",
      what: "In some modes, VPA stops a copy to give it a new size. So teams let it only give advice by day, and switch it on at a quiet time.",
      why: "You get better sizes, but no restarts while customers are there.",
      wrong: "If VPA and HPA both work with CPU, they undo each other's work all the time.",
    },
    {
      name: "Planned and unplanned",
      what: "A disruption budget only counts for planned work, for example a new version of a machine. It says how many copies may be away.",
      why: "The person who repairs machines doesn't know your app. This one line tells them how careful to be.",
      wrong: "`maxUnavailable: 0`, or one single copy with `minAvailable: 1`: then the machine can never be emptied, and the repair hangs.",
    },
    {
      name: "Trust nobody, not even inside",
      what: "Without a policy, every pod may talk to every other pod. With the first policy for your app, only those on the list get in. This is called zero trust.",
      why: "If somebody breaks into a small, forgotten app, they can't go on from there to your payments.",
      wrong: "Your network plugin must support policies. If it doesn't, the file is accepted and does nothing. And don't forget the monitoring on your list, or all your graphs are empty.",
    },
  ],

  watch: [
    {
      name: "Prometheus asks, your app doesn't send",
      what: "Your app shows its numbers on a page, like `/metrics`. Prometheus comes by every 15 seconds and reads them. It finds your copies by a ServiceMonitor, or by annotations like `prometheus.io/scrape`.",
      why: "If a copy doesn't answer, Prometheus knows it at once. And your app doesn't have to know who is watching.",
      wrong: "A job that only runs for ten seconds may be gone before anybody asks.",
    },
    {
      name: "One helper on every machine",
      what: "A DaemonSet runs exactly one pod on each machine. Collectors for logs and traces run like this.",
      why: "The app hands over its data on the same machine and goes on with its work. The collector looks after the rest: waiting, trying again, sending.",
      wrong: "If each app sends its data over the network by itself, a slow log server makes your shop slow.",
    },
    {
      name: "Counters only go up",
      what: "“Requests so far: 48,120” says little. `rate()` turns it into requests per second. `increase()` says how many came in the last minutes.",
      why: "When a copy restarts, its counter starts at 0 again. Both functions know that.",
      wrong: "The time you look at must be longer than the time between two readings, best four times. If not, there are holes in the graph.",
    },
    {
      name: "Why averages lie",
      what: "98 answers in 0.1 seconds and two in 5 seconds: the average is 0.2, which looks fine. The p99 is 5, and that is what the slow customers see.",
      why: "People who buy a lot make many requests, so they are the first to meet a slow one.",
      wrong: "You can't take the average of the p95 of six copies. Add up the buckets first, and then ask for the p95.",
    },
    {
      name: "Alerts are files too",
      what: "Rules for alerts are kept in Git, next to the app or in one place for all, and go live like every other change.",
      why: "You can see who changed a limit and why, and a new app starts with good alerts from its first day.",
      wrong: "An alert that somebody clicked together is lost with the next clean-up. One that rings every night is worse: soon nobody looks any more.",
    },
    {
      name: "Words that you will see at night",
      what: "Kubernetes tells you quite exactly what is wrong. You only have to know the words.",
      compare: {
        heads: ["What it means", "Look here first"],
        rows: [
          ["`Pending`", "No machine has room, or nobody picked one yet", "The events in `describe`"],
          ["`ImagePullBackOff`", "The image can't be downloaded", "The number, and the rights"],
          ["`CrashLoopBackOff`", "It starts and ends, again and again", "`logs --previous`"],
          ["`OOMKilled`, 137", "More memory than its limit", "The limit, and what grew"],
          ["143", "It was asked to stop, and did", "Often normal: a release"],
          ["502, 503, 504", "Bad answer, nobody ready, too slow", "The endpoints, then the app"],
        ],
      },
    },
  ],
};
