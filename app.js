/* ============================================================================
 * DistributedLearn LMS — Application Logic & Course Content
 * Topic: Microservices and Distributed Systems
 * Pure Vanilla JavaScript (no frameworks, no build step, works via file://)
 * ============================================================================ */

(function () {
  "use strict";

  // ==========================================================================
  // PRESENTATION SLOTS CONFIGURATION (EASY TO REPLACE LATER)
  // --------------------------------------------------------------------------
  // How to plug in your real presentations:
  // 1. Local PDF (recommended for offline / class submission):
  //    Export your PowerPoint / Google Slides deck as PDF, save it in the
  //    `/slides` folder (e.g., `slides/module1.pdf`), and set:
  //      file: "slides/module1.pdf", embedUrl: null
  // 2. Google Slides or PowerPoint Online embed:
  //    Publish / generate an embed URL and set:
  //      file: null, embedUrl: "https://docs.google.com/presentation/d/YOUR_ID/embed"
  // 3. Keep both `file: null` and `embedUrl: null` to display the styled
  //    "Presentation coming soon" 16:9 placeholder card.
  // ==========================================================================
  const PRESENTATION_SLOTS = [
    {
      moduleId: "mod1",
      moduleNumber: 1,
      title: "Monolith vs. Microservices",
      presenter: "Presenter: [Insert Presenter Name — Group Member 1]",
      file: null,      // Replace with e.g. "slides/module1.pdf"
      embedUrl: null   // Or e.g. "https://docs.google.com/presentation/d/.../embed"
    },
    {
      moduleId: "mod2",
      moduleNumber: 2,
      title: "Service Discovery",
      presenter: "Presenter: [Insert Presenter Name — Group Member 2]",
      file: null,      // Replace with e.g. "slides/module2.pdf"
      embedUrl: null
    },
    {
      moduleId: "mod3",
      moduleNumber: 3,
      title: "Communication (REST, gRPC, Message Queues, Sync vs. Async)",
      presenter: "Presenter: [Insert Presenter Name — Group Member 3]",
      file: null,      // Replace with e.g. "slides/module3.pdf"
      embedUrl: null
    },
    {
      moduleId: "mod4",
      moduleNumber: 4,
      title: "Distributed Challenges (Latency, Consistency, CAP Theorem, Fault Tolerance)",
      presenter: "Presenter: [Insert Presenter Name — Group Member 4]",
      file: null,      // Replace with e.g. "slides/module4.pdf"
      embedUrl: null
    }
  ];

  // ==========================================================================
  // COURSE MODULES & LESSON CONTENT
  // ==========================================================================
  const MODULES = [
    {
      id: "mod1",
      number: 1,
      title: "Monolith vs. Microservices",
      summary:
        "Compare single-deployable monolithic architectures with loosely coupled microservices bounded by business capabilities.",
      lessonDetail:
        "A monolithic application packages UI, business logic, and data access into a single codebase and deployment unit. It is simple to develop, debug, and deploy early on. Microservices split a system into small, independently deployable services—each owning its own data and scaling independently—at the cost of network complexity and operational overhead.",
      keyTakeaways: [
        "Start with a well-structured modular monolith when requirements are evolving or teams are small.",
        "Microservices shine when independent teams need autonomous deployments and per-service scaling.",
        "Each microservice should own its private database to avoid tight coupling at the schema level."
      ]
    },
    {
      id: "mod2",
      number: 2,
      title: "Service Discovery",
      summary:
        "Understand how services locate one another dynamically in elastic cloud environments where IP addresses constantly change.",
      lessonDetail:
        "In containerized and auto-scaling environments, service instances spin up and terminate dynamically, making hardcoded IP addresses brittle. A Service Registry (such as Consul, Eureka, or Kubernetes DNS) stores live instance addresses and monitors health via heartbeats. Clients either query the registry directly (client-side discovery) or route through a load balancer/gateway that resolves instances for them (server-side discovery).",
      keyTakeaways: [
        "Service registries replace static host/port configs with dynamic instance lookup.",
        "Heartbeats and health checks evict crashed instances so traffic stops flowing to dead nodes.",
        "Client-side discovery reduces network hops, while server-side discovery keeps client code language-agnostic."
      ]
    },
    {
      id: "mod3",
      number: 3,
      title: "Communication (REST, gRPC, Queues, Sync vs. Async)",
      summary:
        "Choose the right interaction style between services: synchronous request/response (REST, gRPC) or asynchronous messaging.",
      lessonDetail:
        "Synchronous communication (HTTP/REST or binary gRPC) blocks the caller until a response returns—ideal for immediate reads and user-facing queries, though vulnerable to cascading latency. Asynchronous communication uses message brokers (RabbitMQ, Kafka) to decouple producers from consumers, absorb traffic spikes, and process background tasks without making the user wait.",
      keyTakeaways: [
        "Use REST (JSON/HTTP) for public APIs and human-readable integrations; use gRPC (Protobuf/HTTP2) for low-latency internal service-to-service calls.",
        "Use asynchronous message queues when work can happen in the background (emails, video encoding, analytics).",
        "Async messaging improves fault isolation because producers succeed even if consumers are temporarily down."
      ]
    },
    {
      id: "mod4",
      number: 4,
      title: "Distributed Challenges (Latency, Consistency, CAP, Fault Tolerance)",
      summary:
        "Navigate unreliable networks, eventual consistency, CAP theorem trade-offs, and resilience patterns like circuit breakers.",
      lessonDetail:
        "Once function calls cross a network boundary, latency spikes, packet drops, and partial failures become normal. According to the CAP theorem, during a network partition (P), a distributed data store must choose between strict Consistency (C) and Availability (A). Patterns like timeouts, retries with exponential backoff, idempotency keys, and circuit breakers keep partial failures from taking down the entire system.",
      keyTakeaways: [
        "Network calls are orders of magnitude slower and less reliable than in-memory method calls.",
        "During a network partition (P), systems trade off strong consistency (CP) vs. always-on availability (AP).",
        "Circuit breakers prevent cascading failures by failing fast when a downstream dependency is unhealthy."
      ]
    }
  ];

  // ==========================================================================
  // ACTIVITIES CATALOG
  // ==========================================================================
  const ACTIVITIES = [
    { id: "quiz", title: "1. Mastery Quiz", topic: "All 4 Modules", shortLabel: "Quiz (10 Qs)" },
    { id: "architecture", title: "2. Monolith or Microservices?", topic: "Architecture Choice", shortLabel: "Monolith vs. Micro" },
    { id: "matching", title: "3. Drag & Drop Matching", topic: "Core Terminology", shortLabel: "Term Matching" },
    { id: "discovery", title: "4. Service Discovery Simulator", topic: "Service Discovery", shortLabel: "Discovery Sim" },
    { id: "communication", title: "5. Communication Picker", topic: "Sync vs. Async", shortLabel: "Comm Picker" },
    { id: "distributed", title: "6. Distributed Challenges", topic: "CAP & Resilience", shortLabel: "CAP & Challenges" }
  ];

  // ==========================================================================
  // ACTIVITY 1 DATA: 10-QUESTION QUIZ
  // ==========================================================================
  const QUIZ_QUESTIONS = [
    {
      topic: "Monolith vs. Microservices",
      question: "Why do many engineering teams recommend starting a brand-new product as a modular monolith instead of microservices?",
      options: [
        "Monoliths automatically scale infinitely without load balancers",
        "Lower operational overhead, simpler debugging, and easier refactoring while domain boundaries are still unclear",
        "Monoliths cannot experience bugs or downtime",
        "Microservices do not support relational databases"
      ],
      correctIndex: 1,
      explanation:
        "Early in a product's life, domain boundaries change quickly. A modular monolith avoids distributed debugging, network latency, and multi-service CI/CD complexity until scale or team size justifies splitting."
    },
    {
      topic: "Monolith vs. Microservices",
      question: "What is a major anti-pattern when building microservices?",
      options: [
        "Giving each microservice its own independent CI/CD pipeline",
        "Having multiple microservices read and write directly to the exact same shared database tables",
        "Routing external client requests through an API Gateway",
        "Deploying services inside isolated containers"
      ],
      correctIndex: 1,
      explanation:
        "Sharing a database across microservices creates hidden schema coupling: a column change in one service breaks other services, defeating independent deployability."
    },
    {
      topic: "Service Discovery",
      question: "Why are hardcoded IP addresses problematic in a microservices environment?",
      options: [
        "IP addresses cannot carry HTTP traffic",
        "Auto-scaling, container restarts, and rolling deployments constantly assign new dynamic IPs",
        "Service registries forbid numeric IP addresses",
        "DNS is faster than memory access"
      ],
      correctIndex: 1,
      explanation:
        "Cloud instances scale up, crash, and redeploy frequently, receiving new ephemeral IPs. Service discovery dynamically tracks live instance locations."
    },
    {
      topic: "Service Discovery",
      question: "In server-side service discovery, which component queries the service registry on behalf of the caller?",
      options: [
        "The end-user web browser directly",
        "A router, API gateway, or load balancer",
        "The database query planner",
        "The source code compiler"
      ],
      correctIndex: 1,
      explanation:
        "With server-side discovery, the caller sends requests to a known load balancer or gateway, which looks up healthy targets in the service registry and forwards the traffic."
    },
    {
      topic: "Service Discovery",
      question: "How does a Service Registry detect that a registered service instance has suddenly crashed without gracefully deregistering?",
      options: [
        "By waiting for a manual email from the developer",
        "Through missed periodic heartbeats or failed active health checks (TTL expiration)",
        "By recompiling the service registry binary",
        "By shutting down all remaining services"
      ],
      correctIndex: 1,
      explanation:
        "Instances send periodic heartbeats (or respond to health-check probes). If heartbeats stop before the Time-To-Live (TTL) expires, the registry marks the instance unhealthy and evicts it."
    },
    {
      topic: "Communication",
      question: "Which advantage makes gRPC popular for internal service-to-service communication over standard JSON/REST?",
      options: [
        "It uses compact binary Protocol Buffers over HTTP/2, reducing payload size and serialization overhead",
        "It requires zero schema definition and sends plain HTML",
        "It works only for asynchronous email queues",
        "It eliminates the need for networks"
      ],
      correctIndex: 0,
      explanation:
        "gRPC uses strongly-typed Protocol Buffers and HTTP/2 multiplexing, making internal RPC calls significantly smaller and faster than text-based JSON over HTTP/1.1."
    },
    {
      topic: "Communication",
      question: "A customer places an order and needs a receipt emailed and inventory analytics updated. Why should these side effects use a message queue?",
      options: [
        "Message queues force the user's browser to wait until analytics finish",
        "The checkout API can respond immediately while background workers process emails and analytics asynchronously",
        "Message queues delete failed orders automatically",
        "Email servers only understand Protocol Buffers"
      ],
      correctIndex: 1,
      explanation:
        "Publishing an OrderPlaced event to a message broker decouples checkout latency from slower downstream work and buffers spikes if a consumer slows down."
    },
    {
      topic: "Distributed Challenges",
      question: "What does the CAP theorem state about a distributed data store during a network partition (P)?",
      options: [
        "It can simultaneously guarantee both 100% Consistency and 100% Availability",
        "It must choose between Consistency (returning the latest write or an error) and Availability (returning a possibly stale response)",
        "It must shut down permanently until hardware is replaced",
        "Partition tolerance is optional in multi-datacenter networks"
      ],
      correctIndex: 1,
      explanation:
        "Because network partitions happen in real distributed systems, nodes cut off from each other cannot both sync writes immediately and stay writable without risking stale data—so you choose CP or AP."
    },
    {
      topic: "Distributed Challenges",
      question: "What is the primary purpose of the Circuit Breaker pattern?",
      options: [
        "To encrypt passwords inside a database",
        "To stop calling a failing downstream service temporarily so failures do not cascade and exhaust caller threads",
        "To increase CPU clock speed during high traffic",
        "To merge microservices back into a monolith at runtime"
      ],
      correctIndex: 1,
      explanation:
        "When a dependency repeatedly times out, an open circuit breaker fails fast instead of piling up blocked threads, giving the struggling service breathing room to recover."
    },
    {
      topic: "Distributed Challenges",
      question: "Why should network retry logic on payment or order-creation endpoints be paired with idempotency keys?",
      options: [
        "So retrying a timed-out request does not accidentally charge the customer or create duplicate orders twice",
        "So the database skips validation checks",
        "To disable TLS encryption for faster retries",
        "To convert synchronous REST calls into SQL joins"
      ],
      correctIndex: 0,
      explanation:
        "A request may succeed on the server even though the response was lost in transit. An idempotency key ensures the server recognizes a retried request and applies the effect only once."
    }
  ];

  // ==========================================================================
  // ACTIVITY 2 DATA: MONOLITH OR MICROSERVICES SCENARIOS
  // ==========================================================================
  const ARCH_SCENARIOS = [
    {
      id: "arch1",
      title: "Small Startup MVP",
      scenario:
        "Three co-founders have 8 weeks to launch a niche tutoring marketplace MVP. Product requirements pivot weekly based on early student feedback.",
      answer: "monolith",
      reason:
        "A small team iterating rapidly benefits hugely from a single codebase, unified debugging, shared transactions, and zero distributed-ops overhead."
    },
    {
      id: "arch2",
      title: "Netflix-Scale Video Streaming",
      scenario:
        "A global streaming platform serves 200M+ users with 60+ autonomous engineering squads managing billing, recommendations, video encoding, and playback independently.",
      answer: "microservices",
      reason:
        "Massive scale and dozens of independent teams demand isolated deployments, fault containment (recommendation failure shouldn't stop playback), and independent scaling."
    },
    {
      id: "arch3",
      title: "University Department Leave Tracker",
      scenario:
        "An internal web tool used by 45 faculty members to submit and approve vacation days, maintained by one part-time campus developer.",
      answer: "monolith",
      reason:
        "Low traffic and a single maintainer make microservices overkill. A simple monolith deploys in minutes and costs a fraction to run."
    },
    {
      id: "arch4",
      title: "Global E-Commerce Peak Traffic",
      scenario:
        "During holiday sales, product search receives 100x more traffic than order checkout, and the search team uses Python/ML while checkout runs on Java.",
      answer: "microservices",
      reason:
        "Dramatically asymmetric scaling needs and polyglot technology stacks (Python ML vs. Java transactional services) are textbook reasons to separate services."
    },
    {
      id: "arch5",
      title: "Local Bakery POS & Inventory App",
      scenario:
        "A single-store bakery needs a point-of-sale and daily ingredient tracker running reliably on a modest budget.",
      answer: "monolith",
      reason:
        "Tightly coupled transactions (sale + stock deduction) are far simpler and safer inside one ACID database in a monolith."
    },
    {
      id: "arch6",
      title: "Multi-Region Ride-Sharing Platform",
      scenario:
        "Real-time driver GPS ingestion processes millions of coordinates per minute, while trip billing, rider safety, and surge pricing evolve on separate release schedules.",
      answer: "microservices",
      reason:
        "High-throughput telemetry ingestion should scale independently from billing and safety workflows without one subsystem's deployment blocking the others."
    }
  ];

  // ==========================================================================
  // ACTIVITY 3 DATA: DRAG & DROP MATCHING
  // ==========================================================================
  const MATCHING_ITEMS = [
    {
      id: "api_gateway",
      term: "API Gateway",
      definition:
        "Single entry point for external clients that handles routing, authentication, rate limiting, and request aggregation across backend services."
    },
    {
      id: "service_registry",
      term: "Service Registry",
      definition:
        "Dynamic directory that tracks the live network locations (IP/port) and health statuses of running service instances."
    },
    {
      id: "circuit_breaker",
      term: "Circuit Breaker",
      definition:
        "Resilience pattern that detects repeated downstream failures and trips open to fail fast, preventing cascading outages."
    },
    {
      id: "message_broker",
      term: "Message Broker",
      definition:
        "Middleware that buffers and routes asynchronous events or tasks between decoupled producers and consumers."
    },
    {
      id: "load_balancer",
      term: "Load Balancer",
      definition:
        "Component that distributes incoming network requests evenly across multiple healthy instances of a service."
    },
    {
      id: "eventual_consistency",
      term: "Eventual Consistency",
      definition:
        "Consistency model guaranteeing that if no new updates occur, all distributed replicas will converge to the same value over time."
    }
  ];

  // ==========================================================================
  // ACTIVITY 4 DATA: SERVICE DISCOVERY CHECKPOINT QUESTIONS
  // ==========================================================================
  const DISCOVERY_QUESTIONS = [
    {
      question: "When you click 'Send Lookup & Request', what information does the Service Registry provide?",
      options: [
        "The live IP address and port list of registered instances for that service name",
        "The entire source code of the microservice",
        "The user's encrypted password hash",
        "A permanent static IP that never changes even if containers crash"
      ],
      correctIndex: 0,
      explanation:
        "The registry maps logical service names (like 'order-service') to current network endpoints (IP:port) and health metadata."
    },
    {
      question: "If an instance crashes abruptly without deregistering, what happens before its heartbeat TTL expires?",
      options: [
        "It disappears instantly in zero nanoseconds",
        "The registry still holds a stale entry until a heartbeat check fails/expires and evicts it",
        "The database automatically shuts down",
        "The client permanently deletes the service name"
      ],
      correctIndex: 1,
      explanation:
        "Because crashes are ungraceful, the registry briefly holds a stale entry until missed heartbeats trigger eviction—requiring client/LB retries for resilience."
    },
    {
      question: "Compare Client-Side vs. Server-Side discovery: which statement is true?",
      options: [
        "Server-side discovery puts registry lookup logic inside every client microservice",
        "Client-side discovery removes the intermediate load balancer hop, while server-side discovery hides registry logic behind a router/LB",
        "Neither approach uses a Service Registry",
        "Client-side discovery only works with monoliths"
      ],
      correctIndex: 1,
      explanation:
        "In client-side discovery, the client fetches instances and load-balances directly (fewer hops, more client library code). Server-side shifts that work to a shared load balancer."
    },
    {
      question: "Why might a company using Python, Go, Node.js, and Java microservices prefer Server-Side Discovery?",
      options: [
        "They avoid re-implementing discovery and load-balancing client libraries in four different languages",
        "Python cannot open TCP sockets",
        "Server-side discovery requires no network calls",
        "It guarantees zero latency"
      ],
      correctIndex: 0,
      explanation:
        "Centralizing discovery in a load balancer or service mesh avoids maintaining identical discovery/retry logic across every programming language."
    }
  ];

  // ==========================================================================
  // ACTIVITY 5 DATA: COMMUNICATION PICKER
  // ==========================================================================
  const COMM_SCENARIOS = [
    {
      id: "comm1",
      situation: "Order placed -> send confirmation email without blocking the customer's checkout response.",
      answer: "async",
      feedback:
        "Asynchronous (Message Queue / Event Bus) is best! The Order Service publishes an OrderPlaced event and returns 201 Created immediately while the Notification Service sends the email in the background."
    },
    {
      id: "comm2",
      situation: "User clicks 'Sign In' -> verify username and password right now before granting dashboard access.",
      answer: "sync",
      feedback:
        "Synchronous (REST or gRPC) is required because the caller cannot proceed without an immediate pass/fail authentication decision."
    },
    {
      id: "comm3",
      situation: "User uploads a 500 MB lecture video -> transcode it into 1080p, 720p, and 480p streams.",
      answer: "async",
      feedback:
        "Asynchronous (Message Queue) fits heavy, slow processing. Keeping an HTTP connection open for minutes would time out; queuing jobs lets worker nodes process videos reliably."
    },
    {
      id: "comm4",
      situation: "Checkout service queries internal Inventory Service for live stock count before finalizing payment (sub-15ms budget).",
      answer: "sync",
      feedback:
        "Synchronous (especially gRPC for low internal latency) is appropriate here because checkout needs an immediate, authoritative answer before charging the card."
    },
    {
      id: "comm5",
      situation: "IoT weather sensors emit 40,000 temperature readings per second into an analytics pipeline.",
      answer: "async",
      feedback:
        "Asynchronous (Event Streaming / Kafka) absorbs huge burst throughput and lets multiple analytics consumers read at their own pace without crashing producers."
    },
    {
      id: "comm6",
      situation: "Mobile app opens the Profile screen -> fetch the user's current name, avatar URL, and bio.",
      answer: "sync",
      feedback:
        "Synchronous (REST/HTTP) request-response is ideal when a UI screen needs data immediately to render for the user."
    }
  ];

  // ==========================================================================
  // ACTIVITY 6 DATA: DISTRIBUTED CHALLENGES (CAP PICK TWO + SCENARIOS)
  // ==========================================================================
  const CAP_SCENARIOS = [
    {
      id: "cap1",
      title: "Global Banking ATM Ledger During Network Split",
      prompt:
        "Two bank data centers lose network connectivity between them (a partition occurs). To prevent double-spending the same account balance, the system rejects withdrawals on the isolated side until the link heals. Pick the 2 CAP properties prioritized:",
      expected: ["C", "P"],
      reason:
        "This is a CP system: Partition Tolerance (P) is mandatory in distributed networks, and it chooses Consistency (C) over Availability (A) by refusing potentially conflicting writes."
    },
    {
      id: "cap2",
      title: "Social Media Likes & Feed Cache During Network Split",
      prompt:
        "A trans-oceanic fiber cut partitions two regions of a social network. Users in both regions can still view feeds and post likes, even if counts take a few seconds to synchronize afterward. Pick the 2 CAP properties prioritized:",
      expected: ["A", "P"],
      reason:
        "This is an AP system: under a Partition (P), it stays Available (A) everywhere and accepts temporary stale reads (eventual consistency) rather than blocking users."
    },
    {
      id: "cap3",
      title: "Single-Node ACID Database (No Network Partition)",
      prompt:
        "A standalone PostgreSQL server runs on a single machine with no distributed replication across a network. Pick the 2 CAP properties it exhibits in normal operation:",
      expected: ["C", "A"],
      reason:
        "In the CAP model, a non-distributed single-node database is categorized as CA: every query gets consistent data and high local availability, because there are no network partitions between replicas (though it lacks distributed P)."
    }
  ];

  const DIST_SCENARIOS = [
    {
      id: "dist1",
      title: "Slow Downstream Tax Service",
      prompt:
        "Your Tax Calculation service slows down from 20ms to 15 seconds. Soon the Order Service runs out of worker threads waiting on Tax calls, crashing the entire storefront. Which pattern prevents this?",
      options: [
        "Timeout + Circuit Breaker (with cached/fallback tax estimate)",
        "Removing all timeouts so threads wait forever",
        "Storing every user's session in local RAM without replication",
        "Switching from HTTPS to plain HTTP"
      ],
      correctIndex: 0,
      reason:
        "Timeouts bound how long a thread waits, and a Circuit Breaker trips open after repeated failures so the Order Service fails fast or falls back instead of exhausting all threads."
    },
    {
      id: "dist2",
      title: "Stale Read After Profile Update",
      prompt:
        "A user updates their shipping address on the primary database, refreshes immediately, and still sees the old address from a read replica for 400ms. What concept explains this?",
      options: [
        "Eventual Consistency (replication lag)",
        "Deadlock in the CSS stylesheet",
        "Strong Linearizability",
        "Monolithic compilation"
      ],
      correctIndex: 0,
      reason:
        "Asynchronous read replicas propagate writes shortly after the primary commits. During that replication lag window, reads are eventually consistent—meaning briefly stale."
    },
    {
      id: "dist3",
      title: "Duplicate Charge on Flaky Mobile Network",
      prompt:
        "A student pays tuition over spotty campus Wi-Fi. The server processes the charge, but the Wi-Fi drops before the HTTP 200 arrives, so the client retries automatically. How do you prevent charging twice?",
      options: [
        "Attach a unique Idempotency-Key per checkout attempt so the server deduplicates retries",
        "Never allow HTTP retries on mobile clients",
        "Use UDP instead of TCP for payments",
        "Delete the payment table after each request"
      ],
      correctIndex: 0,
      reason:
        "An idempotency key lets the payment service store the outcome of the first processed request and safely return that same result when a retry arrives with the same key."
    }
  ];

  // ==========================================================================
  // STATE & STORAGE HELPERS
  // ==========================================================================
  const SESSION_KEY = "dlms_current_student_v1";

  function storageKeyForStudent(studentId) {
    const safeId = String(studentId || "guest").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
    return "dlms_progress_v1_" + safeId;
  }

  function createEmptyProgress() {
    const scores = {};
    ACTIVITIES.forEach((act) => {
      scores[act.id] = { attempts: 0, latest: null, best: null };
    });
    return {
      completedModules: [],
      scores: scores,
      completedAt: null
    };
  }

  function safeReadJSON(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function safeWriteJSON(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      // Ignore storage quota errors gracefully
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Runtime state (resets on page reload, while progress/login persist in localStorage)
  const appState = {
    student: null,
    progress: createEmptyProgress(),
    currentSection: "dashboard",
    activeActivity: "quiz",
    runtime: {
      quiz: { answers: {}, saved: false },
      architecture: { answers: {}, saved: false },
      matching: {
        shuffledTerms: shuffleArray(MATCHING_ITEMS),
        placements: {},
        selectedTerm: null,
        checked: false,
        saved: false
      },
      discovery: {
        mode: "client",
        instances: [
          { id: "inst-1", name: "order-service-1", address: "10.0.1.11:8080", status: "UP" },
          { id: "inst-2", name: "order-service-2", address: "10.0.1.12:8080", status: "UP" }
        ],
        nextNum: 3,
        rrIndex: 0,
        lastTrace: {
          activeNode: "idle",
          message: "Ready. Register instances, simulate a crash, or trigger a Client Lookup."
        },
        logs: [
          "[Registry] Initialized with order-service-1 (10.0.1.11:8080) and order-service-2 (10.0.1.12:8080)."
        ],
        observed: { registered: false, crashed: false, lookup: false, switched: false },
        answers: {},
        saved: false
      },
      communication: { answers: {}, saved: false },
      distributed: {
        capSelections: { cap1: [], cap2: [], cap3: [] },
        capChecked: {},
        distAnswers: {},
        saved: false
      }
    }
  };

  function loadStudentProgress(student) {
    const saved = safeReadJSON(storageKeyForStudent(student.id));
    const base = createEmptyProgress();
    if (saved && typeof saved === "object") {
      if (Array.isArray(saved.completedModules)) {
        base.completedModules = saved.completedModules.filter((id) =>
          MODULES.some((m) => m.id === id)
        );
      }
      if (saved.scores && typeof saved.scores === "object") {
        ACTIVITIES.forEach((act) => {
          const s = saved.scores[act.id];
          if (s && typeof s === "object") {
            base.scores[act.id] = {
              attempts: Number(s.attempts) || 0,
              latest: typeof s.latest === "number" ? s.latest : null,
              best: typeof s.best === "number" ? s.best : null
            };
          }
        });
      }
      if (saved.completedAt) {
        base.completedAt = saved.completedAt;
      }
    }
    appState.progress = base;
  }

  function saveProgress() {
    if (!appState.student) return;
    const stats = computeOverallStats();
    // Save the exact completion date only the first time progress reaches 100%
    if (stats.overallPct === 100 && !appState.progress.completedAt) {
      appState.progress.completedAt = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    }
    safeWriteJSON(storageKeyForStudent(appState.student.id), appState.progress);
  }

  function computeOverallStats() {
    const modulesDone = appState.progress.completedModules.length;
    const totalModules = MODULES.length;
    const activitiesDone = ACTIVITIES.filter(
      (a) => appState.progress.scores[a.id] && appState.progress.scores[a.id].attempts > 0
    ).length;
    const totalActivities = ACTIVITIES.length;
    const totalItems = totalModules + totalActivities;
    const overallPct = Math.round(((modulesDone + activitiesDone) / totalItems) * 100);

    const bestScores = ACTIVITIES.map((a) => appState.progress.scores[a.id].best).filter(
      (v) => typeof v === "number"
    );
    const avgBest =
      bestScores.length > 0
        ? Math.round(bestScores.reduce((acc, v) => acc + v, 0) / bestScores.length)
        : null;

    return {
      modulesDone,
      totalModules,
      activitiesDone,
      totalActivities,
      overallPct,
      avgBest
    };
  }

  function recordActivityScore(activityId, percentScore) {
    const score = Math.max(0, Math.min(100, Math.round(percentScore)));
    const entry = appState.progress.scores[activityId];
    if (!entry) return;
    entry.attempts += 1;
    entry.latest = score;
    entry.best = entry.best === null ? score : Math.max(entry.best, score);
    saveProgress();
    renderGlobalProgressIndicators();
    if (appState.currentSection === "dashboard") renderDashboard();
    if (appState.currentSection === "progress") renderProgressPage();
    renderActivityTabs();
    const act = ACTIVITIES.find((a) => a.id === activityId);
    showToast(`${act ? act.shortLabel : "Activity"} score saved: ${score}%`);
  }

  function toggleModuleComplete(moduleId) {
    const idx = appState.progress.completedModules.indexOf(moduleId);
    if (idx === -1) {
      appState.progress.completedModules.push(moduleId);
      showToast("Module marked as complete!");
    } else {
      appState.progress.completedModules.splice(idx, 1);
      showToast("Module marked as incomplete.");
    }
    saveProgress();
    renderAllVisible();
  }

  // ==========================================================================
  // UI HELPERS (TOASTS, NAVIGATION, MODALS)
  // ==========================================================================
  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function closeMobileNav() {
    const drawer = document.getElementById("mobile-nav-drawer");
    const toggle = document.getElementById("menu-toggle");
    if (drawer) drawer.classList.add("hidden");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  function toggleMobileNav() {
    const drawer = document.getElementById("mobile-nav-drawer");
    const toggle = document.getElementById("menu-toggle");
    if (!drawer) return;
    const willOpen = drawer.classList.contains("hidden");
    drawer.classList.toggle("hidden", !willOpen);
    if (toggle) toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
  }

  function navigateTo(sectionName, opts) {
    appState.currentSection = sectionName;
    if (opts && opts.activityId) {
      appState.activeActivity = opts.activityId;
    }

    document.querySelectorAll(".page-section").forEach((sec) => {
      sec.classList.toggle("hidden", sec.id !== `section-${sectionName}`);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      const isActive = btn.getAttribute("data-nav") === sectionName;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    closeMobileNav();
    renderAllVisible();

    const main = document.getElementById("main-content");
    if (main) main.focus({ preventScroll: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==========================================================================
  // RENDERING: GLOBAL, DASHBOARD, LESSONS/PPT, PROGRESS
  // ==========================================================================
  function renderGlobalProgressIndicators() {
    const stats = computeOverallStats();
    const topPct = document.getElementById("top-progress-pct");
    if (topPct) topPct.textContent = `${stats.overallPct}%`;
  }

  function renderDashboard() {
    const stats = computeOverallStats();
    document.getElementById("dash-progress-pct").textContent = `${stats.overallPct}%`;
    document.getElementById("dash-progress-fill").style.width = `${stats.overallPct}%`;
    document.getElementById("dash-progressbar").setAttribute("aria-valuenow", String(stats.overallPct));
    document.getElementById("dash-progress-summary").textContent =
      `${stats.modulesDone} of ${stats.totalModules} modules • ${stats.activitiesDone} of ${stats.totalActivities} activities`;

    // Next incomplete module card
    const nextMod = MODULES.find((m) => !appState.progress.completedModules.includes(m.id));
    const nextTitleEl = document.getElementById("dash-next-module-title");
    const nextDescEl = document.getElementById("dash-next-module-desc");
    const continueBtn = document.getElementById("continue-learning-btn");
    if (nextMod) {
      nextTitleEl.textContent = `Module ${nextMod.number}: ${nextMod.title}`;
      nextDescEl.textContent = nextMod.summary;
      continueBtn.textContent = stats.modulesDone === 0 ? "Start Learning" : "Continue Learning";
    } else {
      nextTitleEl.textContent = "All 4 Modules Complete!";
      nextDescEl.textContent = "Review any presentation deck or finish all 6 interactive labs to unlock your certificate.";
      continueBtn.textContent = "Review Lessons";
    }

    // Practice strip (prioritize unattempted activities, show 3 cards)
    const remainingActs = stats.totalActivities - stats.activitiesDone;
    document.getElementById("dash-remaining-badge").textContent = String(
      remainingActs > 0 ? remainingActs : stats.totalActivities
    );
    const orderedActs = ACTIVITIES.slice().sort((a, b) => {
      const aDone = appState.progress.scores[a.id].attempts > 0 ? 1 : 0;
      const bDone = appState.progress.scores[b.id].attempts > 0 ? 1 : 0;
      return aDone - bDone;
    });
    document.getElementById("dash-practice-strip").innerHTML = orderedActs
      .slice(0, 3)
      .map((act) => {
        const sc = appState.progress.scores[act.id];
        const done = sc.attempts > 0;
        return `
          <button type="button" class="practice-mini-card" data-launch-activity="${act.id}">
            <span class="card-micro-label muted">PRACTICE</span>
            <strong>${escapeHtml(act.shortLabel)}</strong>
            <div class="practice-mini-footer">
              <span>${escapeHtml(act.topic)}</span>
              <span class="pill ${done ? "pill-success" : "pill-accent"}">
                ${done ? `Best ${sc.best}%` : "Start"}
              </span>
            </div>
          </button>
        `;
      })
      .join("");

    // Render 4 modules + Key Takeaways
    const modGrid = document.getElementById("dashboard-modules-grid");
    modGrid.innerHTML = MODULES.map((mod) => {
      const done = appState.progress.completedModules.includes(mod.id);
      return `
        <article class="card module-card">
          <div class="module-card-top">
            <div>
              <p class="eyebrow">Module ${mod.number}</p>
              <h3>${escapeHtml(mod.title)}</h3>
            </div>
            <span class="pill ${done ? "pill-success" : "pill-warning"}">
              ${done ? "✓ Completed" : "In Progress"}
            </span>
          </div>
          <p class="module-blurb">${escapeHtml(mod.summary)}</p>
          <div class="takeaways-box">
            <h4>Key Takeaways</h4>
            <ul>
              ${mod.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
            </ul>
          </div>
          <div class="module-card-actions">
            <button
              type="button"
              class="btn btn-sm ${done ? "btn-outline" : "btn-success"}"
              data-toggle-module="${mod.id}"
            >
              ${done ? "Undo Complete" : "Mark as Complete"}
            </button>
            <button
              type="button"
              class="btn btn-sm btn-secondary"
              data-goto="lessons"
            >
              Lesson &amp; PPT
            </button>
          </div>
        </article>
      `;
    }).join("");

    // Certification dashed preview card
    const certPreview = document.getElementById("dash-cert-preview");
    const unlocked = stats.overallPct === 100;
    certPreview.innerHTML = `
      <div class="cert-preview-box">
        <div class="cert-thumb ${unlocked ? "unlocked" : ""}">
          <span class="cert-lock-icon" aria-hidden="true">${unlocked ? "★" : "🔒"}</span>
          <span style="font-size:0.74rem; font-weight:700;">
            ${unlocked ? "CERTIFICATE UNLOCKED" : "COURSE CERTIFICATE"}
          </span>
        </div>
        <div class="cert-preview-body">
          <h3>${unlocked ? "Your Certificate is Ready!" : "Earn Your Course Certificate"}</h3>
          <p>
            ${
              unlocked
                ? "You completed all 4 modules and 6 activities. Open the Progress tab to view or print your certificate."
                : `You are at ${stats.overallPct}% completion. Finish all 4 modules and 6 activities to unlock your printable certificate.`
            }
          </p>
          <div class="cert-pill-row">
            <span class="pill ${stats.modulesDone === 4 ? "pill-success" : ""}">
              ${stats.modulesDone === 4 ? "✓" : "🔒"} 4 Modules (${stats.modulesDone}/4)
            </span>
            <span class="pill ${stats.activitiesDone === 6 ? "pill-success" : ""}">
              ${stats.activitiesDone === 6 ? "✓" : "🔒"} 6 Labs (${stats.activitiesDone}/6)
            </span>
            <button type="button" class="btn btn-sm ${unlocked ? "btn-emerald" : "btn-outline"}" data-goto="progress">
              ${unlocked ? "View Certificate →" : "See Progress"}
            </button>
          </div>
        </div>
      </div>
    `;

    // Right column: My Activity + Compact Activity Scores
    const xpTotal =
      stats.modulesDone * 100 +
      ACTIVITIES.reduce((sum, a) => {
        const best = appState.progress.scores[a.id].best;
        return sum + (typeof best === "number" ? best * 2 : 0);
      }, 0);

    document.getElementById("kpi-modules").textContent = `${stats.modulesDone} / ${stats.totalModules}`;
    document.getElementById("kpi-activities").textContent = `${stats.activitiesDone} / ${stats.totalActivities}`;
    document.getElementById("kpi-xp").textContent = `${xpTotal} XP`;
    document.getElementById("kpi-avg-score").textContent = stats.avgBest !== null ? `${stats.avgBest}%` : "—";

    const scoresList = document.getElementById("dashboard-scores-list");
    scoresList.innerHTML = ACTIVITIES.map((act, idx) => {
      const sc = appState.progress.scores[act.id];
      const hasAttempt = sc && sc.attempts > 0;
      return `
        <button type="button" class="score-row-btn" data-launch-activity="${act.id}">
          <span class="score-row-left">
            <span class="score-rank-dot ${hasAttempt ? "done" : ""}">${hasAttempt ? "✓" : idx + 1}</span>
            <span class="score-row-name">${escapeHtml(act.shortLabel)}</span>
          </span>
          <span class="score-row-val">
            ${hasAttempt ? `Best ${sc.best}%` : "Not started"}
          </span>
        </button>
      `;
    }).join("");
  }

  function renderLessons() {
    const list = document.getElementById("lessons-list");
    list.innerHTML = PRESENTATION_SLOTS.map((slot) => {
      const mod = MODULES.find((m) => m.id === slot.moduleId);
      const done = appState.progress.completedModules.includes(slot.moduleId);
      const src = slot.embedUrl || slot.file;

      const pptContent = src
        ? `<iframe src="${escapeHtml(src)}" title="${escapeHtml(slot.title)} Presentation" allowfullscreen></iframe>`
        : `
          <div class="ppt-placeholder">
            <span class="ppt-badge">Presentation Coming Soon</span>
            <h3>Module ${slot.moduleNumber}: ${escapeHtml(slot.title)}</h3>
            <p>${escapeHtml(slot.presenter)}</p>
            <p class="ppt-slot-hint">16:9 Slide Deck Placeholder • Set <code>file</code> or <code>embedUrl</code> in <code>app.js</code></p>
          </div>
        `;

      return `
        <article class="card lesson-card">
          <div class="lesson-info">
            <div class="module-card-top">
              <div>
                <p class="eyebrow">Module ${slot.moduleNumber}</p>
                <h2>${escapeHtml(mod.title)}</h2>
              </div>
              <span class="pill ${done ? "pill-success" : "pill-warning"}">
                ${done ? "✓ Completed" : "Pending"}
              </span>
            </div>
            <p class="lesson-presenter">${escapeHtml(slot.presenter)}</p>
            <p class="lesson-detail">${escapeHtml(mod.lessonDetail)}</p>
            <div class="takeaways-box">
              <h4>Key Takeaways</h4>
              <ul>
                ${mod.keyTakeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
              </ul>
            </div>
            <div class="module-card-actions" style="margin-top: 1rem;">
              <button
                type="button"
                class="btn btn-sm ${done ? "btn-outline" : "btn-success"}"
                data-toggle-module="${mod.id}"
              >
                ${done ? "Undo Complete" : "Mark Module Complete"}
              </button>
            </div>
          </div>

          <div>
            <div class="ppt-box ${src ? "has-embed" : ""}">
              ${pptContent}
            </div>
            <div class="ppt-caption-row">
              <span>16:9 Presentation Viewer</span>
              ${
                src
                  ? `<a href="${escapeHtml(src)}" target="_blank" rel="noopener noreferrer">Open slides in new tab ↗</a>`
                  : `<span>Slot ID: <code>${escapeHtml(slot.moduleId)}</code></span>`
              }
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderProgressPage() {
    const stats = computeOverallStats();
    const summaryContainer = document.getElementById("progress-summary-cards");
    summaryContainer.innerHTML = `
      <div class="card kpi-card">
        <span class="kpi-label">Overall Completion</span>
        <strong>${stats.overallPct}%</strong>
        <span class="muted">${stats.modulesDone + stats.activitiesDone} of ${stats.totalModules + stats.totalActivities} items done</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-label">Modules Completed</span>
        <strong>${stats.modulesDone} / ${stats.totalModules}</strong>
        <span class="muted">Mark complete on Dashboard or Lessons</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-label">Activities Completed</span>
        <strong>${stats.activitiesDone} / ${stats.totalActivities}</strong>
        <span class="muted">Score recorded for each finished run</span>
      </div>
      <div class="card kpi-card">
        <span class="kpi-label">Average Best Score</span>
        <strong>${stats.avgBest !== null ? `${stats.avgBest}%` : "—"}</strong>
        <span class="muted">Across attempted activities</span>
      </div>
    `;

    document.getElementById("table-completion-badge").textContent =
      `${stats.activitiesDone} / ${stats.totalActivities} Completed`;

    const tbody = document.getElementById("progress-table-body");
    tbody.innerHTML = ACTIVITIES.map((act) => {
      const sc = appState.progress.scores[act.id];
      const done = sc.attempts > 0;
      return `
        <tr>
          <td><strong>${escapeHtml(act.title)}</strong></td>
          <td>${escapeHtml(act.topic)}</td>
          <td>${sc.attempts}</td>
          <td>${sc.latest !== null ? `${sc.latest}%` : "—"}</td>
          <td><strong>${sc.best !== null ? `${sc.best}%` : "—"}</strong></td>
          <td>
            <span class="pill ${done ? "pill-success" : "pill-warning"}">
              ${done ? "Completed" : "Not Attempted"}
            </span>
          </td>
          <td>
            <button type="button" class="btn btn-sm btn-secondary" data-launch-activity="${act.id}">
              ${done ? "Retry" : "Start"}
            </button>
          </td>
        </tr>
      `;
    }).join("");

    // Certificate of Completion (shown ONLY when all modules & activities are 100% complete)
    const certContainer = document.getElementById("certificate-container");
    if (stats.overallPct === 100 && appState.student) {
      if (!appState.progress.completedAt) {
        saveProgress();
      }
      const savedDate = appState.progress.completedAt;
      const titleLetters = [
        ["C", "#df4f45"],
        ["o", "#f29b38"],
        ["n", "#ecc146"],
        ["g", "#52b755"],
        ["r", "#4a82d1"],
        ["a", "#7f4cc9"],
        ["t", "#e85d75"],
        ["u", "#f29b38"],
        ["l", "#52b755"],
        ["a", "#4a82d1"],
        ["t", "#7f4cc9"],
        ["i", "#4a82d1"],
        ["o", "#e85d75"],
        ["n", "#52b755"],
        ["s", "#f29b38"],
        ["!", "#ecc146"]
      ]
        .map(([ch, color]) => `<span style="color:${color}">${ch}</span>`)
        .join("");

      certContainer.innerHTML = `
        <div class="cert-actions-bar no-print">
          <div>
            <p class="eyebrow">100% Complete</p>
            <h2 style="margin:0; font-size:1.25rem;">Certificate of Completion</h2>
          </div>
          <button type="button" class="btn btn-emerald" id="print-cert-btn">
            Print / Save as PDF
          </button>
        </div>

        <div class="crayon-cert-frame">
          <div class="crayon-cert" role="region" aria-label="Certificate of Completion for ${escapeHtml(appState.student.name)}">
            <!-- Hand-drawn Crayon Decorative SVG Frame & Illustrations -->
            <svg class="crayon-cert-art" viewBox="0 0 1000 710" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <filter id="crayon-rough" x="-5%" y="-5%" width="110%" height="110%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" result="noise" />
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.8" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>

              <!-- Cream paper -->
              <rect x="0" y="0" width="1000" height="710" fill="#fdf9ec" />

              <!-- Outer red border, middle blue border, inner yellow dotted border -->
              <g filter="url(#crayon-rough)">
                <rect x="18" y="18" width="964" height="674" fill="none" stroke="#df4f45" stroke-width="7" rx="4" />
                <rect x="33" y="33" width="934" height="644" fill="none" stroke="#4a82d1" stroke-width="6" rx="3" />
              </g>
              <rect
                x="48"
                y="48"
                width="904"
                height="614"
                fill="none"
                stroke="#ecc146"
                stroke-width="4.5"
                stroke-dasharray="1 13"
                stroke-linecap="round"
              />

              <!-- Top-center red star -->
              <polygon
                points="500,19 505,30 517,31 508,39 510,51 500,45 490,51 492,39 483,31 495,30"
                fill="#df4f45"
                stroke="#b8372e"
                stroke-width="2"
                filter="url(#crayon-rough)"
              />

              <!-- Top-left Smiling Sun -->
              <g filter="url(#crayon-rough)">
                <line x1="112" y1="44" x2="112" y2="66" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="112" y1="168" x2="112" y2="190" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="40" y1="118" x2="62" y2="118" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="162" y1="118" x2="184" y2="118" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="60" y1="68" x2="76" y2="84" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="148" y1="152" x2="164" y2="168" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="164" y1="68" x2="148" y2="84" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <line x1="76" y1="152" x2="60" y2="168" stroke="#f29f2c" stroke-width="4.5" stroke-linecap="round" />
                <circle cx="112" cy="118" r="40" fill="#fdd85d" stroke="#f29f2c" stroke-width="4" />
                <circle cx="99" cy="111" r="3" fill="#4d3b1e" />
                <circle cx="125" cy="111" r="3" fill="#4d3b1e" />
                <path d="M97 126 Q112 141 127 126" fill="none" stroke="#df4f45" stroke-width="3.8" stroke-linecap="round" />
              </g>

              <!-- Top-right Rainbow & Clouds -->
              <g filter="url(#crayon-rough)">
                <path d="M800 156 A72 72 0 0 1 944 156" fill="none" stroke="#df4f45" stroke-width="9.5" stroke-linecap="round" />
                <path d="M810 156 A62 62 0 0 1 934 156" fill="none" stroke="#f29b38" stroke-width="9.5" stroke-linecap="round" />
                <path d="M820 156 A52 52 0 0 1 924 156" fill="none" stroke="#f4d142" stroke-width="9.5" stroke-linecap="round" />
                <path d="M830 156 A42 42 0 0 1 914 156" fill="none" stroke="#52b755" stroke-width="9.5" stroke-linecap="round" />
                <path d="M840 156 A32 32 0 0 1 904 156" fill="none" stroke="#4a82d1" stroke-width="9.5" stroke-linecap="round" />
                <!-- Left cloud -->
                <path
                  d="M784 166 C784 154 795 148 804 152 C808 142 823 142 828 152 C837 150 845 157 844 166 Z"
                  fill="#ffffff"
                  stroke="#7ca8dc"
                  stroke-width="2.8"
                />
                <!-- Right cloud -->
                <path
                  d="M916 166 C916 156 924 150 932 153 C937 143 952 144 956 154 C966 153 972 159 971 166 Z"
                  fill="#ffffff"
                  stroke="#7ca8dc"
                  stroke-width="2.8"
                />
              </g>

              <!-- Scattered Stars -->
              <g filter="url(#crayon-rough)">
                <!-- Yellow top-left star -->
                <polygon points="290,58 296,73 312,74 300,84 304,100 290,91 276,100 280,84 268,74 284,73" fill="#fdd85d" stroke="#e2a829" stroke-width="2.5" />
                <!-- Pink top-right star -->
                <polygon points="722,60 728,74 742,75 731,84 734,98 722,90 710,98 713,84 702,75 716,74" fill="#f48fb1" stroke="#d85b86" stroke-width="2.5" />
                <!-- Blue mid-left star -->
                <polygon points="150,276 156,291 172,292 160,302 164,318 150,309 136,318 140,302 128,292 144,291" fill="#7fc8f0" stroke="#4a82d1" stroke-width="2.5" />
                <!-- Green mid-right star -->
                <polygon points="852,302 858,317 874,318 862,328 866,344 852,335 838,344 842,328 830,318 846,317" fill="#9be26f" stroke="#52b755" stroke-width="2.5" />
                <!-- Orange lower-left star -->
                <polygon points="154,446 159,459 172,460 162,468 165,481 154,473 143,481 146,468 136,460 149,459" fill="#f5a242" stroke="#cc7219" stroke-width="2.5" />
                <!-- Purple lower-right star -->
                <polygon points="830,438 835,450 848,451 838,459 841,472 830,464 819,472 822,459 812,451 825,450" fill="#be9be8" stroke="#7f4cc9" stroke-width="2.5" />
              </g>

              <!-- Bottom-right Gold A+ Great Job Seal -->
              <g filter="url(#crayon-rough)">
                <circle cx="882" cy="536" r="50" fill="#fdd864" stroke="#ebb234" stroke-width="4" />
                <circle cx="882" cy="536" r="42" fill="none" stroke="#e6a828" stroke-width="1.5" />
                <text
                  x="882"
                  y="534"
                  text-anchor="middle"
                  transform="rotate(-8 882 534)"
                  fill="#7c4d10"
                  font-family="Comic Sans MS, Chalkboard SE, cursive, sans-serif"
                  font-size="28"
                  font-weight="800"
                >A+</text>
                <text
                  x="882"
                  y="557"
                  text-anchor="middle"
                  transform="rotate(-6 882 557)"
                  fill="#7c4d10"
                  font-family="Comic Sans MS, Chalkboard SE, cursive, sans-serif"
                  font-size="13"
                  font-weight="700"
                >Great job!</text>
              </g>

              <!-- Bottom Zig-Zag Green Grass -->
              <polyline
                filter="url(#crayon-rough)"
                fill="none"
                stroke="#52b755"
                stroke-width="3.8"
                stroke-linejoin="round"
                points="56,658 64,630 72,658 80,626 88,658 96,632 104,658 112,625 120,658 128,632 136,658 144,626 152,658 160,632 168,658 176,626 184,658 192,630 200,658 208,625 216,658 224,630 232,658 240,625 248,658 256,632 264,658 272,626 280,658 288,632 296,658 304,625 312,658 320,630 328,658 336,626 344,658 352,632 360,658 368,626 376,658 384,630 392,658 400,626 408,658 416,632 424,658 432,625 440,658 448,632 456,658 464,626 472,658 480,630 488,658 496,625 504,658 512,632 520,658 528,626 536,658 544,630 552,658 560,626 568,658 576,632 584,658 592,625 600,658 608,632 616,658 624,626 632,658 640,630 648,658 656,626 664,658 672,632 680,658 688,625 696,658 704,630 712,658 720,626 728,658 736,632 744,658 752,625 760,658 768,630 776,658 784,626 792,658 800,632 808,658 816,625 824,658 832,632 840,658 848,626 856,658 864,630 872,658 880,626 888,658 896,632 904,658 912,625 920,658 928,630 936,658 944,628 948,658"
              />

              <!-- Flower 1 (Pink, far left) -->
              <g filter="url(#crayon-rough)">
                <line x1="106" y1="600" x2="106" y2="656" stroke="#52b755" stroke-width="4" />
                <ellipse cx="95" cy="634" rx="10" ry="5" transform="rotate(-25 95 634)" fill="#7ed968" stroke="#52b755" stroke-width="2" />
                <circle cx="106" cy="566" r="10" fill="#f497b8" stroke="#6c4d5b" stroke-width="2" />
                <circle cx="120" cy="576" r="10" fill="#f497b8" stroke="#6c4d5b" stroke-width="2" />
                <circle cx="115" cy="591" r="10" fill="#f497b8" stroke="#6c4d5b" stroke-width="2" />
                <circle cx="97" cy="591" r="10" fill="#f497b8" stroke="#6c4d5b" stroke-width="2" />
                <circle cx="92" cy="576" r="10" fill="#f497b8" stroke="#6c4d5b" stroke-width="2" />
                <circle cx="106" cy="580" r="8" fill="#fdd85d" stroke="#d49d2a" stroke-width="2" />
              </g>

              <!-- Flower 2 (Orange, left near Date) -->
              <g filter="url(#crayon-rough)">
                <path d="M188 634 Q205 604 228 628 Q248 648 268 608" fill="none" stroke="#9b63d6" stroke-width="3.5" stroke-linecap="round" />
                <line x1="232" y1="556" x2="232" y2="656" stroke="#52b755" stroke-width="4.5" />
                <ellipse cx="220" cy="616" rx="11" ry="5.5" transform="rotate(-25 220 616)" fill="#7ed968" stroke="#52b755" stroke-width="2" />
                <circle cx="232" cy="518" r="11" fill="#f6aa47" stroke="#7d5324" stroke-width="2" />
                <circle cx="247" cy="528" r="11" fill="#f6aa47" stroke="#7d5324" stroke-width="2" />
                <circle cx="242" cy="544" r="11" fill="#f6aa47" stroke="#7d5324" stroke-width="2" />
                <circle cx="222" cy="544" r="11" fill="#f6aa47" stroke="#7d5324" stroke-width="2" />
                <circle cx="217" cy="528" r="11" fill="#f6aa47" stroke="#7d5324" stroke-width="2" />
                <circle cx="232" cy="532" r="9" fill="#fdd85d" stroke="#d49d2a" stroke-width="2" />
              </g>

              <!-- Flower 3 (Purple, right near Instructor signature) -->
              <g filter="url(#crayon-rough)">
                <path d="M726 628 Q748 596 768 624 Q786 648 806 608" fill="none" stroke="#f28ab2" stroke-width="3.5" stroke-linecap="round" />
                <line x1="792" y1="588" x2="792" y2="656" stroke="#52b755" stroke-width="4" />
                <ellipse cx="803" cy="624" rx="10" ry="5" transform="rotate(25 803 624)" fill="#7ed968" stroke="#52b755" stroke-width="2" />
                <circle cx="792" cy="552" r="10" fill="#b48de6" stroke="#5b467a" stroke-width="2" />
                <circle cx="806" cy="562" r="10" fill="#b48de6" stroke="#5b467a" stroke-width="2" />
                <circle cx="801" cy="577" r="10" fill="#b48de6" stroke="#5b467a" stroke-width="2" />
                <circle cx="783" cy="577" r="10" fill="#b48de6" stroke="#5b467a" stroke-width="2" />
                <circle cx="778" cy="562" r="10" fill="#b48de6" stroke="#5b467a" stroke-width="2" />
                <circle cx="792" cy="566" r="8" fill="#fdd85d" stroke="#d49d2a" stroke-width="2" />
              </g>

              <!-- Flower 4 (Blue, far right) -->
              <g filter="url(#crayon-rough)">
                <line x1="944" y1="606" x2="944" y2="656" stroke="#52b755" stroke-width="4" />
                <circle cx="944" cy="572" r="9.5" fill="#82c9f0" stroke="#456f8c" stroke-width="2" />
                <circle cx="957" cy="582" r="9.5" fill="#82c9f0" stroke="#456f8c" stroke-width="2" />
                <circle cx="952" cy="596" r="9.5" fill="#82c9f0" stroke="#456f8c" stroke-width="2" />
                <circle cx="936" cy="596" r="9.5" fill="#82c9f0" stroke="#456f8c" stroke-width="2" />
                <circle cx="931" cy="582" r="9.5" fill="#82c9f0" stroke="#456f8c" stroke-width="2" />
                <circle cx="944" cy="586" r="7.5" fill="#fdd85d" stroke="#d49d2a" stroke-width="2" />
              </g>
            </svg>

            <!-- Certificate Text Content -->
            <div class="crayon-cert-content">
              <div>
                <h2 class="crayon-title">${titleLetters}</h2>
                <p class="crayon-subtitle">This certificate proudly goes to</p>
              </div>

              <div class="crayon-name-wrap">
                <div class="crayon-student-name">${escapeHtml(appState.student.name)}</div>
                <svg class="crayon-wavy-underline" viewBox="0 0 360 16" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    d="M4 9 Q28 2 52 9 T100 9 T148 9 T196 9 T244 9 T292 9 T340 9 T356 8"
                    fill="none"
                    stroke="#4a82d1"
                    stroke-width="3.5"
                    stroke-linecap="round"
                  />
                </svg>
              </div>

              <div>
                <p class="crayon-connector">for completing the course</p>
                <p class="crayon-course-title">Microservices and Distributed Systems</p>
              </div>

              <p class="crayon-body-copy">
                Congratulations! You went from one giant monolith to lots of tiny services, learned how they find and talk to each other, and survived the wild world of distributed systems. We're so proud of you!
              </p>

              <div class="crayon-sig-row">
                <div class="crayon-sig-block">
                  <div class="crayon-sig-value">${escapeHtml(savedDate)}</div>
                  <div class="crayon-sig-line"></div>
                  <span class="crayon-sig-label">Date</span>
                </div>
                <div class="crayon-sig-block">
                  <div class="crayon-sig-value crayon-sig-cursive">Prof. Maria Santos</div>
                  <div class="crayon-sig-line"></div>
                  <span class="crayon-sig-label">Instructor's signature</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      const printBtn = document.getElementById("print-cert-btn");
      if (printBtn) {
        printBtn.addEventListener("click", () => window.print());
      }
    } else {
      const remainingMods = stats.totalModules - stats.modulesDone;
      const remainingActs = stats.totalActivities - stats.activitiesDone;
      certContainer.innerHTML = `
        <div class="card certificate-locked">
          <p class="eyebrow">Certificate of Completion — Locked (${stats.overallPct}%)</p>
          <h2>Reach 100% to Unlock Your Certificate</h2>
          <p class="muted">
            Remaining: <strong>${remainingMods}</strong> module${remainingMods === 1 ? "" : "s"} to mark complete and
            <strong>${remainingActs}</strong> activit${remainingActs === 1 ? "y" : "ies"} to finish.
          </p>
          <div class="header-actions" style="justify-content: center; margin-top: 1rem;">
            ${remainingMods > 0 ? `<button type="button" class="btn btn-outline" data-goto="dashboard">Complete Modules</button>` : ""}
            ${remainingActs > 0 ? `<button type="button" class="btn btn-primary" data-goto="activities">Continue Activities</button>` : ""}
          </div>
        </div>
      `;
    }
  }

  // ==========================================================================
  // ACTIVITIES RENDERERS & CONTROLLERS
  // ==========================================================================
  function renderActivityTabs() {
    const tabsEl = document.getElementById("activity-tabs");
    tabsEl.innerHTML = ACTIVITIES.map((act) => {
      const active = appState.activeActivity === act.id;
      const sc = appState.progress.scores[act.id];
      const badgeText = sc.best !== null ? `${sc.best}%` : "New";
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${active ? "true" : "false"}"
          class="activity-tab ${active ? "active" : ""}"
          data-activity-tab="${act.id}"
        >
          <span>${escapeHtml(act.shortLabel)}</span>
          <span class="pill">${badgeText}</span>
        </button>
      `;
    }).join("");
  }

  function renderActiveActivity() {
    const ws = document.getElementById("activity-workspace");
    switch (appState.activeActivity) {
      case "quiz":
        renderQuizActivity(ws);
        break;
      case "architecture":
        renderArchitectureActivity(ws);
        break;
      case "matching":
        renderMatchingActivity(ws);
        break;
      case "discovery":
        renderDiscoveryActivity(ws);
        break;
      case "communication":
        renderCommunicationActivity(ws);
        break;
      case "distributed":
        renderDistributedActivity(ws);
        break;
      default:
        renderQuizActivity(ws);
    }
  }

  // --------------------------------------------------------------------------
  // ACTIVITY 1: 10-QUESTION QUIZ
  // --------------------------------------------------------------------------
  function renderQuizActivity(container) {
    const rt = appState.runtime.quiz;
    const answeredCount = Object.keys(rt.answers).length;
    let correctCount = 0;
    QUIZ_QUESTIONS.forEach((q, idx) => {
      if (rt.answers[idx] === q.correctIndex) correctCount++;
    });

    const allDone = answeredCount === QUIZ_QUESTIONS.length;
    const pct = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <h2>1. Microservices &amp; Distributed Systems Quiz</h2>
          <p>Select the best answer for all 10 questions. Instant feedback appears after each choice.</p>
        </div>
        <div class="activity-controls">
          <span class="pill pill-accent">Answered: ${answeredCount} / ${QUIZ_QUESTIONS.length}</span>
          <button type="button" class="btn btn-outline btn-sm" id="quiz-retry-btn">Retry Quiz</button>
        </div>
      </div>

      ${
        allDone
          ? `<div class="score-banner">
              <strong>Quiz Complete! Final Score: ${correctCount} / ${QUIZ_QUESTIONS.length} (${pct}%)</strong>
              <button type="button" class="btn btn-primary btn-sm" id="quiz-retry-banner-btn">Retry for Higher Score</button>
            </div>`
          : ""
      }

      <div class="question-list">
        ${QUIZ_QUESTIONS.map((q, qIdx) => {
          const picked = rt.answers[qIdx];
          const isAnswered = typeof picked === "number";
          const isCorrect = picked === q.correctIndex;
          return `
            <div class="question-card">
              <div class="question-meta">
                <span class="pill">${escapeHtml(q.topic)}</span>
                <span class="muted" style="font-size:0.82rem;">Question ${qIdx + 1} of ${QUIZ_QUESTIONS.length}</span>
              </div>
              <p class="question-title">${escapeHtml(q.question)}</p>
              <div class="options-stack">
                ${q.options
                  .map((opt, oIdx) => {
                    let cls = "choice-btn";
                    if (isAnswered) {
                      if (oIdx === q.correctIndex) cls += " is-correct";
                      else if (oIdx === picked) cls += " is-wrong";
                    }
                    return `
                      <button
                        type="button"
                        class="${cls}"
                        data-quiz-q="${qIdx}"
                        data-quiz-opt="${oIdx}"
                        ${isAnswered ? "disabled" : ""}
                      >
                        <strong>${String.fromCharCode(65 + oIdx)}.</strong>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
              ${
                isAnswered
                  ? `<div class="feedback-box ${isCorrect ? "correct" : "wrong"}">
                      <strong>${isCorrect ? "Correct!" : "Not quite."}</strong> ${escapeHtml(q.explanation)}
                    </div>`
                  : ""
              }
            </div>
          `;
        }).join("")}
      </div>
    `;

    container.querySelectorAll("[data-quiz-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.getAttribute("data-quiz-q"));
        const oIdx = Number(btn.getAttribute("data-quiz-opt"));
        if (typeof rt.answers[qIdx] === "number") return;
        rt.answers[qIdx] = oIdx;

        const nowAnswered = Object.keys(rt.answers).length;
        if (nowAnswered === QUIZ_QUESTIONS.length && !rt.saved) {
          let scoreCount = 0;
          QUIZ_QUESTIONS.forEach((item, i) => {
            if (rt.answers[i] === item.correctIndex) scoreCount++;
          });
          rt.saved = true;
          recordActivityScore("quiz", (scoreCount / QUIZ_QUESTIONS.length) * 100);
        }
        renderQuizActivity(container);
      });
    });

    const resetHandler = () => {
      appState.runtime.quiz = { answers: {}, saved: false };
      renderQuizActivity(container);
    };
    const retryBtn = document.getElementById("quiz-retry-btn");
    const retryBannerBtn = document.getElementById("quiz-retry-banner-btn");
    if (retryBtn) retryBtn.addEventListener("click", resetHandler);
    if (retryBannerBtn) retryBannerBtn.addEventListener("click", resetHandler);
  }

  // --------------------------------------------------------------------------
  // ACTIVITY 2: MONOLITH OR MICROSERVICES?
  // --------------------------------------------------------------------------
  function renderArchitectureActivity(container) {
    const rt = appState.runtime.architecture;
    const answeredCount = Object.keys(rt.answers).length;
    let correctCount = 0;
    ARCH_SCENARIOS.forEach((sc) => {
      if (rt.answers[sc.id] === sc.answer) correctCount++;
    });
    const allDone = answeredCount === ARCH_SCENARIOS.length;
    const pct = Math.round((correctCount / ARCH_SCENARIOS.length) * 100);

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <h2>2. Monolith or Microservices?</h2>
          <p>Evaluate each real-world scenario and choose the architecture that fits best.</p>
        </div>
        <div class="activity-controls">
          <span class="pill pill-accent">Completed: ${answeredCount} / ${ARCH_SCENARIOS.length}</span>
          <button type="button" class="btn btn-outline btn-sm" id="arch-retry-btn">Retry Scenarios</button>
        </div>
      </div>

      ${
        allDone
          ? `<div class="score-banner">
              <strong>Scenarios Complete! Score: ${correctCount} / ${ARCH_SCENARIOS.length} (${pct}%)</strong>
              <button type="button" class="btn btn-primary btn-sm" id="arch-retry-banner-btn">Retry</button>
            </div>`
          : ""
      }

      <div class="question-list">
        ${ARCH_SCENARIOS.map((sc, idx) => {
          const picked = rt.answers[sc.id];
          const isAnswered = Boolean(picked);
          const isCorrect = picked === sc.answer;
          return `
            <div class="question-card">
              <div class="question-meta">
                <span class="pill">Scenario ${idx + 1}</span>
                ${
                  isAnswered
                    ? `<span class="pill ${isCorrect ? "pill-success" : "pill-danger"}">${isCorrect ? "Optimal Choice" : "Suboptimal"}</span>`
                    : ""
                }
              </div>
              <p class="question-title">${escapeHtml(sc.title)}</p>
              <p style="margin: 0 0 0.9rem; color: var(--text-muted);">${escapeHtml(sc.scenario)}</p>
              <div class="options-grid">
                <button
                  type="button"
                  class="choice-btn ${isAnswered && sc.answer === "monolith" ? "is-correct" : ""} ${isAnswered && picked === "monolith" && sc.answer !== "monolith" ? "is-wrong" : ""}"
                  data-arch-id="${sc.id}"
                  data-arch-choice="monolith"
                  ${isAnswered ? "disabled" : ""}
                >
                  <strong>Monolith</strong>
                </button>
                <button
                  type="button"
                  class="choice-btn ${isAnswered && sc.answer === "microservices" ? "is-correct" : ""} ${isAnswered && picked === "microservices" && sc.answer !== "microservices" ? "is-wrong" : ""}"
                  data-arch-id="${sc.id}"
                  data-arch-choice="microservices"
                  ${isAnswered ? "disabled" : ""}
                >
                  <strong>Microservices</strong>
                </button>
              </div>
              ${
                isAnswered
                  ? `<div class="feedback-box ${isCorrect ? "correct" : "wrong"}">
                      <strong>Recommended: ${sc.answer === "monolith" ? "Monolith" : "Microservices"}.</strong> ${escapeHtml(sc.reason)}
                    </div>`
                  : ""
              }
            </div>
          `;
        }).join("")}
      </div>
    `;

    container.querySelectorAll("[data-arch-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-arch-id");
        const choice = btn.getAttribute("data-arch-choice");
        if (rt.answers[id]) return;
        rt.answers[id] = choice;

        if (Object.keys(rt.answers).length === ARCH_SCENARIOS.length && !rt.saved) {
          let right = 0;
          ARCH_SCENARIOS.forEach((item) => {
            if (rt.answers[item.id] === item.answer) right++;
          });
          rt.saved = true;
          recordActivityScore("architecture", (right / ARCH_SCENARIOS.length) * 100);
        }
        renderArchitectureActivity(container);
      });
    });

    const reset = () => {
      appState.runtime.architecture = { answers: {}, saved: false };
      renderArchitectureActivity(container);
    };
    const r1 = document.getElementById("arch-retry-btn");
    const r2 = document.getElementById("arch-retry-banner-btn");
    if (r1) r1.addEventListener("click", reset);
    if (r2) r2.addEventListener("click", reset);
  }

  // --------------------------------------------------------------------------
  // ACTIVITY 3: DRAG-AND-DROP MATCHING (WITH KEYBOARD/CLICK SUPPORT)
  // --------------------------------------------------------------------------
  function renderMatchingActivity(container) {
    const rt = appState.runtime.matching;
    const placedValues = Object.values(rt.placements);
    const placedCount = placedValues.length;
    const allPlaced = placedCount === MATCHING_ITEMS.length;

    let correctCount = 0;
    if (rt.checked) {
      MATCHING_ITEMS.forEach((item) => {
        if (rt.placements[item.id] === item.id) correctCount++;
      });
    }
    const pct = Math.round((correctCount / MATCHING_ITEMS.length) * 100);

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <h2>3. Drag-and-Drop Term Matching</h2>
          <p>Drag each term chip onto its matching definition—or click/select a term and click a definition slot (keyboard &amp; mobile friendly).</p>
        </div>
        <div class="activity-controls">
          <span class="pill pill-accent">Placed: ${placedCount} / ${MATCHING_ITEMS.length}</span>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            id="match-check-btn"
            ${!allPlaced || rt.checked ? "disabled" : ""}
          >
            Check Matches
          </button>
          <button type="button" class="btn btn-outline btn-sm" id="match-retry-btn">
            Reset / Shuffle
          </button>
        </div>
      </div>

      ${
        rt.checked
          ? `<div class="score-banner">
              <strong>Matching Result: ${correctCount} / ${MATCHING_ITEMS.length} (${pct}%)</strong>
              <button type="button" class="btn btn-primary btn-sm" id="match-retry-banner-btn">Try Again</button>
            </div>`
          : ""
      }

      <div class="matching-layout">
        <div class="term-bank">
          <h3>Term Bank</h3>
          <p class="muted" style="margin:0; font-size:0.84rem;">
            ${rt.selectedTerm ? "Now click a slot on the right to place the selected term." : "Drag a term or click to select."}
          </p>
          <div class="term-list">
            ${rt.shuffledTerms
              .map((item) => {
                const isUsed = placedValues.includes(item.id);
                const isSelected = rt.selectedTerm === item.id;
                return `
                  <button
                    type="button"
                    class="term-chip ${isUsed ? "used" : ""} ${isSelected ? "selected" : ""}"
                    draggable="${rt.checked ? "false" : "true"}"
                    data-term-chip="${item.id}"
                    ${rt.checked ? "disabled" : ""}
                    aria-pressed="${isSelected ? "true" : "false"}"
                  >
                    <span>${escapeHtml(item.term)}</span>
                    <span aria-hidden="true">${isUsed ? "✓" : "⠿"}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="drop-list">
          ${MATCHING_ITEMS.map((defItem) => {
            const placedId = rt.placements[defItem.id];
            const placedObj = MATCHING_ITEMS.find((t) => t.id === placedId);
            const isCorrect = rt.checked && placedId === defItem.id;
            const isWrong = rt.checked && placedId !== defItem.id;

            return `
              <div class="match-row ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}">
                <div>
                  <p style="margin:0; font-size:0.93rem;">${escapeHtml(defItem.definition)}</p>
                  ${
                    isWrong
                      ? `<p style="margin:0.35rem 0 0; font-size:0.82rem; color: var(--danger); font-weight:600;">
                          Correct term: ${escapeHtml(defItem.term)}
                        </p>`
                      : ""
                  }
                </div>
                <div
                  class="drop-zone ${placedObj ? "filled" : ""}"
                  role="button"
                  tabindex="0"
                  data-drop-def="${defItem.id}"
                  aria-label="Drop slot for definition: ${escapeHtml(defItem.definition)}${placedObj ? `. Currently placed: ${escapeHtml(placedObj.term)}` : ". Empty"}"
                >
                  <span>${placedObj ? escapeHtml(placedObj.term) : "Drop or click here"}</span>
                  ${
                    placedObj && !rt.checked
                      ? `<button type="button" class="clear-chip-btn" data-clear-def="${defItem.id}" aria-label="Remove ${escapeHtml(placedObj.term)}">×</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    function assignTermToDef(termId, defId) {
      if (rt.checked || !termId) return;
      // Remove term from any previous slot so each term is placed once
      Object.keys(rt.placements).forEach((k) => {
        if (rt.placements[k] === termId) {
          delete rt.placements[k];
        }
      });
      rt.placements[defId] = termId;
      rt.selectedTerm = null;
      renderMatchingActivity(container);
    }

    container.querySelectorAll("[data-term-chip]").forEach((chip) => {
      const termId = chip.getAttribute("data-term-chip");
      chip.addEventListener("click", () => {
        if (rt.checked) return;
        rt.selectedTerm = rt.selectedTerm === termId ? null : termId;
        renderMatchingActivity(container);
      });
      chip.addEventListener("dragstart", (e) => {
        if (rt.checked) return;
        e.dataTransfer.setData("text/plain", termId);
        e.dataTransfer.effectAllowed = "move";
      });
    });

    container.querySelectorAll("[data-drop-def]").forEach((zone) => {
      const defId = zone.getAttribute("data-drop-def");

      zone.addEventListener("dragover", (e) => {
        if (rt.checked) return;
        e.preventDefault();
        zone.classList.add("drag-over");
      });

      zone.addEventListener("dragleave", () => {
        zone.classList.remove("drag-over");
      });

      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("drag-over");
        const termId = e.dataTransfer.getData("text/plain");
        if (termId) assignTermToDef(termId, defId);
      });

      zone.addEventListener("click", () => {
        if (rt.checked) return;
        if (rt.selectedTerm) {
          assignTermToDef(rt.selectedTerm, defId);
        }
      });

      zone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (rt.selectedTerm && !rt.checked) {
            assignTermToDef(rt.selectedTerm, defId);
          }
        }
      });
    });

    container.querySelectorAll("[data-clear-def]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (rt.checked) return;
        const defId = btn.getAttribute("data-clear-def");
        delete rt.placements[defId];
        renderMatchingActivity(container);
      });
    });

    const checkBtn = document.getElementById("match-check-btn");
    if (checkBtn) {
      checkBtn.addEventListener("click", () => {
        if (!allPlaced || rt.checked) return;
        rt.checked = true;
        if (!rt.saved) {
          let right = 0;
          MATCHING_ITEMS.forEach((item) => {
            if (rt.placements[item.id] === item.id) right++;
          });
          rt.saved = true;
          recordActivityScore("matching", (right / MATCHING_ITEMS.length) * 100);
        }
        renderMatchingActivity(container);
      });
    }

    const reset = () => {
      appState.runtime.matching = {
        shuffledTerms: shuffleArray(MATCHING_ITEMS),
        placements: {},
        selectedTerm: null,
        checked: false,
        saved: false
      };
      renderMatchingActivity(container);
    };
    const r1 = document.getElementById("match-retry-btn");
    const r2 = document.getElementById("match-retry-banner-btn");
    if (r1) r1.addEventListener("click", reset);
    if (r2) r2.addEventListener("click", reset);
  }

  // --------------------------------------------------------------------------
  // ACTIVITY 4: SERVICE DISCOVERY SIMULATOR
  // --------------------------------------------------------------------------
  function renderDiscoveryActivity(container) {
    const rt = appState.runtime.discovery;
    const isClientMode = rt.mode === "client";
    const answeredCount = Object.keys(rt.answers).length;
    let correctCount = 0;
    DISCOVERY_QUESTIONS.forEach((q, idx) => {
      if (rt.answers[idx] === q.correctIndex) correctCount++;
    });
    const allDone = answeredCount === DISCOVERY_QUESTIONS.length;
    const pct = Math.round((correctCount / DISCOVERY_QUESTIONS.length) * 100);

    const upCount = rt.instances.filter((i) => i.status === "UP").length;
    const crashedCount = rt.instances.filter((i) => i.status === "CRASHED").length;

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <h2>4. Service Discovery Simulator</h2>
          <p>Experiment with registering, crashing, and looking up live instances, compare Client-Side vs. Server-Side discovery, then answer the 4 verification checks.</p>
        </div>
        <div class="activity-controls">
          <span class="pill pill-accent">Checks: ${answeredCount} / ${DISCOVERY_QUESTIONS.length}</span>
          <button type="button" class="btn btn-outline btn-sm" id="sim-reset-btn">Reset Simulator &amp; Checks</button>
        </div>
      </div>

      <!-- Simulator Controls -->
      <div class="sim-toolbar">
        <div class="mode-toggle" role="group" aria-label="Discovery pattern mode">
          <button type="button" class="mode-btn ${isClientMode ? "active" : ""}" data-sim-mode="client">
            Client-Side Discovery
          </button>
          <button type="button" class="mode-btn ${!isClientMode ? "active" : ""}" data-sim-mode="server">
            Server-Side Discovery
          </button>
        </div>

        <div class="activity-controls">
          <button type="button" class="btn btn-secondary btn-sm" id="sim-register-btn">+ Register Instance</button>
          <button type="button" class="btn btn-primary btn-sm" id="sim-lookup-btn">Send Lookup &amp; Request</button>
          <button type="button" class="btn btn-outline btn-sm" id="sim-evict-btn" ${crashedCount === 0 ? "disabled" : ""}>
            Run Heartbeat Sweep (${crashedCount})
          </button>
        </div>
      </div>

      <!-- Visual Flow + Live Registry -->
      <div class="sim-stage">
        <div class="sim-diagram">
          <h3>Live Request Path (${isClientMode ? "Client-Side" : "Server-Side"})</h3>
          <div class="sim-flow-nodes">
            <div class="sim-node ${rt.lastTrace.activeNode === "client" ? "highlight" : ""}">
              <span>1. Caller / Client Service</span>
              <span class="pill">${isClientMode ? "Queries Registry" : "Calls Gateway"}</span>
            </div>
            <div class="sim-arrow">↓</div>
            ${
              isClientMode
                ? `
                  <div class="sim-node ${rt.lastTrace.activeNode === "registry" ? "highlight" : ""}">
                    <span>2. Service Registry</span>
                    <span class="pill">${rt.instances.length} listed</span>
                  </div>
                  <div class="sim-arrow">↓ Client picks instance directly</div>
                `
                : `
                  <div class="sim-node ${rt.lastTrace.activeNode === "lb" ? "highlight" : ""}">
                    <span>2. Load Balancer / API Gateway</span>
                    <span class="pill">Queries Registry</span>
                  </div>
                  <div class="sim-arrow">↓ LB routes to target</div>
                `
            }
            <div class="sim-node ${rt.lastTrace.activeNode === "instance" ? "highlight" : ""}">
              <span>3. Target <code>order-service</code> Instance</span>
              <span class="pill ${upCount > 0 ? "pill-success" : "pill-danger"}">${upCount} UP</span>
            </div>
          </div>
          <p style="margin:0.35rem 0 0; font-size:0.84rem; color:#bae6fd;">
            <strong>Last trace:</strong> ${escapeHtml(rt.lastTrace.message)}
          </p>
        </div>

        <div class="sim-registry-panel">
          <h3>Service Registry Table (<code>order-service</code>)</h3>
          <div class="instance-list">
            ${
              rt.instances.length === 0
                ? `<p class="muted" style="margin:0.5rem 0;">Registry is empty! Click "+ Register Instance" to bring a service online.</p>`
                : rt.instances
                    .map(
                      (inst) => `
                  <div class="instance-row ${inst.status === "CRASHED" ? "crashed" : ""}">
                    <div>
                      <strong>${escapeHtml(inst.name)}</strong>
                      <span class="muted"> (${escapeHtml(inst.address)})</span>
                    </div>
                    <div class="activity-controls">
                      <span class="pill ${inst.status === "UP" ? "pill-success" : "pill-danger"}">
                        ${inst.status === "UP" ? "UP (Heartbeat OK)" : "CRASHED (Stale!)"}
                      </span>
                      ${
                        inst.status === "UP"
                          ? `<button type="button" class="btn btn-outline btn-sm" data-crash-inst="${inst.id}">Crash</button>`
                          : ""
                      }
                      <button type="button" class="btn btn-ghost btn-sm" data-dereg-inst="${inst.id}">Deregister</button>
                    </div>
                  </div>
                `
                    )
                    .join("")
            }
          </div>
        </div>
      </div>

      <!-- Event Log -->
      <div class="sim-log" aria-label="Simulator event log">
        ${rt.logs.map((line) => `<div class="sim-log-line">${escapeHtml(line)}</div>`).join("")}
      </div>

      <!-- Client-Side vs Server-Side Comparison -->
      <div class="compare-grid">
        <div class="compare-box">
          <h4>Client-Side Discovery</h4>
          <p style="margin:0;">
            The caller queries the Service Registry, caches the instance list, and runs load-balancing (e.g., round-robin) in-process.
            <strong>Pro:</strong> Fewer network hops. <strong>Con:</strong> Every client language needs discovery/retry libraries.
          </p>
        </div>
        <div class="compare-box">
          <h4>Server-Side Discovery</h4>
          <p style="margin:0;">
            The caller sends requests to a static Load Balancer/Gateway address, which queries the Registry and forwards the call.
            <strong>Pro:</strong> Language-agnostic clients. <strong>Con:</strong> Extra network hop through the load balancer.
          </p>
        </div>
      </div>

      <!-- Verification Checks -->
      ${
        allDone
          ? `<div class="score-banner">
              <strong>Simulator Checks Complete! Score: ${correctCount} / ${DISCOVERY_QUESTIONS.length} (${pct}%)</strong>
              <button type="button" class="btn btn-primary btn-sm" id="sim-retry-banner-btn">Retry Checks</button>
            </div>`
          : ""
      }

      <div class="question-list">
        ${DISCOVERY_QUESTIONS.map((q, qIdx) => {
          const picked = rt.answers[qIdx];
          const isAnswered = typeof picked === "number";
          const isCorrect = picked === q.correctIndex;
          return `
            <div class="question-card">
              <div class="question-meta">
                <span class="pill">Check ${qIdx + 1} of ${DISCOVERY_QUESTIONS.length}</span>
              </div>
              <p class="question-title">${escapeHtml(q.question)}</p>
              <div class="options-stack">
                ${q.options
                  .map((opt, oIdx) => {
                    let cls = "choice-btn";
                    if (isAnswered) {
                      if (oIdx === q.correctIndex) cls += " is-correct";
                      else if (oIdx === picked) cls += " is-wrong";
                    }
                    return `
                      <button
                        type="button"
                        class="${cls}"
                        data-sim-q="${qIdx}"
                        data-sim-opt="${oIdx}"
                        ${isAnswered ? "disabled" : ""}
                      >
                        <strong>${String.fromCharCode(65 + oIdx)}.</strong>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
              ${
                isAnswered
                  ? `<div class="feedback-box ${isCorrect ? "correct" : "wrong"}">
                      <strong>${isCorrect ? "Correct!" : "Review the simulator above:"}</strong> ${escapeHtml(q.explanation)}
                    </div>`
                  : ""
              }
            </div>
          `;
        }).join("")}
      </div>
    `;

    function addLog(msg) {
      rt.logs.unshift(msg);
      if (rt.logs.length > 14) rt.logs.pop();
    }

    container.querySelectorAll("[data-sim-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-sim-mode");
        if (rt.mode !== mode) {
          rt.mode = mode;
          rt.observed.switched = true;
          addLog(`[Config] Switched to ${mode === "client" ? "Client-Side" : "Server-Side"} Discovery.`);
          rt.lastTrace = {
            activeNode: mode === "client" ? "registry" : "lb",
            message: `Switched to ${mode === "client" ? "Client-Side" : "Server-Side"} Discovery mode.`
          };
          renderDiscoveryActivity(container);
        }
      });
    });

    const regBtn = document.getElementById("sim-register-btn");
    if (regBtn) {
      regBtn.addEventListener("click", () => {
        const num = rt.nextNum++;
        const inst = {
          id: "inst-" + num,
          name: "order-service-" + num,
          address: `10.0.1.${10 + num}:8080`,
          status: "UP"
        };
        rt.instances.push(inst);
        rt.observed.registered = true;
        addLog(`[Registry] Registered ${inst.name} at ${inst.address} (Status: UP).`);
        rt.lastTrace = { activeNode: "registry", message: `Registered ${inst.name} (${inst.address}).` };
        renderDiscoveryActivity(container);
      });
    }

    container.querySelectorAll("[data-crash-inst]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-crash-inst");
        const inst = rt.instances.find((i) => i.id === id);
        if (inst && inst.status === "UP") {
          inst.status = "CRASHED";
          rt.observed.crashed = true;
          addLog(`[Chaos] ${inst.name} crashed without deregistering! Stale entry remains until heartbeat sweep.`);
          rt.lastTrace = {
            activeNode: "instance",
            message: `${inst.name} crashed! Registry still lists it until heartbeat TTL expires.`
          };
          renderDiscoveryActivity(container);
        }
      });
    });

    container.querySelectorAll("[data-dereg-inst]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-dereg-inst");
        const inst = rt.instances.find((i) => i.id === id);
        rt.instances = rt.instances.filter((i) => i.id !== id);
        if (inst) {
          addLog(`[Registry] Gracefully deregistered ${inst.name} (${inst.address}).`);
          rt.lastTrace = { activeNode: "registry", message: `Deregistered ${inst.name} cleanly.` };
        }
        renderDiscoveryActivity(container);
      });
    });

    const evictBtn = document.getElementById("sim-evict-btn");
    if (evictBtn) {
      evictBtn.addEventListener("click", () => {
        const crashed = rt.instances.filter((i) => i.status === "CRASHED");
        rt.instances = rt.instances.filter((i) => i.status !== "CRASHED");
        if (crashed.length > 0) {
          addLog(`[Registry] Heartbeat TTL expired — evicted ${crashed.map((c) => c.name).join(", ")}.`);
          rt.lastTrace = {
            activeNode: "registry",
            message: `Heartbeat sweep removed ${crashed.length} crashed instance(s).`
          };
        }
        renderDiscoveryActivity(container);
      });
    }

    const lookupBtn = document.getElementById("sim-lookup-btn");
    if (lookupBtn) {
      lookupBtn.addEventListener("click", () => {
        rt.observed.lookup = true;
        const actor = rt.mode === "client" ? "Client" : "LoadBalancer";
        if (rt.instances.length === 0) {
          addLog(`[${actor}] Lookup "order-service" -> 0 instances! Returning 503 Service Unavailable.`);
          rt.lastTrace = {
            activeNode: rt.mode === "client" ? "registry" : "lb",
            message: "503 Service Unavailable — no instances registered."
          };
          renderDiscoveryActivity(container);
          return;
        }

        const idx = rt.rrIndex % rt.instances.length;
        rt.rrIndex += 1;
        const chosen = rt.instances[idx];

        if (chosen.status === "UP") {
          addLog(`[${actor}] Lookup -> routed to ${chosen.name} (${chosen.address}) -> 200 OK.`);
          rt.lastTrace = {
            activeNode: "instance",
            message: `${actor} routed request to ${chosen.name} (${chosen.address}) -> 200 OK.`
          };
        } else {
          const fallback = rt.instances.find((i) => i.status === "UP");
          if (fallback) {
            addLog(
              `[${actor}] Hit stale ${chosen.name} (connection refused) -> retried ${fallback.name} (${fallback.address}) -> 200 OK!`
            );
            rt.lastTrace = {
              activeNode: "instance",
              message: `Hit crashed ${chosen.name}, automatically failed over to ${fallback.name} -> 200 OK.`
            };
          } else {
            addLog(`[${actor}] Hit crashed ${chosen.name} and no UP fallback exists -> 503 Service Unavailable!`);
            rt.lastTrace = {
              activeNode: "instance",
              message: "All registered instances are crashed -> 503 Service Unavailable."
            };
          }
        }
        renderDiscoveryActivity(container);
      });
    }

    container.querySelectorAll("[data-sim-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qIdx = Number(btn.getAttribute("data-sim-q"));
        const oIdx = Number(btn.getAttribute("data-sim-opt"));
        if (typeof rt.answers[qIdx] === "number") return;
        rt.answers[qIdx] = oIdx;

        if (Object.keys(rt.answers).length === DISCOVERY_QUESTIONS.length && !rt.saved) {
          let right = 0;
          DISCOVERY_QUESTIONS.forEach((item, i) => {
            if (rt.answers[i] === item.correctIndex) right++;
          });
          rt.saved = true;
          recordActivityScore("discovery", (right / DISCOVERY_QUESTIONS.length) * 100);
        }
        renderDiscoveryActivity(container);
      });
    });

    const resetAll = () => {
      appState.runtime.discovery = {
        mode: "client",
        instances: [
          { id: "inst-1", name: "order-service-1", address: "10.0.1.11:8080", status: "UP" },
          { id: "inst-2", name: "order-service-2", address: "10.0.1.12:8080", status: "UP" }
        ],
        nextNum: 3,
        rrIndex: 0,
        lastTrace: {
          activeNode: "idle",
          message: "Simulator reset. Ready for lookup."
        },
        logs: [
          "[Registry] Reset to order-service-1 (10.0.1.11:8080) and order-service-2 (10.0.1.12:8080)."
        ],
        observed: { registered: false, crashed: false, lookup: false, switched: false },
        answers: {},
        saved: false
      };
      renderDiscoveryActivity(container);
    };
    const r1 = document.getElementById("sim-reset-btn");
    const r2 = document.getElementById("sim-retry-banner-btn");
    if (r1) r1.addEventListener("click", resetAll);
    if (r2) r2.addEventListener("click", resetAll);
  }

  // --------------------------------------------------------------------------
  // ACTIVITY 5: COMMUNICATION PICKER
  // --------------------------------------------------------------------------
  function renderCommunicationActivity(container) {
    const rt = appState.runtime.communication;
    const answeredCount = Object.keys(rt.answers).length;
    let correctCount = 0;
    COMM_SCENARIOS.forEach((sc) => {
      if (rt.answers[sc.id] === sc.answer) correctCount++;
    });
    const allDone = answeredCount === COMM_SCENARIOS.length;
    const pct = Math.round((correctCount / COMM_SCENARIOS.length) * 100);

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <h2>5. Communication Picker (Sync vs. Async)</h2>
          <p>For each system interaction, decide whether Synchronous (REST / gRPC) or Asynchronous (Message Queue / Event Bus) is the right fit.</p>
        </div>
        <div class="activity-controls">
          <span class="pill pill-accent">Completed: ${answeredCount} / ${COMM_SCENARIOS.length}</span>
          <button type="button" class="btn btn-outline btn-sm" id="comm-retry-btn">Retry</button>
        </div>
      </div>

      ${
        allDone
          ? `<div class="score-banner">
              <strong>Communication Picker Complete! Score: ${correctCount} / ${COMM_SCENARIOS.length} (${pct}%)</strong>
              <button type="button" class="btn btn-primary btn-sm" id="comm-retry-banner-btn">Retry</button>
            </div>`
          : ""
      }

      <div class="question-list">
        ${COMM_SCENARIOS.map((sc, idx) => {
          const picked = rt.answers[sc.id];
          const isAnswered = Boolean(picked);
          const isCorrect = picked === sc.answer;
          return `
            <div class="question-card">
              <div class="question-meta">
                <span class="pill">Interaction ${idx + 1}</span>
                ${
                  isAnswered
                    ? `<span class="pill ${isCorrect ? "pill-success" : "pill-danger"}">${isCorrect ? "Correct" : "Try Another Approach"}</span>`
                    : ""
                }
              </div>
              <p class="question-title">${escapeHtml(sc.situation)}</p>
              <div class="options-grid">
                <button
                  type="button"
                  class="choice-btn ${isAnswered && sc.answer === "sync" ? "is-correct" : ""} ${isAnswered && picked === "sync" && sc.answer !== "sync" ? "is-wrong" : ""}"
                  data-comm-id="${sc.id}"
                  data-comm-choice="sync"
                  ${isAnswered ? "disabled" : ""}
                >
                  <strong>Synchronous (REST / gRPC)</strong>
                </button>
                <button
                  type="button"
                  class="choice-btn ${isAnswered && sc.answer === "async" ? "is-correct" : ""} ${isAnswered && picked === "async" && sc.answer !== "async" ? "is-wrong" : ""}"
                  data-comm-id="${sc.id}"
                  data-comm-choice="async"
                  ${isAnswered ? "disabled" : ""}
                >
                  <strong>Asynchronous (Message Queue / Event)</strong>
                </button>
              </div>
              ${
                isAnswered
                  ? `<div class="feedback-box ${isCorrect ? "correct" : "wrong"}">
                      <strong>${isCorrect ? "Great call!" : "Better choice: " + (sc.answer === "sync" ? "Synchronous" : "Asynchronous") + "."}</strong>
                      ${escapeHtml(sc.feedback)}
                    </div>`
                  : ""
              }
            </div>
          `;
        }).join("")}
      </div>
    `;

    container.querySelectorAll("[data-comm-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-comm-id");
        const choice = btn.getAttribute("data-comm-choice");
        if (rt.answers[id]) return;
        rt.answers[id] = choice;

        if (Object.keys(rt.answers).length === COMM_SCENARIOS.length && !rt.saved) {
          let right = 0;
          COMM_SCENARIOS.forEach((item) => {
            if (rt.answers[item.id] === item.answer) right++;
          });
          rt.saved = true;
          recordActivityScore("communication", (right / COMM_SCENARIOS.length) * 100);
        }
        renderCommunicationActivity(container);
      });
    });

    const reset = () => {
      appState.runtime.communication = { answers: {}, saved: false };
      renderCommunicationActivity(container);
    };
    const r1 = document.getElementById("comm-retry-btn");
    const r2 = document.getElementById("comm-retry-banner-btn");
    if (r1) r1.addEventListener("click", reset);
    if (r2) r2.addEventListener("click", reset);
  }

  // --------------------------------------------------------------------------
  // ACTIVITY 6: DISTRIBUTED CHALLENGES (CAP PICK TWO + FAILURE SCENARIOS)
  // --------------------------------------------------------------------------
  function renderDistributedActivity(container) {
    const rt = appState.runtime.distributed;
    const capTotal = CAP_SCENARIOS.length;
    const distTotal = DIST_SCENARIOS.length;
    const totalItems = capTotal + distTotal;

    const checkedCapCount = Object.keys(rt.capChecked).length;
    const answeredDistCount = Object.keys(rt.distAnswers).length;
    const completedCount = checkedCapCount + answeredDistCount;

    let correctCount = 0;
    CAP_SCENARIOS.forEach((c) => {
      if (rt.capChecked[c.id]) {
        const sel = (rt.capSelections[c.id] || []).slice().sort().join("");
        const exp = c.expected.slice().sort().join("");
        if (sel === exp) correctCount++;
      }
    });
    DIST_SCENARIOS.forEach((d) => {
      if (rt.distAnswers[d.id] === d.correctIndex) correctCount++;
    });

    const allDone = completedCount === totalItems;
    const pct = Math.round((correctCount / totalItems) * 100);

    const capLabels = {
      C: "C — Consistency",
      A: "A — Availability",
      P: "P — Partition Tolerance"
    };

    container.innerHTML = `
      <div class="activity-header">
        <div>
          <h2>6. Distributed Challenges &amp; CAP Theorem</h2>
          <p>Part A: Pick Two (C, A, P) for each CAP scenario. Part B: Solve network failure and consistency problems.</p>
        </div>
        <div class="activity-controls">
          <span class="pill pill-accent">Completed: ${completedCount} / ${totalItems}</span>
          <button type="button" class="btn btn-outline btn-sm" id="dist-retry-btn">Retry Challenge</button>
        </div>
      </div>

      ${
        allDone
          ? `<div class="score-banner">
              <strong>Challenge Complete! Score: ${correctCount} / ${totalItems} (${pct}%)</strong>
              <button type="button" class="btn btn-primary btn-sm" id="dist-retry-banner-btn">Retry</button>
            </div>`
          : ""
      }

      <div class="question-list">
        ${CAP_SCENARIOS.map((cap, idx) => {
          const sel = rt.capSelections[cap.id] || [];
          const isChecked = Boolean(rt.capChecked[cap.id]);
          const isCorrect =
            isChecked && sel.slice().sort().join("") === cap.expected.slice().sort().join("");

          return `
            <div class="question-card">
              <div class="question-meta">
                <span class="pill">CAP Pick Two • ${idx + 1} of ${capTotal}</span>
                <span class="muted" style="font-size:0.84rem;">Selected: ${sel.length} / 2</span>
              </div>
              <p class="question-title">${escapeHtml(cap.title)}</p>
              <p style="margin:0 0 0.85rem; color: var(--text-muted);">${escapeHtml(cap.prompt)}</p>

              <div class="cap-triad">
                ${["C", "A", "P"]
                  .map((letter) => {
                    const active = sel.includes(letter);
                    return `
                      <button
                        type="button"
                        class="cap-btn ${active ? "active" : ""}"
                        data-cap-id="${cap.id}"
                        data-cap-letter="${letter}"
                        aria-pressed="${active ? "true" : "false"}"
                        ${isChecked ? "disabled" : ""}
                      >
                        ${capLabels[letter]}
                      </button>
                    `;
                  })
                  .join("")}
              </div>

              ${
                !isChecked
                  ? `<button
                      type="button"
                      class="btn btn-primary btn-sm"
                      data-cap-submit="${cap.id}"
                      ${sel.length !== 2 ? "disabled" : ""}
                    >
                      Check CAP Selection (${sel.length}/2)
                    </button>`
                  : `<div class="feedback-box ${isCorrect ? "correct" : "wrong"}">
                      <strong>${isCorrect ? "Correct (" + cap.expected.join(" + ") + ")!" : "Expected: " + cap.expected.join(" + ") + "."}</strong>
                      ${escapeHtml(cap.reason)}
                    </div>`
              }
            </div>
          `;
        }).join("")}

        ${DIST_SCENARIOS.map((sc, idx) => {
          const picked = rt.distAnswers[sc.id];
          const isAnswered = typeof picked === "number";
          const isCorrect = picked === sc.correctIndex;
          return `
            <div class="question-card">
              <div class="question-meta">
                <span class="pill">Resilience &amp; Consistency • ${idx + 1} of ${distTotal}</span>
              </div>
              <p class="question-title">${escapeHtml(sc.title)}</p>
              <p style="margin:0 0 0.85rem; color: var(--text-muted);">${escapeHtml(sc.prompt)}</p>
              <div class="options-stack">
                ${sc.options
                  .map((opt, oIdx) => {
                    let cls = "choice-btn";
                    if (isAnswered) {
                      if (oIdx === sc.correctIndex) cls += " is-correct";
                      else if (oIdx === picked) cls += " is-wrong";
                    }
                    return `
                      <button
                        type="button"
                        class="${cls}"
                        data-dist-id="${sc.id}"
                        data-dist-opt="${oIdx}"
                        ${isAnswered ? "disabled" : ""}
                      >
                        <strong>${String.fromCharCode(65 + oIdx)}.</strong>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    `;
                  })
                  .join("")}
              </div>
              ${
                isAnswered
                  ? `<div class="feedback-box ${isCorrect ? "correct" : "wrong"}">
                      <strong>${isCorrect ? "Correct!" : "Not quite."}</strong> ${escapeHtml(sc.reason)}
                    </div>`
                  : ""
              }
            </div>
          `;
        }).join("")}
      </div>
    `;

    function maybeSaveDistributedScore() {
      const doneCount = Object.keys(rt.capChecked).length + Object.keys(rt.distAnswers).length;
      if (doneCount === totalItems && !rt.saved) {
        let right = 0;
        CAP_SCENARIOS.forEach((c) => {
          const sel = (rt.capSelections[c.id] || []).slice().sort().join("");
          if (sel === c.expected.slice().sort().join("")) right++;
        });
        DIST_SCENARIOS.forEach((d) => {
          if (rt.distAnswers[d.id] === d.correctIndex) right++;
        });
        rt.saved = true;
        recordActivityScore("distributed", (right / totalItems) * 100);
      }
    }

    container.querySelectorAll("[data-cap-letter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const capId = btn.getAttribute("data-cap-id");
        const letter = btn.getAttribute("data-cap-letter");
        if (rt.capChecked[capId]) return;
        const arr = rt.capSelections[capId] || [];
        const existingIdx = arr.indexOf(letter);
        if (existingIdx !== -1) {
          arr.splice(existingIdx, 1);
        } else {
          if (arr.length >= 2) arr.shift();
          arr.push(letter);
        }
        rt.capSelections[capId] = arr;
        renderDistributedActivity(container);
      });
    });

    container.querySelectorAll("[data-cap-submit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const capId = btn.getAttribute("data-cap-submit");
        if ((rt.capSelections[capId] || []).length !== 2) return;
        rt.capChecked[capId] = true;
        maybeSaveDistributedScore();
        renderDistributedActivity(container);
      });
    });

    container.querySelectorAll("[data-dist-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-dist-id");
        const oIdx = Number(btn.getAttribute("data-dist-opt"));
        if (typeof rt.distAnswers[id] === "number") return;
        rt.distAnswers[id] = oIdx;
        maybeSaveDistributedScore();
        renderDistributedActivity(container);
      });
    });

    const reset = () => {
      appState.runtime.distributed = {
        capSelections: { cap1: [], cap2: [], cap3: [] },
        capChecked: {},
        distAnswers: {},
        saved: false
      };
      renderDistributedActivity(container);
    };
    const r1 = document.getElementById("dist-retry-btn");
    const r2 = document.getElementById("dist-retry-banner-btn");
    if (r1) r1.addEventListener("click", reset);
    if (r2) r2.addEventListener("click", reset);
  }

  // ==========================================================================
  // MASTER RENDER & EVENT DELEGATION
  // ==========================================================================
  function renderAllVisible() {
    renderGlobalProgressIndicators();
    if (appState.currentSection === "dashboard") renderDashboard();
    if (appState.currentSection === "lessons") renderLessons();
    if (appState.currentSection === "activities") {
      renderActivityTabs();
      renderActiveActivity();
    }
    if (appState.currentSection === "progress") renderProgressPage();
  }

  function showAuthenticatedApp(student) {
    appState.student = student;
    loadStudentProgress(student);

    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("app-shell").classList.remove("hidden");

    const initials = student.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "ST";

    document.getElementById("display-name").textContent = student.name;
    document.getElementById("display-id").textContent = `ID: ${student.id}`;
    document.getElementById("student-avatar").textContent = initials;

    const sideName = document.getElementById("side-student-name");
    const sideId = document.getElementById("side-student-id");
    const sideAvatar = document.getElementById("side-avatar");
    if (sideName) sideName.textContent = student.name;
    if (sideId) sideId.textContent = `ID: ${student.id}`;
    if (sideAvatar) sideAvatar.textContent = initials;

    navigateTo("dashboard");
  }

  function showLoginScreen() {
    appState.student = null;
    document.getElementById("app-shell").classList.add("hidden");
    document.getElementById("login-view").classList.remove("hidden");
    const nameInput = document.getElementById("student-name");
    if (nameInput) nameInput.focus();
  }

  // ==========================================================================
  // BOOTSTRAP & GLOBAL LISTENERS
  // ==========================================================================
  function init() {
    // Login form
    const loginForm = document.getElementById("login-form");
    const loginError = document.getElementById("login-error");
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("student-name").value.trim();
      const id = document.getElementById("student-id").value.trim();

      if (!name || !id) {
        loginError.textContent = "Please enter both your Full Name and Student ID.";
        return;
      }
      loginError.textContent = "";
      const student = { name, id };
      safeWriteJSON(SESSION_KEY, student);
      showAuthenticatedApp(student);
    });

    // Top announcement bar dismiss
    const promoBar = document.getElementById("top-promo-bar");
    const promoClose = document.getElementById("promo-close-btn");
    if (promoBar && promoClose) {
      promoClose.addEventListener("click", () => {
        promoBar.classList.add("hidden");
      });
    }

    // Navigation buttons (desktop topbar + mobile drawer)
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav");
        if (target) navigateTo(target);
      });
    });

    // Mobile drawer toggle
    document.getElementById("menu-toggle").addEventListener("click", toggleMobileNav);

    // Sign out (desktop + mobile)
    const handleLogout = () => {
      try {
        window.localStorage.removeItem(SESSION_KEY);
      } catch (e) {
        // ignore
      }
      closeMobileNav();
      showLoginScreen();
    };
    document.getElementById("logout-btn").addEventListener("click", handleLogout);
    const mobileLogout = document.getElementById("mobile-logout-btn");
    if (mobileLogout) mobileLogout.addEventListener("click", handleLogout);

    // Reset progress modal (desktop + mobile)
    const modal = document.getElementById("confirm-modal");
    const openResetModal = () => {
      closeMobileNav();
      modal.classList.remove("hidden");
      document.getElementById("modal-cancel").focus();
    };
    document.getElementById("reset-progress-btn").addEventListener("click", openResetModal);
    const mobileReset = document.getElementById("mobile-reset-btn");
    if (mobileReset) mobileReset.addEventListener("click", openResetModal);

    document.getElementById("modal-cancel").addEventListener("click", () => {
      modal.classList.add("hidden");
    });
    document.getElementById("modal-confirm").addEventListener("click", () => {
      appState.progress = createEmptyProgress();
      appState.runtime.quiz = { answers: {}, saved: false };
      appState.runtime.architecture = { answers: {}, saved: false };
      appState.runtime.matching = {
        shuffledTerms: shuffleArray(MATCHING_ITEMS),
        placements: {},
        selectedTerm: null,
        checked: false,
        saved: false
      };
      appState.runtime.communication = { answers: {}, saved: false };
      appState.runtime.distributed = {
        capSelections: { cap1: [], cap2: [], cap3: [] },
        capChecked: {},
        distAnswers: {},
        saved: false
      };
      appState.runtime.discovery.answers = {};
      appState.runtime.discovery.saved = false;

      saveProgress();
      modal.classList.add("hidden");
      renderAllVisible();
      showToast("All course progress has been reset.");
    });

    // Escape key closes modal or mobile menu
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!modal.classList.contains("hidden")) {
          modal.classList.add("hidden");
        }
        closeMobileNav();
      }
    });

    // Delegated clicks (toggle modules, goto links, activity launch/tabs)
    document.addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("[data-toggle-module]");
      if (toggleBtn) {
        toggleModuleComplete(toggleBtn.getAttribute("data-toggle-module"));
        return;
      }

      const gotoEl = e.target.closest("[data-goto]");
      if (gotoEl) {
        if (gotoEl.tagName === "A") e.preventDefault();
        navigateTo(gotoEl.getAttribute("data-goto"));
        return;
      }

      const launchBtn = e.target.closest("[data-launch-activity]");
      if (launchBtn) {
        navigateTo("activities", { activityId: launchBtn.getAttribute("data-launch-activity") });
        return;
      }

      const tabBtn = e.target.closest("[data-activity-tab]");
      if (tabBtn) {
        appState.activeActivity = tabBtn.getAttribute("data-activity-tab");
        renderActivityTabs();
        renderActiveActivity();
      }
    });

    // Restore session if already signed in
    const existingStudent = safeReadJSON(SESSION_KEY);
    if (existingStudent && existingStudent.name && existingStudent.id) {
      showAuthenticatedApp(existingStudent);
    } else {
      showLoginScreen();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
