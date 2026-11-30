/* ============================================================================
 * DistributedLearn LMS — Application Logic & Content
 * Topic: Microservices and Distributed Systems
 * Security: Zero innerHTML (textContent + createElement/createElementNS only),
 *           user-defined demo login, versioned storage (lms_v1),
 *           error boundaries, 404 routing, and accessible controls.
 * ============================================================================ */

(function () {
  "use strict";

  // ==========================================================================
  // DEMO LOGIN RULES (NO FIXED ACCOUNT)
  // Name: 2–40 characters, letters, spaces, hyphens, apostrophes, and periods.
  // Student number: ^\d{4}-\d{5}$ — any numbers in that shape are accepted.
  // ==========================================================================
  const STUDENT_NUMBER_PATTERN = /^\d{4}-\d{5}$/;
  const FULL_NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,39}$/;

  function normalizeFullName(raw) {
    const collapsed = String(raw || "").replace(/\s+/g, " ").trim();
    if (!collapsed) return "";
    return collapsed
      .toLowerCase()
      .replace(/(^|[\s'-])([a-z])/g, function (_, separator, letter) {
        return separator + letter.toUpperCase();
      });
  }

  function isValidFullName(value) {
    return typeof value === "string" && FULL_NAME_PATTERN.test(value);
  }

  function isValidStudentNumber(value) {
    return typeof value === "string" && STUDENT_NUMBER_PATTERN.test(value);
  }

  function firstNameOf(fullName) {
    const parts = String(fullName || "").trim().split(/\s+/);
    return parts[0] || "Student";
  }

  function readSession(value) {
    if (!value || typeof value !== "object" || value.version !== STORAGE_VERSION) return null;
    const name = typeof value.name === "string" ? value.name : "";
    const studentNumber = typeof value.studentNumber === "string" ? value.studentNumber : "";
    if (!isValidFullName(name) || !isValidStudentNumber(studentNumber)) return null;
    return { version: STORAGE_VERSION, name: name, studentNumber: studentNumber };
  }

  // ==========================================================================
  // LESSON SLIDES (EASY TO CHANGE LATER)
  // Image path = folder + "/" + zero-padded number + "." + ext
  // Example: slides/module1/03.webp
  // ==========================================================================
  const LESSON_SLIDES = [
    { id: 1, title: "Monolith vs. Microservices", folder: "slides/module1", count: 20, ext: "webp" },
    { id: 2, title: "Service Discovery", folder: "slides/module2", count: 5, ext: "webp" },
    { id: 3, title: "Communication", folder: "slides/module3", count: 9, ext: "webp" },
    { id: 4, title: "Distributed Challenges", folder: "slides/module4", count: 6, ext: "webp" }
  ];

  const SLIDE_MEMORY_KEY = "lms_v1_last_slide";

  const LESSON_PAGES = {
    1: {
      moduleId: "mod1",
      objective: "Tell a monolith and microservices apart, and decide which one fits a system.",
      inShort: [
        "A monolith is one program: user interface, business logic, and database access live in one codebase and deploy as one unit.",
        "It is like one restaurant kitchen — easy to coordinate, but a problem in the kitchen affects the whole restaurant.",
        "Microservices split the app into small services (such as Products, Cart, Payment, or Orders), each with its own code and usually its own database.",
        "Services talk over the network. You can scale, deploy, or lose one of them without taking the others down — like stalls in a food court.",
        "Start with a monolith when the team is small or you need to launch quickly. Choose microservices when the system is large and parts must scale separately."
      ],
      checks: [
        {
          q: "What is a monolith?",
          options: [
            "Many small services, each with its own database",
            "One unified application whose features live in one codebase and deploy together",
            "A network that connects restaurant kitchens",
            "A food court where each stall has its own staff"
          ],
          correct: 1,
          why: "The slides define a monolith as a single, unified piece of software. All features live in one codebase and are deployed together as one unit."
        },
        {
          q: "What happens in a monolith when you need to handle more checkout traffic?",
          options: [
            "Only the checkout feature scales",
            "You scale the whole app",
            "The payment service gets its own database",
            "Nothing changes, because parts call each other with no delay"
          ],
          correct: 1,
          why: "A monolith disadvantage is that it is hard to scale one feature. To handle more checkout traffic, you have to scale the whole app."
        },
        {
          q: "When do the slides say you should choose microservices?",
          options: [
            "When the team is small and the app must launch quickly",
            "When the system is large, teams are many, and parts must scale separately",
            "When you want zero network calls between features",
            "When one bug should be able to stop every feature"
          ],
          correct: 1,
          why: "Choose microservices when the system is large, teams are many, and parts must scale separately. A common path is to start with a monolith and split later."
        }
      ]
    },
    2: {
      moduleId: "mod2",
      objective: "Explain how a service finds another service when addresses can change.",
      inShort: [
        "Service discovery lets different services automatically locate and identify one another.",
        "It is needed because services may run on different servers, and their IP addresses and ports can change.",
        "The three steps are Registration (a service registers its location), Discovery (another service asks for that location), and Connection (the requester uses the location to communicate).",
        "This supports many instances, lets services move, helps find available instances, and cuts down manual connection setup."
      ],
      checks: [
        {
          q: "What is service discovery?",
          options: [
            "A way to deploy a monolith as one package",
            "A mechanism that lets services automatically locate and identify one another",
            "A message queue that sends email after an order",
            "A rule that every service must share one database"
          ],
          correct: 1,
          why: "The slides define service discovery as a mechanism in distributed systems that allows different services to automatically locate and identify one another."
        },
        {
          q: "Which order matches the three steps on the slides?",
          options: [
            "Connection, then Registration, then Discovery",
            "Discovery, then Connection, then Registration",
            "Registration, then Discovery, then Connection",
            "Registration, then Connection, then Discovery"
          ],
          correct: 2,
          why: "A service registers its location, another service requests that location, and the requester then uses the location to communicate."
        },
        {
          q: "Why is service discovery needed?",
          options: [
            "Because every service must use the same programming language",
            "Because services may run on different servers and their IP addresses and ports can change",
            "Because synchronous calls never wait for a response",
            "Because a monolith has no database"
          ],
          correct: 1,
          why: "Services may operate on different servers, their IP addresses and ports can change, and configuring those connections by hand becomes difficult."
        }
      ]
    },
    3: {
      moduleId: "mod3",
      objective: "Choose synchronous or asynchronous communication for a real exchange between services.",
      inShort: [
        "Communication is how microservices exchange information, send requests, and receive responses.",
        "Synchronous communication means one service sends a request and waits for the response before continuing. Common technologies are REST API, HTTP/HTTPS, and gRPC.",
        "In the checkout example, Order waits while Payment answers success or failure, then Order continues.",
        "Asynchronous communication sends a message without waiting for an immediate response, often through a message broker. Common technologies are RabbitMQ, Apache Kafka, and message queues.",
        "In the food-order example, Order announces that the order was placed, and Notification sends the email later. Order does not wait for that email."
      ],
      checks: [
        {
          q: "What happens in synchronous communication?",
          options: [
            "A service sends a message and keeps working without an immediate response",
            "A service sends a request and waits for the other service to respond before continuing",
            "A producer, a message broker, and a consumer share one database",
            "Services never exchange information"
          ],
          correct: 1,
          why: "Synchronous communication happens when one service sends a request and waits for another service to respond before continuing."
        },
        {
          q: "In the online-purchase example, why is the payment call synchronous?",
          options: [
            "The Order Service waits for success or failure before it continues",
            "The Notification Service sends the email with no waiting",
            "A message broker stores the payment for later",
            "The Payment Service never sends a response"
          ],
          correct: 0,
          why: "Order sends a payment request, waits for the result, and continues based on whether payment succeeded or failed."
        },
        {
          q: "Which point is an advantage of asynchronous communication on the slides?",
          options: [
            "The response is always immediate",
            "Services must wait for each other",
            "Services do not need to wait for one another",
            "It is easier to track and debug than a direct request"
          ],
          correct: 2,
          why: "Asynchronous advantages include not waiting, handling large numbers of messages, and letting services keep working independently. Responses may not be immediate, and messages can be harder to track."
        }
      ]
    },
    4: {
      moduleId: "mod4",
      objective: "Name common distributed-system challenges and the fix paired with each one.",
      inShort: [
        "Distributed systems are multiple independent computers or services working together. Coordinating them affects performance, reliability, and consistency.",
        "Common challenges are network latency, service failure, data consistency, and security.",
        "The slides pair network latency with caching and efficient communication, service failure with timeouts and retries, data consistency with synchronization and distributed transactions, and security with authentication and encryption.",
        "These challenges matter because delays affect response times, failures must not bring down the whole application, data should stay consistent, and communication must be secured."
      ],
      checks: [
        {
          q: "Which four challenges do the slides list first?",
          options: [
            "Monolith, microservices, food court, and kitchen",
            "Network latency, service failure, data consistency, and security",
            "Registration, discovery, connection, and automation",
            "REST, gRPC, RabbitMQ, and Kafka"
          ],
          correct: 1,
          why: "The common-challenges slide lists network latency, service failure, data consistency, and security."
        },
        {
          q: "Which solution does the slide pair with service failure?",
          options: [
            "Caching and efficient communication",
            "Authentication and encryption",
            "Timeouts and retries",
            "Load balancing and horizontal scaling"
          ],
          correct: 2,
          why: "On the problems-and-solutions slide, Service Failure is paired with timeouts and retries. Network latency uses caching, and security uses authentication and encryption."
        },
        {
          q: "Why do these challenges matter for reliability?",
          options: [
            "Services must handle failures without bringing down the entire application",
            "A monolith should always share one database",
            "Messages must arrive before the request is sent",
            "Every service should use a hardcoded IP address"
          ],
          correct: 0,
          why: "The importance slide says reliability means services must handle failures without bringing down the entire application."
        }
      ]
    }
  };

  // ==========================================================================
  // COURSE MODULES & LESSON CONTENT (4 MODULES)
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
  // 5 GRADED ACTIVITIES (SIMULATOR IS UNGRADED AND SEPARATE)
  // ==========================================================================
  const ACTIVITIES = [
    { id: "quiz", title: "1. Mastery Quiz", topic: "All 4 Modules", shortLabel: "Quiz (10 Qs)" },
    { id: "architecture", title: "2. Monolith or Microservices?", topic: "Architecture Choice", shortLabel: "Monolith vs. Micro" },
    { id: "matching", title: "3. Drag & Drop Matching", topic: "Core Terminology", shortLabel: "Term Matching" },
    { id: "communication", title: "4. Communication Picker", topic: "Sync vs. Async", shortLabel: "Comm Picker" },
    { id: "distributed", title: "5. Distributed Challenges", topic: "CAP & Resilience", shortLabel: "CAP & Challenges" }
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
        "Monoliths cannot experience runtime exceptions or downtime",
        "Microservices cannot connect to relational SQL databases"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: Monoliths still require horizontal replicas behind a load balancer when scaling.",
        "Correct: Early domain boundaries shift rapidly; a modular monolith avoids network hops and multi-service deployment overhead.",
        "Incorrect: Any software architecture can suffer bugs or crashes if unhandled exceptions occur.",
        "Incorrect: Microservices routinely use relational SQL databases—each service simply owns its own schema."
      ]
    },
    {
      topic: "Monolith vs. Microservices",
      question: "Which practice is a classic microservices anti-pattern that creates tight coupling?",
      options: [
        "Giving each microservice its own independent CI/CD pipeline",
        "Having multiple microservices read and write directly to the exact same shared database tables",
        "Routing external client requests through an API Gateway",
        "Deploying each service inside an isolated container"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: Independent CI/CD pipelines are a best practice that enables autonomous deployments.",
        "Correct: Shared database tables create hidden schema coupling—changing one column can break multiple services.",
        "Incorrect: An API Gateway is a standard pattern for routing, auth, and rate limiting.",
        "Incorrect: Containers provide clean dependency and runtime isolation for microservices."
      ]
    },
    {
      topic: "Service Discovery",
      question: "Why are hardcoded IP addresses problematic in a cloud microservices architecture?",
      options: [
        "IPv4 addresses cannot carry HTTP/REST traffic",
        "Auto-scaling, container restarts, and rolling deployments constantly assign new dynamic IPs",
        "Service registries forbid numeric IP addresses",
        "Hardcoded IPs disable TLS certificates permanently"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: HTTP traffic runs routinely over IPv4 and IPv6 addresses.",
        "Correct: Ephemeral containers spin up and terminate dynamically, so callers must look up live addresses via discovery.",
        "Incorrect: Service registries specifically store IP addresses and port numbers for running instances.",
        "Incorrect: TLS certificates typically bind to hostnames/SANs, not because IPs are hardcoded."
      ]
    },
    {
      topic: "Service Discovery",
      question: "In server-side service discovery, which component queries the service registry on behalf of the caller?",
      options: [
        "The end-user web browser directly",
        "A router, API gateway, or load balancer",
        "The database query optimizer",
        "The compiler linker during build time"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: External browsers call a public gateway/load balancer, never the internal service registry directly.",
        "Correct: In server-side discovery, the caller sends requests to a load balancer/router, which queries the registry and forwards traffic.",
        "Incorrect: A database query optimizer plans SQL execution, not network service routing.",
        "Incorrect: Service discovery happens dynamically at runtime, not during compilation."
      ]
    },
    {
      topic: "Service Discovery",
      question: "How does a Service Registry detect that a registered service instance crashed abruptly without deregistering?",
      options: [
        "By waiting for a manual ticket from an engineer",
        "Through missed periodic heartbeats or failed health-check probes (TTL expiration)",
        "By recompiling the service registry binary",
        "By shutting down all healthy instances in the cluster"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: Cloud clusters heal automatically in seconds without manual human intervention.",
        "Correct: When heartbeats stop or health checks fail past the Time-To-Live (TTL), the registry evicts the dead instance.",
        "Incorrect: Recompiling binaries has nothing to do with runtime instance health tracking.",
        "Incorrect: Evicting one crashed node protects healthy instances rather than shutting them down."
      ]
    },
    {
      topic: "Communication",
      question: "Which feature makes gRPC popular for internal service-to-service calls compared to JSON over HTTP/1.1?",
      options: [
        "Compact binary Protocol Buffers over HTTP/2 multiplexing, reducing payload size and serialization latency",
        "Zero schema contracts and plain HTML payloads",
        "Guaranteed offline delivery when the receiver is down",
        "Elimination of all TCP/IP network hops"
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: Binary Protobuf payloads are smaller/faster to parse than JSON, and HTTP/2 multiplexes concurrent streams.",
        "Incorrect: gRPC strictly uses .proto schema contracts, not untyped HTML.",
        "Incorrect: gRPC is synchronous RPC; offline buffering requires a message broker.",
        "Incorrect: gRPC still communicates over TCP/IP networks between services."
      ]
    },
    {
      topic: "Communication",
      question: "A customer places an order and needs an email receipt and analytics update. Why use a message queue for those side effects?",
      options: [
        "Message queues force the customer's browser to wait until analytics finish",
        "Checkout can respond immediately while background workers process emails and analytics asynchronously",
        "Message queues automatically delete failed customer orders",
        "Email servers can only parse binary Protocol Buffers"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: Queues do the opposite—they avoid making the user wait on slow downstream work.",
        "Correct: Publishing an OrderPlaced event decouples checkout response time from email/analytics workers.",
        "Incorrect: Brokers retain and retry messages (or move them to dead-letter queues) rather than silently deleting orders.",
        "Incorrect: Email servers use SMTP/MIME text formats, not Protobuf."
      ]
    },
    {
      topic: "Distributed Challenges",
      question: "According to the CAP theorem, when a network partition (P) occurs, what trade-off must a distributed data store make?",
      options: [
        "Guarantee both 100% linearizable Consistency and 100% Availability simultaneously",
        "Choose between Consistency (latest write or error) and Availability (always respond, possibly with stale data)",
        "Shut down permanently until all fiber cables are replaced",
        "Disable Partition Tolerance on multi-region clusters"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: CAP proves a distributed system cannot guarantee both C and A simultaneously during a partition.",
        "Correct: During a partition, nodes cannot sync writes immediately while staying writable everywhere—so you choose CP or AP.",
        "Incorrect: Distributed databases continue operating in either CP (majority quorum) or AP (eventual) mode.",
        "Incorrect: Network partitions are physical faults in real networks; you cannot opt out of them."
      ]
    },
    {
      topic: "Distributed Challenges",
      question: "What is the primary goal of the Circuit Breaker pattern?",
      options: [
        "To encrypt user passwords inside a relational database",
        "To fail fast when a downstream dependency repeatedly fails, preventing cascading thread exhaustion",
        "To overclock server CPUs during traffic spikes",
        "To merge microservices back into a monolith at runtime"
      ],
      correctIndex: 1,
      optionExplanations: [
        "Incorrect: Password hashing uses algorithms like Argon2 or bcrypt, not circuit breakers.",
        "Correct: An open circuit breaker stops hammering a failing dependency so caller threads don't pile up and crash upstream services.",
        "Incorrect: Circuit breakers manage network failure isolation, not CPU hardware frequency.",
        "Incorrect: Services remain separate; circuit breakers simply guard remote calls between them."
      ]
    },
    {
      topic: "Distributed Challenges",
      question: "Why should automatic retries on payment endpoints be paired with idempotency keys?",
      options: [
        "So retrying a timed-out request does not accidentally charge the customer twice",
        "So the server skips balance and fraud validation",
        "To disable TLS encryption for faster retries",
        "To convert HTTP requests into local SQL joins"
      ],
      correctIndex: 0,
      optionExplanations: [
        "Correct: A charge may succeed even if the HTTP response drops; an idempotency key lets the server deduplicate retries safely.",
        "Incorrect: Validation still runs on the first request; idempotency only prevents duplicate side effects on retries.",
        "Incorrect: Retries should always remain encrypted over HTTPS/TLS.",
        "Incorrect: Idempotency keys operate at the API/application layer, not as SQL joins."
      ]
    }
  ];

  // ==========================================================================
  // ACTIVITY 2: MONOLITH OR MICROSERVICES?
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
  // ACTIVITY 3: DRAG & DROP MATCHING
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
  // ACTIVITY 4: COMMUNICATION PICKER
  // ==========================================================================
  const COMM_SCENARIOS = [
    {
      id: "comm1",
      situation: "Order placed -> send confirmation email without blocking the customer's checkout response.",
      answer: "async",
      technology: "Message Queue / Event Bus (e.g., RabbitMQ or Kafka)",
      feedback:
        "Asynchronous (Message Queue / Event Bus) is best! The Order Service publishes an OrderPlaced event and returns 201 Created immediately while the Notification Service sends the email in the background."
    },
    {
      id: "comm2",
      situation: "User clicks 'Sign In' -> verify username and password right now before granting dashboard access.",
      answer: "sync",
      technology: "REST over HTTPS",
      feedback:
        "Synchronous (REST over HTTPS) is required because the caller cannot proceed without an immediate pass/fail authentication decision."
    },
    {
      id: "comm3",
      situation: "User uploads a 500 MB lecture video -> transcode it into 1080p, 720p, and 480p streams.",
      answer: "async",
      technology: "Message Queue / Job Queue (e.g., RabbitMQ or SQS)",
      feedback:
        "Asynchronous (Message Queue) fits heavy, slow processing. Keeping an HTTP connection open for minutes would time out; queuing jobs lets worker nodes process videos reliably."
    },
    {
      id: "comm4",
      situation: "Checkout service queries internal Inventory Service for live stock count before finalizing payment (sub-15ms budget).",
      answer: "sync",
      technology: "gRPC (Protobuf over HTTP/2)",
      feedback:
        "Synchronous (gRPC for low internal latency) is appropriate here because checkout needs an immediate, authoritative answer before charging the card."
    },
    {
      id: "comm5",
      situation: "IoT weather sensors emit 40,000 temperature readings per second into an analytics pipeline.",
      answer: "async",
      technology: "Event Streaming Broker (e.g., Apache Kafka)",
      feedback:
        "Asynchronous (Event Streaming / Kafka) absorbs huge burst throughput and lets multiple analytics consumers read at their own pace without crashing producers."
    },
    {
      id: "comm6",
      situation: "Mobile app opens the Profile screen -> fetch the user's current name, avatar URL, and bio.",
      answer: "sync",
      technology: "REST over HTTP",
      feedback:
        "Synchronous (REST/HTTP) request-response is ideal when a UI screen needs data immediately to render for the user."
    }
  ];

  // ==========================================================================
  // ACTIVITY 5: DISTRIBUTED CHALLENGES (CAP PICK TWO + FAILURE SCENARIOS)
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
  // SAFE DOM BUILDERS (ZERO innerHTML — textContent & createElementNS ONLY)
  // ==========================================================================
  const SVG_NS = "http://www.w3.org/2000/svg";

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function appendChildSafe(parent, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) {
      child.forEach((c) => appendChildSafe(parent, c));
    } else if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }

  function dom(tag, props, children) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach((key) => {
        const val = props[key];
        if (val === undefined || val === null || val === false) return;
        if (key === "className") {
          el.className = val;
        } else if (key === "text") {
          el.textContent = String(val);
        } else if (key === "styleWidth") {
          el.style.width = String(val);
        } else if (key === "attrs") {
          Object.keys(val).forEach((attr) => {
            if (val[attr] !== undefined && val[attr] !== null) {
              el.setAttribute(attr, String(val[attr]));
            }
          });
        } else if (key === "on") {
          Object.keys(val).forEach((evt) => {
            el.addEventListener(evt, val[evt]);
          });
        } else if (key in el) {
          el[key] = val;
        } else {
          el.setAttribute(key, String(val));
        }
      });
    }
    appendChildSafe(el, children);
    return el;
  }

  function svgEl(tag, attrs, children) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (attrs[k] !== undefined && attrs[k] !== null) {
          el.setAttribute(k, String(attrs[k]));
        }
      });
    }
    appendChildSafe(el, children);
    return el;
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

  // ==========================================================================
  // VERSIONED STORAGE & CORRUPTION GUARDS (ONE RECORD PER STUDENT NUMBER)
  // ==========================================================================
  const STORAGE_VERSION = 1;
  const SESSION_KEY = "lms_v1_session";
  const VALID_ROUTES = ["dashboard", "lessons", "simulator", "activities", "progress"];

  function progressKeyFor(studentNumber) {
    return "lms_v1_progress_" + String(studentNumber).replace(/[^a-zA-Z0-9_-]/g, "_");
  }

  function runtimeKeyFor(studentNumber) {
    return "lms_v1_runtime_" + String(studentNumber).replace(/[^a-zA-Z0-9_-]/g, "_");
  }

  function safeStorageGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return { ok: true, value: null };
      return { ok: true, value: JSON.parse(raw) };
    } catch (err) {
      return { ok: false, value: null, error: err };
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function safeStorageRemove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (err) {
      // Ignore storage errors gracefully
    }
  }

  function createEmptyProgress() {
    const scores = {};
    ACTIVITIES.forEach((act) => {
      scores[act.id] = { attempts: 0, latest: null, best: null };
    });
    return {
      version: STORAGE_VERSION,
      completedModules: [],
      scores: scores,
      completedAt: null
    };
  }

  function sanitizeProgress(raw) {
    const clean = createEmptyProgress();
    let corrupted = false;

    if (!raw || typeof raw !== "object" || raw.version !== STORAGE_VERSION) {
      return { progress: clean, corrupted: Boolean(raw) };
    }

    if (Array.isArray(raw.completedModules)) {
      const validIds = new Set(MODULES.map((m) => m.id));
      const seen = new Set();
      raw.completedModules.forEach((id) => {
        if (typeof id === "string" && validIds.has(id) && !seen.has(id)) {
          seen.add(id);
          clean.completedModules.push(id);
        } else {
          corrupted = true;
        }
      });
    } else {
      corrupted = true;
    }

    if (raw.scores && typeof raw.scores === "object") {
      ACTIVITIES.forEach((act) => {
        const s = raw.scores[act.id];
        if (!s || typeof s !== "object") {
          corrupted = true;
          return;
        }
        const attempts = Number.isInteger(s.attempts) && s.attempts >= 0 && s.attempts <= 10000 ? s.attempts : null;
        const latest =
          s.latest === null || (Number.isInteger(s.latest) && s.latest >= 0 && s.latest <= 100) ? s.latest : undefined;
        const best =
          s.best === null || (Number.isInteger(s.best) && s.best >= 0 && s.best <= 100) ? s.best : undefined;

        if (attempts === null || latest === undefined || best === undefined) {
          corrupted = true;
          return;
        }
        if (attempts === 0 && (latest !== null || best !== null)) {
          corrupted = true;
          return;
        }
        if (attempts > 0 && (latest === null || best === null || best < latest)) {
          corrupted = true;
          return;
        }
        clean.scores[act.id] = { attempts: attempts, latest: latest, best: best };
      });
    } else {
      corrupted = true;
    }

    if (raw.completedAt === null || (typeof raw.completedAt === "string" && raw.completedAt.trim().length > 0 && raw.completedAt.length <= 60)) {
      clean.completedAt = raw.completedAt ? raw.completedAt.trim() : null;
    } else {
      corrupted = true;
    }

    return { progress: clean, corrupted: corrupted };
  }

  function createQuizRuntime() {
    const questionOrder = shuffleArray(QUIZ_QUESTIONS.map((_, idx) => idx));
    const optionOrders = QUIZ_QUESTIONS.map((q) => shuffleArray(q.options.map((_, idx) => idx)));
    return {
      questionOrder: questionOrder,
      optionOrders: optionOrders,
      currentStep: 0,
      answers: {},
      saved: false
    };
  }

  function createEmptyRuntime() {
    return {
      version: STORAGE_VERSION,
      activeActivity: "quiz",
      quiz: createQuizRuntime(),
      architecture: { answers: {}, saved: false },
      matching: {
        termOrder: shuffleArray(MATCHING_ITEMS.map((m) => m.id)),
        placements: {},
        selectedTerm: null,
        checked: false,
        saved: false
      },
      communication: { answers: {}, saved: false },
      distributed: {
        capSelections: { cap1: [], cap2: [], cap3: [] },
        capChecked: {},
        distAnswers: {},
        saved: false
      }
    };
  }

  function isValidIndexPermutation(arr, len) {
    if (!Array.isArray(arr) || arr.length !== len) return false;
    const seen = new Set();
    for (let i = 0; i < len; i++) {
      if (!Number.isInteger(arr[i]) || arr[i] < 0 || arr[i] >= len || seen.has(arr[i])) return false;
      seen.add(arr[i]);
    }
    return true;
  }

  function sanitizeRuntime(raw) {
    const clean = createEmptyRuntime();
    if (!raw || typeof raw !== "object" || raw.version !== STORAGE_VERSION) {
      return clean;
    }

    if (ACTIVITIES.some((a) => a.id === raw.activeActivity)) {
      clean.activeActivity = raw.activeActivity;
    }

    if (raw.quiz && typeof raw.quiz === "object") {
      const qLen = QUIZ_QUESTIONS.length;
      if (
        isValidIndexPermutation(raw.quiz.questionOrder, qLen) &&
        Array.isArray(raw.quiz.optionOrders) &&
        raw.quiz.optionOrders.length === qLen &&
        raw.quiz.optionOrders.every((ord, i) => isValidIndexPermutation(ord, QUIZ_QUESTIONS[i].options.length))
      ) {
        clean.quiz.questionOrder = raw.quiz.questionOrder.slice();
        clean.quiz.optionOrders = raw.quiz.optionOrders.map((o) => o.slice());
        if (Number.isInteger(raw.quiz.currentStep) && raw.quiz.currentStep >= 0 && raw.quiz.currentStep <= qLen) {
          clean.quiz.currentStep = raw.quiz.currentStep;
        }
        if (raw.quiz.answers && typeof raw.quiz.answers === "object") {
          Object.keys(raw.quiz.answers).forEach((k) => {
            const qIdx = Number(k);
            const ans = raw.quiz.answers[k];
            if (Number.isInteger(qIdx) && qIdx >= 0 && qIdx < qLen && Number.isInteger(ans) && ans >= 0 && ans < 4) {
              clean.quiz.answers[qIdx] = ans;
            }
          });
        }
        clean.quiz.saved = Boolean(raw.quiz.saved);
      }
    }

    if (raw.architecture && typeof raw.architecture === "object") {
      if (raw.architecture.answers && typeof raw.architecture.answers === "object") {
        ARCH_SCENARIOS.forEach((sc) => {
          const val = raw.architecture.answers[sc.id];
          if (val === "monolith" || val === "microservices") {
            clean.architecture.answers[sc.id] = val;
          }
        });
      }
      clean.architecture.saved = Boolean(raw.architecture.saved);
    }

    if (raw.matching && typeof raw.matching === "object") {
      const validIds = new Set(MATCHING_ITEMS.map((m) => m.id));
      if (
        Array.isArray(raw.matching.termOrder) &&
        raw.matching.termOrder.length === MATCHING_ITEMS.length &&
        new Set(raw.matching.termOrder).size === MATCHING_ITEMS.length &&
        raw.matching.termOrder.every((id) => validIds.has(id))
      ) {
        clean.matching.termOrder = raw.matching.termOrder.slice();
      }
      if (raw.matching.placements && typeof raw.matching.placements === "object") {
        const usedTerms = new Set();
        MATCHING_ITEMS.forEach((item) => {
          const termId = raw.matching.placements[item.id];
          if (typeof termId === "string" && validIds.has(termId) && !usedTerms.has(termId)) {
            clean.matching.placements[item.id] = termId;
            usedTerms.add(termId);
          }
        });
      }
      if (typeof raw.matching.selectedTerm === "string" && validIds.has(raw.matching.selectedTerm)) {
        clean.matching.selectedTerm = raw.matching.selectedTerm;
      }
      clean.matching.checked = Boolean(raw.matching.checked);
      clean.matching.saved = Boolean(raw.matching.saved);
    }

    if (raw.communication && typeof raw.communication === "object") {
      if (raw.communication.answers && typeof raw.communication.answers === "object") {
        COMM_SCENARIOS.forEach((sc) => {
          const val = raw.communication.answers[sc.id];
          if (val === "sync" || val === "async") {
            clean.communication.answers[sc.id] = val;
          }
        });
      }
      clean.communication.saved = Boolean(raw.communication.saved);
    }

    if (raw.distributed && typeof raw.distributed === "object") {
      CAP_SCENARIOS.forEach((cap) => {
        if (raw.distributed.capSelections && Array.isArray(raw.distributed.capSelections[cap.id])) {
          clean.distributed.capSelections[cap.id] = raw.distributed.capSelections[cap.id]
            .filter((x) => x === "C" || x === "A" || x === "P")
            .filter((x, i, a) => a.indexOf(x) === i)
            .slice(0, 2);
        }
        if (raw.distributed.capChecked && raw.distributed.capChecked[cap.id]) {
          if (clean.distributed.capSelections[cap.id].length === 2) {
            clean.distributed.capChecked[cap.id] = true;
          }
        }
      });
      if (raw.distributed.distAnswers && typeof raw.distributed.distAnswers === "object") {
        DIST_SCENARIOS.forEach((sc) => {
          const val = raw.distributed.distAnswers[sc.id];
          if (Number.isInteger(val) && val >= 0 && val < sc.options.length) {
            clean.distributed.distAnswers[sc.id] = val;
          }
        });
      }
      clean.distributed.saved = Boolean(raw.distributed.saved);
    }

    return clean;
  }

  // ==========================================================================
  // UNGRADED CLIENT-SERVER SIMULATOR STATE (EPHEMERAL — NEVER SAVED TO PROGRESS)
  // ==========================================================================
  function createInitialSimulatorState() {
    return {
      mode: "client",
      selectedInstanceId: "order-1",
      rrOrderIndex: 0,
      animating: false,
      activeBoxes: [],
      activeServiceId: null,
      packetText: "Ready — choose a discovery mode and click Send request.",
      packetError: false,
      explainerTitle: "Waiting for your next action",
      explainerText:
        "Use the buttons above to register/deregister services, send a request, or crash a service to watch how the registry and failover behave.",
      timers: [],
      instances: [
        {
          id: "order-1",
          serviceName: "Order Service",
          label: "Order Service #1",
          address: "10.0.0.2:8080",
          endpoint: "GET /orders",
          registered: true,
          status: "UP",
          registryHealth: "HEALTHY",
          healthCountdown: 0
        },
        {
          id: "order-2",
          serviceName: "Order Service",
          label: "Order Service #2",
          address: "10.0.0.3:8080",
          endpoint: "GET /orders",
          registered: true,
          status: "UP",
          registryHealth: "HEALTHY",
          healthCountdown: 0
        },
        {
          id: "payment-1",
          serviceName: "Payment Service",
          label: "Payment Service #1",
          address: "10.0.0.4:8080",
          endpoint: "POST /payments",
          registered: true,
          status: "UP",
          registryHealth: "HEALTHY",
          healthCountdown: 0
        }
      ],
      logs: [
        "Registry initialized: Order Service #1 (10.0.0.2:8080), Order Service #2 (10.0.0.3:8080), Payment Service #1 (10.0.0.4:8080)."
      ]
    };
  }

  // ==========================================================================
  // APPLICATION STATE
  // ==========================================================================
  const appState = {
    student: null,
    progress: createEmptyProgress(),
    runtime: createEmptyRuntime(),
    simulator: createInitialSimulatorState(),
    currentSection: "dashboard",
    invalidRouteHash: "",
    slideNav: null,
    lessonUi: {
      openId: null,
      monolith: { split: false, crashed: null, spiked: false, feedback: "" },
      discovery: {
        registered: false,
        discovered: false,
        connected: false,
        address: "10.0.1.8:8080",
        moved: false,
        feedback: ""
      },
      comm: { scene: "payment", feedback: "" },
      challenges: { selected: null, matched: {}, feedback: "" },
      checks: {}
    }
  };

  function isCertificateUnlocked(progress) {
    if (!progress || !Array.isArray(progress.completedModules) || !progress.scores) return false;
    const allModulesDone = MODULES.every((m) => progress.completedModules.includes(m.id));
    if (!allModulesDone) return false;

    return ACTIVITIES.every((act) => {
      const sc = progress.scores[act.id];
      return (
        sc &&
        Number.isInteger(sc.attempts) &&
        sc.attempts >= 1 &&
        Number.isInteger(sc.latest) &&
        sc.latest >= 0 &&
        sc.latest <= 100 &&
        Number.isInteger(sc.best) &&
        sc.best >= 0 &&
        sc.best <= 100 &&
        sc.best >= sc.latest
      );
    });
  }

  function loadStudentData(student) {
    const progRes = safeStorageGet(progressKeyFor(student.studentNumber));
    const sanitized = sanitizeProgress(progRes.value);
    appState.progress = sanitized.progress;
    if (!progRes.ok || sanitized.corrupted) {
      safeStorageSet(progressKeyFor(student.studentNumber), appState.progress);
      showToast("Corrupted progress data was detected and safely reset to defaults.");
    }

    const runRes = safeStorageGet(runtimeKeyFor(student.studentNumber));
    appState.runtime = sanitizeRuntime(runRes.ok ? runRes.value : null);
    saveRuntime();
  }

  function saveProgress() {
    if (!appState.student) return;
    if (isCertificateUnlocked(appState.progress) && !appState.progress.completedAt) {
      appState.progress.completedAt = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
    }
    safeStorageSet(progressKeyFor(appState.student.studentNumber), appState.progress);
  }

  function saveRuntime() {
    if (!appState.student) return;
    safeStorageSet(runtimeKeyFor(appState.student.studentNumber), appState.runtime);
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
      modulesDone: modulesDone,
      totalModules: totalModules,
      activitiesDone: activitiesDone,
      totalActivities: totalActivities,
      overallPct: overallPct,
      avgBest: avgBest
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
    saveRuntime();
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
  // ERROR HANDLING, TOASTS & ROUTING (WITH 404 VIEW)
  // ==========================================================================
  function showFriendlyError(message) {
    const banner = document.getElementById("runtime-error-banner");
    const msgEl = document.getElementById("runtime-error-message");
    if (banner && msgEl) {
      msgEl.textContent = message || "An unexpected issue occurred. Your saved progress is safe.";
      banner.classList.remove("hidden");
    }
  }

  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const toast = dom("div", { className: "toast", text: message });
    region.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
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
    const isValid = VALID_ROUTES.includes(sectionName);
    const targetSection = isValid ? sectionName : "not-found";
    appState.currentSection = targetSection;

    if (opts && opts.activityId && ACTIVITIES.some((a) => a.id === opts.activityId)) {
      appState.runtime.activeActivity = opts.activityId;
      saveRuntime();
    }

    if (isValid && (!opts || !opts.skipHashUpdate)) {
      const desiredHash = `#${sectionName}`;
      if (window.location.hash !== desiredHash) {
        try {
          window.history.replaceState(null, "", desiredHash);
        } catch (err) {
          window.location.hash = desiredHash;
        }
      }
    }

    document.querySelectorAll(".page-section").forEach((sec) => {
      sec.classList.toggle("hidden", sec.id !== `section-${targetSection}`);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      const isActive = isValid && btn.getAttribute("data-nav") === targetSection;
      btn.classList.toggle("active", isActive);
      if (isActive) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });

    if (targetSection === "not-found") {
      const routeLabel = document.getElementById("invalid-route-label");
      if (routeLabel) routeLabel.textContent = appState.invalidRouteHash || "#unknown";
    }

    closeMobileNav();
    renderAllVisible();

    const main = document.getElementById("main-content");
    if (main) main.focus({ preventScroll: false });
    window.scrollTo({ top: 0 });
  }

  function handleHashRoute() {
    if (!appState.student) return;
    const rawHash = window.location.hash || "";
    if (!rawHash || rawHash === "#") {
      navigateTo("dashboard", { skipHashUpdate: true });
      return;
    }
    const route = rawHash.slice(1).toLowerCase();
    if (VALID_ROUTES.includes(route)) {
      navigateTo(route, { skipHashUpdate: true });
    } else {
      appState.invalidRouteHash = rawHash;
      navigateTo("not-found", { skipHashUpdate: true });
    }
  }

  // ==========================================================================
  // RENDERING: GLOBAL, DASHBOARD, LESSONS/PPT, SIMULATOR, ACTIVITIES, PROGRESS
  // ==========================================================================
  function renderGlobalProgressIndicators() {
    const stats = computeOverallStats();
    const topPct = document.getElementById("top-progress-pct");
    if (topPct) topPct.textContent = `${stats.overallPct}%`;
  }

  function buildTakeawaysBox(takeaways) {
    return dom("div", { className: "takeaways-box" }, [
      dom("h4", { text: "Key Takeaways" }),
      dom(
        "ul",
        null,
        takeaways.map((t) => dom("li", { text: t }))
      )
    ]);
  }

  function renderDashboard() {
    const stats = computeOverallStats();
    document.getElementById("dash-progress-pct").textContent = `${stats.overallPct}%`;
    document.getElementById("dash-progress-fill").style.width = `${stats.overallPct}%`;
    document.getElementById("dash-progressbar").setAttribute("aria-valuenow", String(stats.overallPct));
    document.getElementById("dash-progress-summary").textContent =
      `${stats.modulesDone} of ${stats.totalModules} modules • ${stats.activitiesDone} of ${stats.totalActivities} activities`;

    const nextMod = MODULES.find((m) => !appState.progress.completedModules.includes(m.id));
    const nextTitleEl = document.getElementById("dash-next-module-title");
    const nextDescEl = document.getElementById("dash-next-module-desc");
    const continueBtn = document.getElementById("continue-learning-btn");
    const nextLessonBtn = document.getElementById("dash-next-lesson-btn");
    if (nextMod) {
      nextTitleEl.textContent = `Module ${nextMod.number}: ${nextMod.title}`;
      nextDescEl.textContent = nextMod.summary;
      continueBtn.textContent = stats.modulesDone === 0 ? "Start Learning" : "Continue Learning";
      continueBtn.setAttribute("data-open-lesson", String(nextMod.number));
      continueBtn.removeAttribute("data-goto");
      if (nextLessonBtn) {
        nextLessonBtn.setAttribute("data-open-lesson", String(nextMod.number));
        nextLessonBtn.removeAttribute("data-goto");
      }
    } else {
      nextTitleEl.textContent = "All 4 Modules Complete!";
      nextDescEl.textContent = "Review any lesson deck or finish all 5 graded activities to unlock your certificate.";
      continueBtn.textContent = "Review Lessons";
      continueBtn.removeAttribute("data-open-lesson");
      continueBtn.setAttribute("data-goto", "lessons");
      if (nextLessonBtn) {
        nextLessonBtn.removeAttribute("data-open-lesson");
        nextLessonBtn.setAttribute("data-goto", "lessons");
      }
    }

    const remainingActs = stats.totalActivities - stats.activitiesDone;
    document.getElementById("dash-remaining-badge").textContent = String(
      remainingActs > 0 ? remainingActs : stats.totalActivities
    );
    const practiceStrip = document.getElementById("dash-practice-strip");
    clearNode(practiceStrip);
    const orderedActs = ACTIVITIES.slice().sort((a, b) => {
      const aDone = appState.progress.scores[a.id].attempts > 0 ? 1 : 0;
      const bDone = appState.progress.scores[b.id].attempts > 0 ? 1 : 0;
      return aDone - bDone;
    });

    orderedActs.slice(0, 3).forEach((act) => {
      const sc = appState.progress.scores[act.id];
      const done = sc.attempts > 0;
      practiceStrip.appendChild(
        dom(
          "button",
          {
            type: "button",
            className: "practice-mini-card",
            attrs: { "data-launch-activity": act.id }
          },
          [
            dom("span", { className: "card-micro-label muted", text: "GRADED LAB" }),
            dom("strong", { text: act.shortLabel }),
            dom("div", { className: "practice-mini-footer" }, [
              dom("span", { text: act.topic }),
              dom("span", {
                className: `pill ${done ? "pill-success" : "pill-accent"}`,
                text: done ? `✓ Best ${sc.best}%` : "Start"
              })
            ])
          ]
        )
      );
    });

    const modGrid = document.getElementById("dashboard-modules-grid");
    clearNode(modGrid);
    MODULES.forEach((mod) => {
      const done = appState.progress.completedModules.includes(mod.id);
      modGrid.appendChild(
        dom("article", { className: "card module-card" }, [
          dom("div", { className: "module-card-top" }, [
            dom("div", null, [
              dom("p", { className: "eyebrow", text: `Module ${mod.number}` }),
              dom("h3", { text: mod.title })
            ]),
            dom("span", {
              className: `pill ${done ? "pill-success" : "pill-warning"}`,
              text: done ? "✓ Completed" : "In Progress"
            })
          ]),
          dom("p", { className: "module-blurb", text: mod.summary }),
          buildTakeawaysBox(mod.keyTakeaways),
          dom("div", { className: "module-card-actions" }, [
            dom("button", {
              type: "button",
              className: `btn btn-sm ${done ? "btn-outline" : "btn-success"}`,
              text: done ? "Undo Complete" : "Mark as Complete",
              attrs: { "data-toggle-module": mod.id }
            }),
            dom("button", {
              type: "button",
              className: "btn btn-sm btn-secondary",
              text: "Open Lesson",
              attrs: { "data-open-lesson": String(mod.number) }
            })
          ])
        ])
      );
    });

    const certPreview = document.getElementById("dash-cert-preview");
    clearNode(certPreview);
    const unlocked = isCertificateUnlocked(appState.progress);
    certPreview.appendChild(
      dom("div", { className: "cert-preview-box" }, [
        dom("div", { className: `cert-thumb ${unlocked ? "unlocked" : ""}` }, [
          dom("span", { className: "cert-lock-icon", text: unlocked ? "★" : "🔒", attrs: { "aria-hidden": "true" } }),
          dom("span", {
            className: "cert-thumb-label",
            text: unlocked ? "CERTIFICATE UNLOCKED" : "COURSE CERTIFICATE"
          })
        ]),
        dom("div", { className: "cert-preview-body" }, [
          dom("h3", { text: unlocked ? "Your Certificate is Ready!" : "Earn Your Course Certificate" }),
          dom("p", {
            text: unlocked
              ? "You completed all 4 modules and all 5 graded activities. Open the Progress tab to view or print your certificate."
              : `You are at ${stats.overallPct}% completion. Finish all 4 modules and 5 graded activities to unlock your printable certificate.`
          }),
          dom("div", { className: "cert-pill-row" }, [
            dom("span", {
              className: `pill ${stats.modulesDone === 4 ? "pill-success" : ""}`,
              text: `${stats.modulesDone === 4 ? "✓" : "🔒"} 4 Modules (${stats.modulesDone}/4)`
            }),
            dom("span", {
              className: `pill ${stats.activitiesDone === 5 ? "pill-success" : ""}`,
              text: `${stats.activitiesDone === 5 ? "✓" : "🔒"} 5 Graded Labs (${stats.activitiesDone}/5)`
            }),
            dom("button", {
              type: "button",
              className: `btn btn-sm ${unlocked ? "btn-emerald" : "btn-outline"}`,
              text: unlocked ? "View Certificate →" : "See Progress",
              attrs: { "data-goto": "progress" }
            })
          ])
        ])
      ])
    );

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
    clearNode(scoresList);
    ACTIVITIES.forEach((act, idx) => {
      const sc = appState.progress.scores[act.id];
      const hasAttempt = sc && sc.attempts > 0;
      scoresList.appendChild(
        dom(
          "button",
          {
            type: "button",
            className: "score-row-btn",
            attrs: { "data-launch-activity": act.id }
          },
          [
            dom("span", { className: "score-row-left" }, [
              dom("span", {
                className: `score-rank-dot ${hasAttempt ? "done" : ""}`,
                text: hasAttempt ? "✓" : String(idx + 1)
              }),
              dom("span", { className: "score-row-name", text: act.shortLabel })
            ]),
            dom("span", {
              className: "score-row-val",
              text: hasAttempt ? `Best ${sc.best}%` : "Not started"
            })
          ]
        )
      );
    });
  }

  function slideFilePath(slot, number) {
    const padded = String(number).padStart(2, "0");
    return slot.folder + "/" + padded + "." + slot.ext;
  }

  function readSlideMemory() {
    const res = safeStorageGet(SLIDE_MEMORY_KEY);
    if (!res.ok || !res.value || typeof res.value !== "object") return {};
    return res.value;
  }

  function rememberedSlide(slot) {
    const mem = readSlideMemory();
    const saved = Number(mem[String(slot.id)]);
    if (Number.isInteger(saved) && saved >= 1 && saved <= slot.count) return saved;
    return 1;
  }

  function rememberSlide(slot, number) {
    const mem = readSlideMemory();
    mem[String(slot.id)] = number;
    safeStorageSet(SLIDE_MEMORY_KEY, mem);
  }

  function slidesPlaceholder(title) {
    return dom("div", { className: "ppt-box" }, [
      dom("div", { className: "ppt-placeholder" }, [
        dom("span", { className: "ppt-badge", text: "Slides not available yet" }),
        dom("h3", { text: title }),
        dom("p", { text: "Slides not available yet" })
      ])
    ]);
  }

  function mountSlideViewer(host, slot) {
    clearNode(host);
    appState.slideNav = null;
    if (!slot || !slot.count || !slot.folder || !slot.ext) {
      host.appendChild(slidesPlaceholder(slot ? slot.title : "Lesson"));
      return;
    }

    let index = rememberedSlide(slot);
    let unavailable = false;

    const stage = dom("div", { className: "slide-stage" });
    const img = dom("img", {
      className: "slide-image",
      alt: "",
      attrs: { draggable: "false" }
    });
    const counter = dom("span", { className: "slide-counter", attrs: { "aria-live": "polite" } });
    const fill = dom("span", { className: "slide-progress-fill" });
    const jump = dom("select", {
      className: "slide-jump",
      attrs: { "aria-label": "Jump to a slide" }
    });
    for (let n = 1; n <= slot.count; n += 1) {
      jump.appendChild(dom("option", { value: String(n), text: "Slide " + n }));
    }
    const prevBtn = dom("button", { type: "button", className: "btn btn-outline btn-sm", text: "Previous" });
    const nextBtn = dom("button", { type: "button", className: "btn btn-outline btn-sm", text: "Next" });
    const fsBtn = dom("button", { type: "button", className: "btn btn-ghost btn-sm", text: "Fullscreen" });

    stage.appendChild(img);
    host.appendChild(
      dom("div", { className: "slide-viewer" }, [
        stage,
        dom("div", { className: "slide-progress", attrs: { "aria-hidden": "true" } }, [fill]),
        dom("div", { className: "slide-controls" }, [
          prevBtn,
          counter,
          nextBtn,
          jump,
          fsBtn
        ])
      ])
    );

    function showMissing() {
      unavailable = true;
      appState.slideNav = null;
      clearNode(host);
      host.appendChild(slidesPlaceholder(slot.title));
    }

    function preload(number) {
      if (number < 1 || number > slot.count) return;
      const pre = new Image();
      pre.src = slideFilePath(slot, number);
    }

    function paint() {
      if (unavailable) return;
      img.alt = "Lesson " + slot.id + ", slide " + index + " of " + slot.count;
      img.src = slideFilePath(slot, index);
      counter.textContent = "Slide " + index + " of " + slot.count;
      fill.style.width = Math.round((index / slot.count) * 100) + "%";
      jump.value = String(index);
      prevBtn.disabled = index <= 1;
      nextBtn.disabled = index >= slot.count;
      rememberSlide(slot, index);
      preload(index + 1);
    }

    function go(nextIndex) {
      if (unavailable) return;
      const clamped = Math.max(1, Math.min(slot.count, nextIndex));
      if (clamped === index) return;
      index = clamped;
      paint();
    }

    img.addEventListener("error", showMissing);
    prevBtn.addEventListener("click", () => go(index - 1));
    nextBtn.addEventListener("click", () => go(index + 1));
    jump.addEventListener("change", () => go(Number(jump.value)));
    const viewer = stage.parentElement;
    fsBtn.addEventListener("click", () => {
      if (document.fullscreenElement === viewer) {
        if (document.exitFullscreen) document.exitFullscreen();
      } else if (viewer.requestFullscreen) {
        viewer.requestFullscreen();
      }
    });

    let touchStartX = 0;
    stage.addEventListener(
      "touchstart",
      (event) => {
        if (!event.changedTouches || !event.changedTouches[0]) return;
        touchStartX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchend",
      (event) => {
        if (!event.changedTouches || !event.changedTouches[0]) return;
        const delta = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) < 40) return;
        if (delta < 0) go(index + 1);
        else go(index - 1);
      },
      { passive: true }
    );

    appState.slideNav = {
      prev: () => go(index - 1),
      next: () => go(index + 1)
    };
    paint();
  }

  const STORE_PARTS = ["Products", "Cart", "Payment", "Orders", "Delivery"];
  const CHALLENGE_PAIRS = [
    { id: "latency", problem: "Network latency", solution: "Caching and efficient communication" },
    { id: "failure", problem: "Service failure", solution: "Timeouts and retries" },
    { id: "consistency", problem: "Data consistency", solution: "Synchronization and distributed transactions" },
    { id: "security", problem: "Security", solution: "Authentication and encryption" }
  ];

  function feedbackLine(text, tone) {
    return dom("p", {
      className: "try-feedback " + (tone || ""),
      attrs: { role: "status" },
      text: text
    });
  }

  function paintMonolith(host) {
    clearNode(host);
    const state = appState.lessonUi.monolith;
    const parts = STORE_PARTS.map((name) => {
      const down = state.crashed === name;
      const hot = state.spiked && name === "Payment";
      const classes = ["store-part"];
      if (down) classes.push("is-down");
      if (hot && state.split) classes.push("is-scaled");
      const bits = [dom("strong", { text: name })];
      if (state.split) bits.push(dom("span", { className: "store-db", text: name + " DB" }));
      if (down) bits.push(dom("span", { className: "store-flag", text: "Down" }));
      if (hot && state.split) bits.push(dom("span", { className: "store-flag flag-scale", text: "Scaled" }));
      return dom("div", { className: classes.join(" ") }, bits);
    });

    let board;
    if (!state.split) {
      const monoClass = "store-monolith" + (state.crashed ? " is-down" : "") + (state.spiked ? " is-scaled" : "");
      const notes = [dom("span", { className: "store-db", text: "One shared database" })];
      if (state.crashed) notes.push(dom("span", { className: "store-flag", text: "Whole store is down" }));
      if (state.spiked) notes.push(dom("span", { className: "store-flag flag-scale", text: "Scaling the whole app" }));
      board = dom("div", { className: monoClass }, [
        dom("p", { className: "store-kicker", text: "Online store — one application" }),
        dom("div", { className: "store-parts" }, parts),
        dom("div", { className: "store-notes" }, notes)
      ]);
    } else {
      board = dom("div", { className: "store-services" }, [
        dom("p", { className: "store-kicker", text: "Online store — independent services" }),
        dom("div", { className: "store-parts" }, parts)
      ]);
    }

    const crashSelect = dom("select", { className: "slide-jump", attrs: { "aria-label": "Feature to crash" } });
    STORE_PARTS.forEach((name) => {
      crashSelect.appendChild(dom("option", { value: name, text: name }));
    });
    if (state.crashed) crashSelect.value = state.crashed;

    host.appendChild(
      dom("section", { className: "card lesson-block" }, [
        dom("h3", { text: "Try it: Break the Monolith" }),
        dom("p", {
          className: "muted",
          text: "Start with one online store. Split it, crash a feature, or send a checkout traffic spike. This activity is ungraded."
        }),
        board,
        dom("div", { className: "slide-controls" }, [
          dom("button", {
            type: "button",
            className: "btn btn-emerald btn-sm",
            text: state.split ? "Put the monolith back" : "Split into microservices",
            on: {
              click: () => {
                state.split = !state.split;
                state.feedback = state.split
                  ? "Split. Each service does one job and has its own database, like stalls in a food court. They work together over the network."
                  : "Back to one program. Products, Cart, Payment, Orders, and Delivery share one codebase and one database, like one restaurant kitchen.";
                paintMonolith(host);
              }
            }
          }),
          crashSelect,
          dom("button", {
            type: "button",
            className: "btn btn-outline btn-sm",
            text: "Crash a feature",
            on: {
              click: () => {
                state.crashed = crashSelect.value;
                state.feedback = state.split
                  ? state.crashed + " is down. Fault isolation: the other services keep running."
                  : state.crashed + " failed inside the monolith. One bug can bring down the entire system, so the whole store is down.";
                paintMonolith(host);
              }
            }
          }),
          dom("button", {
            type: "button",
            className: "btn btn-outline btn-sm",
            text: "Traffic spike on checkout",
            on: {
              click: () => {
                state.spiked = true;
                state.feedback = state.split
                  ? "Checkout traffic spiked. Independent scaling: only Payment grows. Products, Cart, Orders, and Delivery stay the same size."
                  : "Checkout traffic spiked. In a monolith you cannot scale one feature, so the whole app has to scale.";
                paintMonolith(host);
              }
            }
          }),
          dom("button", {
            type: "button",
            className: "btn btn-ghost btn-sm",
            text: "Clear crash and spike",
            on: {
              click: () => {
                state.crashed = null;
                state.spiked = false;
                state.feedback = "The store is healthy again. Split it or leave it as one application and try another action.";
                paintMonolith(host);
              }
            }
          })
        ]),
        state.feedback ? feedbackLine(state.feedback, "tone-info") : null
      ])
    );
  }

  function paintDiscovery(host) {
    clearNode(host);
    const state = appState.lessonUi.discovery;
    const stepCard = (label, detail, done) =>
      dom("div", { className: "discover-step" + (done ? " is-done" : "") }, [
        dom("strong", { text: label }),
        dom("span", { text: detail })
      ]);

    host.appendChild(
      dom("section", { className: "card lesson-block" }, [
        dom("h3", { text: "Try it: Register, Discover, Connect" }),
        dom("p", {
          className: "muted",
          text: "The Order service needs Payment, but it does not know the address. Follow the three steps from the slides. This activity is ungraded."
        }),
        dom("div", { className: "discover-board" }, [
          stepCard(
            "Payment service",
            state.moved ? "Moved to a new server" : "Running on its own server",
            state.registered
          ),
          stepCard(
            "Registry",
            state.registered ? "Location on file: " + state.address : "No location registered yet",
            state.registered
          ),
          stepCard(
            "Order service",
            state.connected
              ? "Connected to " + state.address
              : state.discovered
                ? "Learned " + state.address + ", not connected yet"
                : "Looking for Payment",
            state.connected
          )
        ]),
        dom("div", { className: "slide-controls" }, [
          dom("button", {
            type: "button",
            className: "btn btn-emerald btn-sm",
            text: "1. Registration",
            on: {
              click: () => {
                state.registered = true;
                state.discovered = false;
                state.connected = false;
                state.feedback = "Registration: Payment registered its location (" + state.address + ").";
                paintDiscovery(host);
              }
            }
          }),
          dom("button", {
            type: "button",
            className: "btn btn-outline btn-sm",
            text: "2. Discovery",
            on: {
              click: () => {
                if (!state.registered) {
                  state.feedback = "Discovery needs a location first. A service registers its location, then another service can request it.";
                } else {
                  state.discovered = true;
                  state.connected = false;
                  state.feedback = "Discovery: Order requested Payment's location and received " + state.address + ".";
                }
                paintDiscovery(host);
              }
            }
          }),
          dom("button", {
            type: "button",
            className: "btn btn-outline btn-sm",
            text: "3. Connection",
            on: {
              click: () => {
                if (!state.discovered) {
                  state.feedback = "Connection uses the location from discovery. Register, then discover, then connect.";
                } else {
                  state.connected = true;
                  state.feedback = "Connection: Order uses " + state.address + " to communicate with Payment.";
                }
                paintDiscovery(host);
              }
            }
          }),
          dom("button", {
            type: "button",
            className: "btn btn-ghost btn-sm",
            text: "Change the IP address",
            on: {
              click: () => {
                state.address = state.address === "10.0.1.8:8080" ? "10.0.9.4:9090" : "10.0.1.8:8080";
                state.moved = true;
                state.discovered = false;
                state.connected = false;
                state.feedback = state.registered
                  ? "The IP and port changed to " + state.address + ". Registration was updated. Discover again — a saved old address would miss the service."
                  : "Payment moved to " + state.address + ". Register that new location before anyone can discover it.";
                paintDiscovery(host);
              }
            }
          })
        ]),
        state.feedback ? feedbackLine(state.feedback, "tone-info") : null
      ])
    );
  }

  function paintComm(host) {
    clearNode(host);
    const state = appState.lessonUi.comm;
    const scenes = {
      payment: {
        title: "Buying something online",
        steps: [
          "Order Service sends a payment request.",
          "Payment Service receives it.",
          "Order Service waits for the result.",
          "Payment responds: success or failure.",
          "Order continues based on that response."
        ],
        correct: "sync"
      },
      email: {
        title: "Ordering food online",
        steps: [
          "Order Service receives the order.",
          "It sends a message that the order was placed.",
          "Notification Service receives the message.",
          "Notification sends the email.",
          "Order does not wait for the email."
        ],
        correct: "async"
      }
    };
    const scene = scenes[state.scene] || scenes.payment;

    host.appendChild(
      dom("section", { className: "card lesson-block" }, [
        dom("h3", { text: "Try it: Wait or Don't Wait" }),
        dom("p", {
          className: "muted",
          text: "Pick the scene, then choose the communication type from the slides. Feedback is instant and ungraded."
        }),
        dom("div", { className: "slide-controls" }, [
          dom("button", {
            type: "button",
            className: "btn btn-sm " + (state.scene === "payment" ? "btn-emerald" : "btn-outline"),
            text: "Payment request",
            on: {
              click: () => {
                state.scene = "payment";
                state.feedback = "";
                paintComm(host);
              }
            }
          }),
          dom("button", {
            type: "button",
            className: "btn btn-sm " + (state.scene === "email" ? "btn-emerald" : "btn-outline"),
            text: "Order notification",
            on: {
              click: () => {
                state.scene = "email";
                state.feedback = "";
                paintComm(host);
              }
            }
          })
        ]),
        dom("div", { className: "comm-scene" }, [
          dom("h4", { text: scene.title }),
          dom(
            "ol",
            { className: "comm-steps" },
            scene.steps.map((step) => dom("li", { text: step }))
          ),
          dom("div", { className: "comm-flow", attrs: { "aria-hidden": "true" } }, [
            dom("span", { className: "comm-node", text: state.scene === "payment" ? "Order" : "Order" }),
            dom("span", { className: "comm-arrow", text: state.scene === "payment" ? "request, then wait" : "message, no wait" }),
            dom("span", { className: "comm-node", text: state.scene === "payment" ? "Payment" : "Message broker" }),
            state.scene === "email" ? dom("span", { className: "comm-arrow", text: "later" }) : null,
            state.scene === "email" ? dom("span", { className: "comm-node", text: "Notification" }) : null
          ])
        ]),
        dom("div", { className: "slide-controls" }, [
          dom("button", {
            type: "button",
            className: "btn btn-outline btn-sm",
            text: "This is synchronous",
            on: {
              click: () => {
                if (scene.correct === "sync") {
                  state.feedback =
                    "Right. Order sends a request and waits for Payment before continuing. The slides name REST API, HTTP/HTTPS, and gRPC for this style.";
                } else {
                  state.feedback =
                    "This scene is asynchronous. Order sends a message and does not wait for the email. The slides name RabbitMQ, Apache Kafka, and message queues.";
                }
                paintComm(host);
              }
            }
          }),
          dom("button", {
            type: "button",
            className: "btn btn-outline btn-sm",
            text: "This is asynchronous",
            on: {
              click: () => {
                if (scene.correct === "async") {
                  state.feedback =
                    "Right. Order does not wait for the notification. A message goes out, and Notification sends the email later.";
                } else {
                  state.feedback =
                    "This scene is synchronous. Order must wait for success or failure before it continues. If Payment is slow or down, Order is affected.";
                }
                paintComm(host);
              }
            }
          })
        ]),
        state.feedback ? feedbackLine(state.feedback, "tone-info") : null
      ])
    );
  }

  function paintChallenges(host) {
    clearNode(host);
    const state = appState.lessonUi.challenges;
    if (!state.order) state.order = shuffleArray(CHALLENGE_PAIRS.map((pair) => pair.id));
    const byId = {};
    CHALLENGE_PAIRS.forEach((pair) => {
      byId[pair.id] = pair;
    });

    host.appendChild(
      dom("section", { className: "card lesson-block" }, [
        dom("h3", { text: "Try it: Pair the Fix" }),
        dom("p", {
          className: "muted",
          text: "Select a problem, then select the solution the slides pair with it. Ungraded, with instant feedback."
        }),
        dom("div", { className: "pair-columns" }, [
          dom("div", null, [
            dom("p", { className: "card-micro-label", text: "Problems" }),
            dom(
              "div",
              { className: "pair-list" },
              CHALLENGE_PAIRS.map((pair) => {
                const done = Boolean(state.matched[pair.id]);
                return dom("button", {
                  type: "button",
                  className:
                    "pair-btn" +
                    (state.selected === pair.id ? " is-selected" : "") +
                    (done ? " is-done" : ""),
                  text: done ? pair.problem + " → " + pair.solution : pair.problem,
                  disabled: done,
                  on: {
                    click: () => {
                      state.selected = pair.id;
                      state.feedback = "Now choose the solution for " + pair.problem + ".";
                      paintChallenges(host);
                    }
                  }
                });
              })
            )
          ]),
          dom("div", null, [
            dom("p", { className: "card-micro-label", text: "Solutions" }),
            dom(
              "div",
              { className: "pair-list" },
              state.order.map((id) => {
                const pair = byId[id];
                const used = Boolean(state.matched[id]);
                return dom("button", {
                  type: "button",
                  className: "pair-btn" + (used ? " is-done" : ""),
                  text: pair.solution,
                  disabled: used,
                  on: {
                    click: () => {
                      if (!state.selected) {
                        state.feedback = "Select a problem first, then its solution.";
                      } else if (state.selected === id) {
                        state.matched[id] = true;
                        state.feedback = "Matched. The slides pair " + pair.problem + " with " + pair.solution + ".";
                        state.selected = null;
                      } else {
                        const wanted = byId[state.selected];
                        state.feedback =
                          "Not that pair. " + wanted.problem + " is matched with " + wanted.solution + ".";
                      }
                      paintChallenges(host);
                    }
                  }
                });
              })
            )
          ])
        ]),
        dom("button", {
          type: "button",
          className: "btn btn-ghost btn-sm",
          text: "Reset pairs",
          on: {
            click: () => {
              state.selected = null;
              state.matched = {};
              state.order = shuffleArray(CHALLENGE_PAIRS.map((pair) => pair.id));
              state.feedback = "Pairs cleared. Match each problem with the solution from the slide.";
              paintChallenges(host);
            }
          }
        }),
        state.feedback ? feedbackLine(state.feedback, "tone-info") : null
      ])
    );
  }

  function paintChecks(host, page) {
    clearNode(host);
    const saved = appState.lessonUi.checks[page.moduleId] || {};
    host.appendChild(
      dom("section", { className: "card lesson-block" }, [
        dom("h3", { text: "Check yourself" }),
        dom("p", { className: "muted", text: "Two or three questions from this lesson's slides. Ungraded, with instant feedback." }),
        dom(
          "div",
          { className: "check-list" },
          page.checks.map((item, qIndex) => {
            const picked = saved[qIndex];
            const answered = Number.isInteger(picked);
            return dom("fieldset", { className: "check-question" }, [
              dom("legend", { text: qIndex + 1 + ". " + item.q }),
              dom(
                "div",
                { className: "check-options" },
                item.options.map((option, optIndex) => {
                  let mark = "";
                  if (answered && optIndex === item.correct) mark = " is-correct";
                  else if (answered && optIndex === picked) mark = " is-wrong";
                  return dom("button", {
                    type: "button",
                    className: "check-option" + mark,
                    text: option,
                    on: {
                      click: () => {
                        if (!appState.lessonUi.checks[page.moduleId]) appState.lessonUi.checks[page.moduleId] = {};
                        appState.lessonUi.checks[page.moduleId][qIndex] = optIndex;
                        paintChecks(host, page);
                      }
                    }
                  });
                })
              ),
              answered
                ? feedbackLine(
                    (picked === item.correct ? "Correct. " : "Not quite. ") + item.why,
                    picked === item.correct ? "tone-ok" : "tone-bad"
                  )
                : null
            ]);
          })
        )
      ])
    );
  }

  function renderLessonCatalog(list) {
    appState.slideNav = null;
    if (LESSON_SLIDES.length === 0) {
      list.appendChild(dom("div", { className: "empty-state", text: "No lessons configured." }));
      return;
    }
    const grid = dom("div", { className: "lesson-catalog" });
    LESSON_SLIDES.forEach((slot) => {
      const page = LESSON_PAGES[slot.id];
      const done = page && appState.progress.completedModules.includes(page.moduleId);
      grid.appendChild(
        dom("article", { className: "card lesson-catalog-card" }, [
          dom("p", { className: "eyebrow", text: "Lesson " + slot.id }),
          dom("h2", { text: slot.title }),
          dom("p", { className: "muted", text: page ? page.objective : "" }),
          dom("p", { className: "small-meta muted", text: slot.count + " slides" }),
          dom("div", { className: "module-card-actions" }, [
            dom("span", {
              className: "pill " + (done ? "pill-success" : "pill-warning"),
              text: done ? "✓ Completed" : "Not complete"
            }),
            dom("button", {
              type: "button",
              className: "btn btn-emerald btn-sm",
              text: "Open lesson",
              attrs: { "data-open-lesson": String(slot.id) }
            })
          ])
        ])
      );
    });
    list.appendChild(grid);
  }

  function renderLessonDetail(list, slot) {
    const page = LESSON_PAGES[slot.id];
    const mod = page ? MODULES.find((item) => item.id === page.moduleId) : null;
    const done = mod ? appState.progress.completedModules.includes(mod.id) : false;
    const prev = LESSON_SLIDES.find((item) => item.id === slot.id - 1);
    const next = LESSON_SLIDES.find((item) => item.id === slot.id + 1);
    const viewerHost = dom("div", { className: "lesson-viewer-slot" });
    const tryHost = dom("div", { className: "lesson-try-slot" });
    const checkHost = dom("div", { className: "lesson-check-slot" });

    list.appendChild(
      dom("article", { className: "lesson-page" }, [
        dom("div", { className: "lesson-page-top" }, [
          dom("button", {
            type: "button",
            className: "btn btn-ghost btn-sm",
            text: "← All lessons",
            on: {
              click: () => {
                appState.lessonUi.openId = null;
                renderLessons();
              }
            }
          }),
          dom("span", {
            className: "pill " + (done ? "pill-success" : "pill-warning"),
            text: done ? "✓ Completed" : "Not complete"
          })
        ]),
        dom("header", { className: "lesson-page-head" }, [
          dom("p", { className: "eyebrow", text: "Lesson " + slot.id }),
          dom("h2", { text: slot.title }),
          dom("p", { className: "lesson-objective", text: page ? page.objective : "" })
        ]),
        viewerHost,
        dom("section", { className: "card lesson-block" }, [
          dom("h3", { text: "In short" }),
          dom(
            "ul",
            { className: "in-short-list" },
            (page ? page.inShort : []).map((point) => dom("li", { text: point }))
          )
        ]),
        tryHost,
        checkHost,
        dom("div", { className: "lesson-footer" }, [
          prev
            ? dom("button", {
                type: "button",
                className: "btn btn-outline",
                text: "← Previous lesson",
                attrs: { "data-open-lesson": String(prev.id) }
              })
            : dom("span", { className: "lesson-footer-spacer" }),
          mod
            ? dom("button", {
                type: "button",
                className: "btn " + (done ? "btn-outline" : "btn-success"),
                text: done ? "Mark lesson as incomplete" : "Mark lesson as complete",
                attrs: { "data-toggle-module": mod.id }
              })
            : null,
          next
            ? dom("button", {
                type: "button",
                className: "btn btn-emerald",
                text: "Next lesson →",
                attrs: { "data-open-lesson": String(next.id) }
              })
            : dom("span", { className: "lesson-footer-spacer" })
        ])
      ])
    );

    mountSlideViewer(viewerHost, slot);
    if (slot.id === 1) paintMonolith(tryHost);
    else if (slot.id === 2) paintDiscovery(tryHost);
    else if (slot.id === 3) paintComm(tryHost);
    else if (slot.id === 4) paintChallenges(tryHost);
    if (page) paintChecks(checkHost, page);
  }

  function renderLessons() {
    const list = document.getElementById("lessons-list");
    clearNode(list);
    const openId = appState.lessonUi.openId;
    const slot = LESSON_SLIDES.find((item) => item.id === openId);
    if (!slot) {
      renderLessonCatalog(list);
      return;
    }
    renderLessonDetail(list, slot);
  }

  // ==========================================================================
  // CLIENT-SERVER SIMULATOR (UNGRADED SANDBOX)
  // ==========================================================================
  function clearSimulatorTimers() {
    appState.simulator.timers.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    appState.simulator.timers = [];
  }

  function renderSimulatorSection() {
    const container = document.getElementById("simulator-workspace");
    if (!container) return;
    clearNode(container);

    const sim = appState.simulator;
    const isClientMode = sim.mode === "client";
    const selectedInst = sim.instances.find((i) => i.id === sim.selectedInstanceId) || sim.instances[0];

    const addSimLog = (line) => {
      sim.logs.unshift(line);
      if (sim.logs.length > 16) sim.logs.pop();
    };

    const scheduleStep = (delayMs, fn) => {
      const tid = setTimeout(() => {
        fn();
        if (appState.currentSection === "simulator") {
          renderSimulatorSection();
        }
      }, delayMs);
      sim.timers.push(tid);
    };

    const handleRegister = () => {
      if (selectedInst.registered) {
        sim.explainerTitle = `${selectedInst.label} is already registered`;
        sim.explainerText = `The Service Registry already has ${selectedInst.label} (${selectedInst.address}) in its directory.`;
        addSimLog(`Registry: ${selectedInst.label} is already registered (${selectedInst.address}).`);
      } else {
        selectedInst.registered = true;
        selectedInst.registryHealth = selectedInst.status === "UP" ? "HEALTHY" : "UNHEALTHY";
        sim.activeBoxes = ["registry"];
        sim.activeServiceId = selectedInst.id;
        sim.packetError = false;
        sim.packetText = `${selectedInst.label} → Service Registry: Register (${selectedInst.address})`;
        sim.explainerTitle = `Registered ${selectedInst.label}`;
        sim.explainerText = `${selectedInst.label} announced its address (${selectedInst.address}) to the Service Registry so callers can discover it.`;
        addSimLog(`${selectedInst.label} → Registry: REGISTER ${selectedInst.address}`);
      }
      renderSimulatorSection();
    };

    const handleDeregister = () => {
      if (!selectedInst.registered) {
        sim.explainerTitle = `${selectedInst.label} is not registered`;
        sim.explainerText = `${selectedInst.label} is already absent from the Service Registry.`;
        addSimLog(`Registry: ${selectedInst.label} is already deregistered.`);
      } else {
        selectedInst.registered = false;
        sim.activeBoxes = ["registry"];
        sim.activeServiceId = selectedInst.id;
        sim.packetError = false;
        sim.packetText = `${selectedInst.label} → Service Registry: Deregister cleanly`;
        sim.explainerTitle = `Deregistered ${selectedInst.label}`;
        sim.explainerText = `Before shutting down or scaling in, ${selectedInst.label} told the Service Registry to remove its address so traffic stops immediately.`;
        addSimLog(`${selectedInst.label} → Registry: DEREGISTER (${selectedInst.address})`);
      }
      renderSimulatorSection();
    };

    const handleCrash = () => {
      if (selectedInst.status === "CRASHED") {
        sim.explainerTitle = `${selectedInst.label} is already crashed`;
        sim.explainerText = "Try clicking Restart a service to bring it back online, or Send request to test failover.";
        renderSimulatorSection();
        return;
      }
      selectedInst.status = "CRASHED";
      selectedInst.healthCountdown = 3;
      sim.activeBoxes = [];
      sim.activeServiceId = selectedInst.id;
      sim.packetError = true;
      sim.packetText = `✕ ${selectedInst.label} crashed unexpectedly! Heartbeats stopped.`;
      sim.explainerTitle = `${selectedInst.label} crashed!`;
      sim.explainerText = `${selectedInst.label} stopped sending heartbeats without deregistering. For the next 3 seconds, the Registry still lists it as Healthy (stale) until the health check expires and marks it Unhealthy.`;
      addSimLog(`Crash: ${selectedInst.label} (${selectedInst.address}) stopped responding! Health check countdown: 3s.`);

      // 3-second simulated health-check grace period before Registry marks Unhealthy
      const intervalId = setInterval(() => {
        if (selectedInst.status !== "CRASHED") {
          clearInterval(intervalId);
          return;
        }
        selectedInst.healthCountdown -= 1;
        if (selectedInst.healthCountdown <= 0) {
          clearInterval(intervalId);
          if (selectedInst.registered) {
            selectedInst.registryHealth = "UNHEALTHY";
            addSimLog(`Registry Health Check: ${selectedInst.label} missed heartbeats → marked Unhealthy (removed from lookups).`);
            sim.explainerTitle = `Registry marked ${selectedInst.label} Unhealthy`;
            sim.explainerText = `After missed heartbeats, the Service Registry marked ${selectedInst.label} as Unhealthy and stopped returning it in future lookups.`;
            sim.packetText = `Registry Health Check → ${selectedInst.label} marked Unhealthy`;
          }
        }
        if (appState.currentSection === "simulator") renderSimulatorSection();
      }, 1000);
      sim.timers.push(intervalId);
      renderSimulatorSection();
    };

    const handleRestart = () => {
      selectedInst.status = "UP";
      selectedInst.healthCountdown = 0;
      selectedInst.registered = true;
      selectedInst.registryHealth = "HEALTHY";
      sim.activeBoxes = ["registry"];
      sim.activeServiceId = selectedInst.id;
      sim.packetError = false;
      sim.packetText = `✓ ${selectedInst.label} restarted & passed health check (Healthy)`;
      sim.explainerTitle = `${selectedInst.label} is back online`;
      sim.explainerText = `${selectedInst.label} booted up, resumed heartbeats, and re-registered with the Service Registry as Healthy.`;
      addSimLog(`${selectedInst.label} restarted → Registry: Healthy (${selectedInst.address})`);
      renderSimulatorSection();
    };

    const handleSendRequest = () => {
      if (sim.animating) return;
      sim.animating = true;
      sim.packetError = false;
      const targetServiceName = selectedInst.serviceName;
      const endpoint = selectedInst.endpoint;

      // Candidates currently returned by the Service Registry (registered & not yet marked UNHEALTHY)
      const registryCandidates = sim.instances.filter(
        (i) => i.serviceName === targetServiceName && i.registered && i.registryHealth === "HEALTHY"
      );

      let chosen = null;
      if (registryCandidates.length > 0) {
        const pickIdx = sim.rrOrderIndex % registryCandidates.length;
        sim.rrOrderIndex += 1;
        chosen = registryCandidates[pickIdx];
      }

      if (isClientMode) {
        // Step 1: Client -> Registry
        sim.activeBoxes = ["client", "registry"];
        sim.activeServiceId = null;
        sim.packetText = `Client → Service Registry: "Where is ${targetServiceName}?"`;
        sim.explainerTitle = "Step 1 (Client-Side): Client asks Service Registry";
        sim.explainerText = `In Client-Side Discovery, the Client skips the Load Balancer and directly asks the Service Registry for live addresses of ${targetServiceName}.`;
        addSimLog(`Client → Registry: where is ${targetServiceName}?`);
        renderSimulatorSection();

        scheduleStep(700, () => {
          if (!chosen) {
            sim.animating = false;
            sim.activeBoxes = ["registry", "client"];
            sim.packetError = true;
            sim.packetText = `Registry → Client: 0 healthy ${targetServiceName} instances found!`;
            sim.explainerTitle = "No healthy instances available";
            sim.explainerText = `The Service Registry found no healthy, registered ${targetServiceName} instances. Register or restart one to succeed.`;
            addSimLog(`Registry → Client: no healthy ${targetServiceName} available (503).`);
            return;
          }

          sim.activeBoxes = ["registry", "client"];
          sim.packetText = `Registry → Client: ${chosen.address} (${chosen.label})`;
          sim.explainerTitle = "Step 2: Registry returns instance address";
          sim.explainerText = `The Service Registry replies with ${chosen.label}'s IP and port (${chosen.address}).`;
          addSimLog(`Registry → Client: ${chosen.address}`);
        });

        if (chosen) {
          scheduleStep(1400, () => {
            sim.activeBoxes = ["client"];
            sim.activeServiceId = chosen.id;
            sim.packetText = `Client → ${chosen.label} (${chosen.address}): ${endpoint}`;
            addSimLog(`Client → ${chosen.label}: ${endpoint}`);

            if (chosen.status === "UP") {
              sim.explainerTitle = `Step 3: ${chosen.label} responds 200 OK`;
              sim.explainerText = `The Client connected directly to ${chosen.label} at ${chosen.address} and received a successful 200 OK response!`;
              scheduleStep(650, () => {
                sim.animating = false;
                sim.packetText = `✓ ${chosen.label} → Client: 200 OK`;
                addSimLog(`${chosen.label} → Client: 200 OK`);
              });
            } else {
              // Stale entry hit before health check evicted it -> failover!
              const backup = registryCandidates.find((i) => i.id !== chosen.id && i.status === "UP");
              sim.packetError = true;
              sim.explainerTitle = `${chosen.label} crashed! Retrying...`;
              sim.explainerText = `${chosen.label} had crashed before the health check marked it Unhealthy, so there was no response. The Client retries with another instance!`;
              addSimLog(`${chosen.label} crashed, no response, retrying with another instance...`);

              scheduleStep(800, () => {
                sim.animating = false;
                if (backup) {
                  sim.activeServiceId = backup.id;
                  sim.packetError = false;
                  sim.packetText = `✓ Failover: Client → ${backup.label} (${backup.address}): 200 OK`;
                  sim.explainerTitle = `Failover succeeded on ${backup.label}`;
                  sim.explainerText = `The retry routed to healthy ${backup.label} (${backup.address}) and succeeded with 200 OK.`;
                  addSimLog(`Client → ${backup.label} (${backup.address}): ${endpoint} → 200 OK`);
                } else {
                  sim.packetError = true;
                  sim.packetText = `✕ Failed: No healthy ${targetServiceName} instances left (503)`;
                  sim.explainerTitle = "Request failed (503 Service Unavailable)";
                  sim.explainerText = `Every ${targetServiceName} instance is crashed or deregistered. Click Restart a service or Register service.`;
                  addSimLog(`Client: retry failed — no healthy ${targetServiceName} available (503).`);
                }
              });
            }
          });
        }
      } else {
        // Server-Side Discovery: Client -> API Gateway / LB -> Service Registry -> LB -> Service
        sim.activeBoxes = ["client", "gateway"];
        sim.activeServiceId = null;
        sim.packetText = `Client → API Gateway / LB: ${endpoint}`;
        sim.explainerTitle = "Step 1 (Server-Side): Client calls Load Balancer";
        sim.explainerText = `In Server-Side Discovery, the Client simply sends "${endpoint}" to the API Gateway / Load Balancer without knowing where services live.`;
        addSimLog(`Client → API Gateway / LB: ${endpoint}`);
        renderSimulatorSection();

        scheduleStep(650, () => {
          sim.activeBoxes = ["gateway", "registry"];
          sim.packetText = `API Gateway / LB → Registry: "Where is ${targetServiceName}?"`;
          sim.explainerTitle = "Step 2: Load Balancer queries Service Registry";
          sim.explainerText = `The API Gateway / Load Balancer asks the Service Registry for a healthy ${targetServiceName} address.`;
          addSimLog(`API Gateway / LB → Registry: where is ${targetServiceName}?`);
        });

        scheduleStep(1300, () => {
          if (!chosen) {
            sim.animating = false;
            sim.activeBoxes = ["registry", "gateway", "client"];
            sim.packetError = true;
            sim.packetText = `Registry → LB → Client: 503 No healthy ${targetServiceName}`;
            sim.explainerTitle = "No healthy instances available";
            sim.explainerText = `The Service Registry has no healthy ${targetServiceName} instances, so the Load Balancer returns 503 Service Unavailable.`;
            addSimLog(`Registry → LB: 0 healthy instances → Client receives 503.`);
            return;
          }
          sim.activeBoxes = ["registry", "gateway"];
          sim.packetText = `Registry → API Gateway / LB: ${chosen.address}`;
          sim.explainerTitle = "Step 3: Registry replies to Load Balancer";
          sim.explainerText = `The Registry gives ${chosen.address} to the Load Balancer.`;
          addSimLog(`Registry → API Gateway / LB: ${chosen.address}`);
        });

        if (chosen) {
          scheduleStep(1950, () => {
            sim.activeBoxes = ["gateway"];
            sim.activeServiceId = chosen.id;
            sim.packetText = `API Gateway / LB → ${chosen.label} (${chosen.address}): ${endpoint}`;
            addSimLog(`API Gateway / LB → ${chosen.label}: ${endpoint}`);

            if (chosen.status === "UP") {
              sim.explainerTitle = `Step 4: ${chosen.label} responds 200 OK`;
              sim.explainerText = `The Load Balancer forwarded the call to ${chosen.label} and returned 200 OK back to the Client.`;
              scheduleStep(650, () => {
                sim.animating = false;
                sim.activeBoxes = ["gateway", "client"];
                sim.packetText = `✓ ${chosen.label} → LB → Client: 200 OK`;
                addSimLog(`${chosen.label} → LB → Client: 200 OK`);
              });
            } else {
              const backup = registryCandidates.find((i) => i.id !== chosen.id && i.status === "UP");
              sim.packetError = true;
              sim.explainerTitle = `${chosen.label} crashed! Load Balancer retrying...`;
              sim.explainerText = `${chosen.label} did not respond, so the Load Balancer retries with another healthy instance automatically.`;
              addSimLog(`${chosen.label} crashed, no response, LB retrying with another instance...`);

              scheduleStep(800, () => {
                sim.animating = false;
                if (backup) {
                  sim.activeServiceId = backup.id;
                  sim.activeBoxes = ["gateway", "client"];
                  sim.packetError = false;
                  sim.packetText = `✓ LB Failover → ${backup.label} → Client: 200 OK`;
                  sim.explainerTitle = `Load Balancer failover succeeded on ${backup.label}`;
                  sim.explainerText = `The Load Balancer transparently retried on ${backup.label} (${backup.address}) and returned 200 OK to the Client.`;
                  addSimLog(`LB → ${backup.label} (${backup.address}): ${endpoint} → 200 OK`);
                } else {
                  sim.packetError = true;
                  sim.packetText = `✕ LB → Client: 503 No healthy ${targetServiceName}`;
                  sim.explainerTitle = "503 Service Unavailable";
                  sim.explainerText = `All ${targetServiceName} instances are down or unregistered.`;
                  addSimLog(`LB → Client: 503 Service Unavailable.`);
                }
              });
            }
          });
        }
      }
    };

    const handleReset = () => {
      clearSimulatorTimers();
      appState.simulator = createInitialSimulatorState();
      renderSimulatorSection();
    };

    // Controls Toolbar (Mode Toggle + Target Instance Select)
    const targetSelect = dom(
      "select",
      {
        id: "sim-target-select",
        className: "sim-select",
        on: {
          change: (e) => {
            sim.selectedInstanceId = e.target.value;
            renderSimulatorSection();
          }
        }
      },
      sim.instances.map((inst) =>
        dom("option", {
          value: inst.id,
          selected: inst.id === sim.selectedInstanceId,
          text: `${inst.label} (${inst.address})`
        })
      )
    );

    container.appendChild(
      dom("div", { className: "sim-toolbar" }, [
        dom("div", { className: "mode-toggle", role: "group", attrs: { "aria-label": "Discovery mode" } }, [
          dom("button", {
            type: "button",
            className: `mode-btn ${isClientMode ? "active" : ""}`,
            text: "Client-side discovery",
            on: {
              click: () => {
                if (sim.mode !== "client" && !sim.animating) {
                  sim.mode = "client";
                  sim.activeBoxes = ["client", "registry"];
                  sim.packetError = false;
                  sim.packetText = "Client-side mode: Client queries the Service Registry directly.";
                  sim.explainerTitle = "Switched to Client-side discovery";
                  sim.explainerText =
                    "In Client-side discovery, the Client queries the Service Registry itself and connects straight to the chosen service instance.";
                  addSimLog("Mode switched → Client-side discovery.");
                  renderSimulatorSection();
                }
              }
            }
          }),
          dom("button", {
            type: "button",
            className: `mode-btn ${!isClientMode ? "active" : ""}`,
            text: "Server-side discovery",
            on: {
              click: () => {
                if (sim.mode !== "server" && !sim.animating) {
                  sim.mode = "server";
                  sim.activeBoxes = ["gateway", "registry"];
                  sim.packetError = false;
                  sim.packetText = "Server-side mode: API Gateway / Load Balancer queries the Registry.";
                  sim.explainerTitle = "Switched to Server-side discovery";
                  sim.explainerText =
                    "In Server-side discovery, the Client calls the API Gateway / Load Balancer, which queries the Service Registry and forwards traffic.";
                  addSimLog("Mode switched → Server-side discovery.");
                  renderSimulatorSection();
                }
              }
            }
          })
        ]),
        dom("div", { className: "sim-target-wrap" }, [
          dom("label", { className: "sim-target-label", htmlFor: "sim-target-select", text: "Target Service:" }),
          targetSelect
        ])
      ])
    );

    // 6 Required Action Buttons
    container.appendChild(
      dom("div", { className: "sim-action-bar" }, [
        dom("button", { type: "button", className: "btn btn-secondary btn-sm", text: "Register service", on: { click: handleRegister } }),
        dom("button", { type: "button", className: "btn btn-outline btn-sm", text: "Deregister service", on: { click: handleDeregister } }),
        dom("button", {
          type: "button",
          className: "btn btn-emerald btn-sm",
          disabled: sim.animating,
          text: sim.animating ? "Sending..." : "Send request",
          on: { click: handleSendRequest }
        }),
        dom("button", { type: "button", className: "btn btn-danger btn-sm", text: "Crash a service", on: { click: handleCrash } }),
        dom("button", { type: "button", className: "btn btn-success btn-sm", text: "Restart a service", on: { click: handleRestart } }),
        dom("button", { type: "button", className: "btn btn-ghost btn-sm", text: "Reset", on: { click: handleReset } })
      ])
    );

    // Diagram + "What's happening?" side-by-side
    const registeredCount = sim.instances.filter((i) => i.registered).length;
    const healthyCount = sim.instances.filter((i) => i.registered && i.registryHealth === "HEALTHY").length;

    const serviceCards = sim.instances.map((inst) => {
      const isCrashed = inst.status === "CRASHED";
      const isDereg = !inst.registered;
      const isSelected = inst.id === sim.selectedInstanceId;
      const isActive = inst.id === sim.activeServiceId;

      let healthLabel = "✓ Healthy";
      let healthPill = "pill-success";
      if (!inst.registered) {
        healthLabel = "Not Registered";
        healthPill = "";
      } else if (inst.registryHealth === "UNHEALTHY") {
        healthLabel = "✕ Unhealthy";
        healthPill = "pill-danger";
      } else if (isCrashed) {
        healthLabel = `⚠ Crashed (Unhealthy in ${inst.healthCountdown}s)`;
        healthPill = "pill-warning";
      }

      return dom(
        "div",
        {
          className: `sim-service-card ${isActive ? "is-active" : ""} ${isCrashed ? "is-crashed" : ""} ${isDereg ? "is-deregistered" : ""}`
        },
        [
          dom("div", { className: "sim-box-title", text: `${inst.label}${isSelected ? " ★" : ""}` }),
          dom("span", { className: "sim-service-addr", text: `${inst.address} • ${inst.endpoint}` }),
          dom("span", { className: `pill ${healthPill}`, text: healthLabel })
        ]
      );
    });

    container.appendChild(
      dom("div", { className: "sim-stage" }, [
        dom("div", { className: "sim-diagram" }, [
          dom("div", { className: "sim-diagram-head" }, [
            dom("h3", { text: `Architecture Diagram (${isClientMode ? "Client-side" : "Server-side"})` }),
            dom("span", { className: "pill", text: `${healthyCount}/${registeredCount} Healthy in Registry` })
          ]),
          dom("div", { className: "sim-top-nodes" }, [
            dom("div", { className: `sim-box ${sim.activeBoxes.includes("client") ? "is-active" : ""}` }, [
              dom("span", { className: "sim-box-title", text: "Client" }),
              dom("span", {
                className: "sim-box-sub",
                text: isClientMode ? "Queries Registry directly" : "Sends calls to Gateway/LB"
              })
            ]),
            dom(
              "div",
              {
                className: `sim-box ${sim.activeBoxes.includes("gateway") ? "is-active" : ""} ${isClientMode ? "is-bypassed" : ""}`
              },
              [
                dom("span", { className: "sim-box-title", text: "API Gateway / Load Balancer" }),
                dom("span", {
                  className: "sim-box-sub",
                  text: isClientMode ? "Bypassed in Client-side mode" : "Queries Registry & routes"
                })
              ]
            ),
            dom("div", { className: `sim-box ${sim.activeBoxes.includes("registry") ? "is-active" : ""}` }, [
              dom("span", { className: "sim-box-title", text: "Service Registry" }),
              dom("span", { className: "sim-box-sub", text: `${registeredCount} registered • Health checks` })
            ])
          ]),
          dom("div", {
            className: `sim-packet-banner ${sim.animating ? "is-animating" : ""} ${sim.packetError ? "is-error" : ""}`,
            text: sim.packetText
          }),
          dom("div", { className: "sim-services-row" }, serviceCards)
        ]),
        dom("aside", { className: "sim-explainer", attrs: { "aria-label": "What's happening explanation" } }, [
          dom("p", { className: "eyebrow", text: "What's happening?" }),
          dom("h3", { text: sim.explainerTitle }),
          dom("p", { className: "sim-explainer-text", text: sim.explainerText }),
          dom("div", { className: "sim-legend" }, [
            dom("span", { text: "★ = Target selected in dropdown above" }),
            dom("span", { text: "Health check: Crashing a service stops heartbeats; after 3s the Registry marks it Unhealthy and stops returning it." })
          ])
        ])
      ])
    );

    // Live Event Log
    container.appendChild(
      dom(
        "div",
        { className: "sim-log", attrs: { "aria-label": "Live simulator event log" } },
        sim.logs.map((line) => dom("div", { className: "sim-log-line", text: line }))
      )
    );

    // Client-side vs Server-side Summary
    container.appendChild(
      dom("div", { className: "compare-grid" }, [
        dom("div", { className: "compare-box" }, [
          dom("h4", { text: "Client-side discovery" }),
          dom("p", {
            className: "compare-text",
            text: "Client asks the Service Registry directly and sends traffic straight to the service instance (fewer hops, smarter client)."
          })
        ]),
        dom("div", { className: "compare-box" }, [
          dom("h4", { text: "Server-side discovery" }),
          dom("p", {
            className: "compare-text",
            text: "Client calls the API Gateway / Load Balancer, which checks the Service Registry and routes traffic (simpler, language-agnostic client)."
          })
        ])
      ])
    );
  }

  // ==========================================================================
  // CRAYON CERTIFICATE SVG & PROGRESS PAGE
  // ==========================================================================
  function buildCrayonCertificateSvg() {
    const svg = svgEl("svg", {
      class: "crayon-cert-art",
      viewBox: "0 0 1000 710",
      preserveAspectRatio: "none",
      "aria-hidden": "true"
    });

    svg.appendChild(
      svgEl("defs", null, [
        svgEl("filter", { id: "crayon-rough", x: "-5%", y: "-5%", width: "110%", height: "110%" }, [
          svgEl("feTurbulence", { type: "fractalNoise", baseFrequency: "0.06", numOctaves: "3", result: "noise" }),
          svgEl("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "2.8", xChannelSelector: "R", yChannelSelector: "G" })
        ])
      ])
    );

    svg.appendChild(svgEl("rect", { x: "0", y: "0", width: "1000", height: "710", fill: "#fdf9ec" }));
    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("rect", { x: "18", y: "18", width: "964", height: "674", fill: "none", stroke: "#df4f45", "stroke-width": "7", rx: "4" }),
        svgEl("rect", { x: "33", y: "33", width: "934", height: "644", fill: "none", stroke: "#4a82d1", "stroke-width": "6", rx: "3" })
      ])
    );
    svg.appendChild(
      svgEl("rect", {
        x: "48",
        y: "48",
        width: "904",
        height: "614",
        fill: "none",
        stroke: "#ecc146",
        "stroke-width": "4.5",
        "stroke-dasharray": "1 13",
        "stroke-linecap": "round"
      })
    );

    svg.appendChild(
      svgEl("polygon", {
        points: "500,19 505,30 517,31 508,39 510,51 500,45 490,51 492,39 483,31 495,30",
        fill: "#df4f45",
        stroke: "#b8372e",
        "stroke-width": "2",
        filter: "url(#crayon-rough)"
      })
    );

    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("line", { x1: "112", y1: "44", x2: "112", y2: "66", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "112", y1: "168", x2: "112", y2: "190", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "40", y1: "118", x2: "62", y2: "118", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "162", y1: "118", x2: "184", y2: "118", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "60", y1: "68", x2: "76", y2: "84", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "148", y1: "152", x2: "164", y2: "168", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "164", y1: "68", x2: "148", y2: "84", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "76", y1: "152", x2: "60", y2: "168", stroke: "#f29f2c", "stroke-width": "4.5", "stroke-linecap": "round" }),
        svgEl("circle", { cx: "112", cy: "118", r: "40", fill: "#fdd85d", stroke: "#f29f2c", "stroke-width": "4" }),
        svgEl("circle", { cx: "99", cy: "111", r: "3", fill: "#4d3b1e" }),
        svgEl("circle", { cx: "125", cy: "111", r: "3", fill: "#4d3b1e" }),
        svgEl("path", { d: "M97 126 Q112 141 127 126", fill: "none", stroke: "#df4f45", "stroke-width": "3.8", "stroke-linecap": "round" })
      ])
    );

    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("path", { d: "M800 156 A72 72 0 0 1 944 156", fill: "none", stroke: "#df4f45", "stroke-width": "9.5", "stroke-linecap": "round" }),
        svgEl("path", { d: "M810 156 A62 62 0 0 1 934 156", fill: "none", stroke: "#f29b38", "stroke-width": "9.5", "stroke-linecap": "round" }),
        svgEl("path", { d: "M820 156 A52 52 0 0 1 924 156", fill: "none", stroke: "#f4d142", "stroke-width": "9.5", "stroke-linecap": "round" }),
        svgEl("path", { d: "M830 156 A42 42 0 0 1 914 156", fill: "none", stroke: "#52b755", "stroke-width": "9.5", "stroke-linecap": "round" }),
        svgEl("path", { d: "M840 156 A32 32 0 0 1 904 156", fill: "none", stroke: "#4a82d1", "stroke-width": "9.5", "stroke-linecap": "round" }),
        svgEl("path", { d: "M784 166 C784 154 795 148 804 152 C808 142 823 142 828 152 C837 150 845 157 844 166 Z", fill: "#ffffff", stroke: "#7ca8dc", "stroke-width": "2.8" }),
        svgEl("path", { d: "M916 166 C916 156 924 150 932 153 C937 143 952 144 956 154 C966 153 972 159 971 166 Z", fill: "#ffffff", stroke: "#7ca8dc", "stroke-width": "2.8" })
      ])
    );

    const stars = [
      ["290,58 296,73 312,74 300,84 304,100 290,91 276,100 280,84 268,74 284,73", "#fdd85d", "#e2a829"],
      ["722,60 728,74 742,75 731,84 734,98 722,90 710,98 713,84 702,75 716,74", "#f48fb1", "#d85b86"],
      ["150,276 156,291 172,292 160,302 164,318 150,309 136,318 140,302 128,292 144,291", "#7fc8f0", "#4a82d1"],
      ["852,302 858,317 874,318 862,328 866,344 852,335 838,344 842,328 830,318 846,317", "#9be26f", "#52b755"],
      ["154,446 159,459 172,460 162,468 165,481 154,473 143,481 146,468 136,460 149,459", "#f5a242", "#cc7219"],
      ["830,438 835,450 848,451 838,459 841,472 830,464 819,472 822,459 812,451 825,450", "#be9be8", "#7f4cc9"]
    ];
    svg.appendChild(
      svgEl(
        "g",
        { filter: "url(#crayon-rough)" },
        stars.map(([pts, fill, stroke]) => svgEl("polygon", { points: pts, fill: fill, stroke: stroke, "stroke-width": "2.5" }))
      )
    );

    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("circle", { cx: "882", cy: "536", r: "50", fill: "#fdd864", stroke: "#ebb234", "stroke-width": "4" }),
        svgEl("circle", { cx: "882", cy: "536", r: "42", fill: "none", stroke: "#e6a828", "stroke-width": "1.5" }),
        svgEl(
          "text",
          {
            x: "882",
            y: "534",
            "text-anchor": "middle",
            transform: "rotate(-8 882 534)",
            fill: "#7c4d10",
            "font-family": "Comic Sans MS, Chalkboard SE, cursive, sans-serif",
            "font-size": "28",
            "font-weight": "800"
          },
          ["A+"]
        ),
        svgEl(
          "text",
          {
            x: "882",
            y: "557",
            "text-anchor": "middle",
            transform: "rotate(-6 882 557)",
            fill: "#7c4d10",
            "font-family": "Comic Sans MS, Chalkboard SE, cursive, sans-serif",
            "font-size": "13",
            "font-weight": "700"
          },
          ["Great job!"]
        )
      ])
    );

    svg.appendChild(
      svgEl("polyline", {
        filter: "url(#crayon-rough)",
        fill: "none",
        stroke: "#52b755",
        "stroke-width": "3.8",
        "stroke-linejoin": "round",
        points:
          "56,658 64,630 72,658 80,626 88,658 96,632 104,658 112,625 120,658 128,632 136,658 144,626 152,658 160,632 168,658 176,626 184,658 192,630 200,658 208,625 216,658 224,630 232,658 240,625 248,658 256,632 264,658 272,626 280,658 288,632 296,658 304,625 312,658 320,630 328,658 336,626 344,658 352,632 360,658 368,626 376,658 384,630 392,658 400,626 408,658 416,632 424,658 432,625 440,658 448,632 456,658 464,626 472,658 480,630 488,658 496,625 504,658 512,632 520,658 528,626 536,658 544,630 552,658 560,626 568,658 576,632 584,658 592,625 600,658 608,632 616,658 624,626 632,658 640,630 648,658 656,626 664,658 672,632 680,658 688,625 696,658 704,630 712,658 720,626 728,658 736,632 744,658 752,625 760,658 768,630 776,658 784,626 792,658 800,632 808,658 816,625 824,658 832,632 840,658 848,626 856,658 864,630 872,658 880,626 888,658 896,632 904,658 912,625 920,658 928,630 936,658 944,628 948,658"
      })
    );

    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("line", { x1: "106", y1: "600", x2: "106", y2: "656", stroke: "#52b755", "stroke-width": "4" }),
        svgEl("ellipse", { cx: "95", cy: "634", rx: "10", ry: "5", transform: "rotate(-25 95 634)", fill: "#7ed968", stroke: "#52b755", "stroke-width": "2" }),
        svgEl("circle", { cx: "106", cy: "566", r: "10", fill: "#f497b8", stroke: "#6c4d5b", "stroke-width": "2" }),
        svgEl("circle", { cx: "120", cy: "576", r: "10", fill: "#f497b8", stroke: "#6c4d5b", "stroke-width": "2" }),
        svgEl("circle", { cx: "115", cy: "591", r: "10", fill: "#f497b8", stroke: "#6c4d5b", "stroke-width": "2" }),
        svgEl("circle", { cx: "97", cy: "591", r: "10", fill: "#f497b8", stroke: "#6c4d5b", "stroke-width": "2" }),
        svgEl("circle", { cx: "92", cy: "576", r: "10", fill: "#f497b8", stroke: "#6c4d5b", "stroke-width": "2" }),
        svgEl("circle", { cx: "106", cy: "580", r: "8", fill: "#fdd85d", stroke: "#d49d2a", "stroke-width": "2" })
      ])
    );

    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("path", { d: "M188 634 Q205 604 228 628 Q248 648 268 608", fill: "none", stroke: "#9b63d6", "stroke-width": "3.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "232", y1: "556", x2: "232", y2: "656", stroke: "#52b755", "stroke-width": "4.5" }),
        svgEl("ellipse", { cx: "220", cy: "616", rx: "11", ry: "5.5", transform: "rotate(-25 220 616)", fill: "#7ed968", stroke: "#52b755", "stroke-width": "2" }),
        svgEl("circle", { cx: "232", cy: "518", r: "11", fill: "#f6aa47", stroke: "#7d5324", "stroke-width": "2" }),
        svgEl("circle", { cx: "247", cy: "528", r: "11", fill: "#f6aa47", stroke: "#7d5324", "stroke-width": "2" }),
        svgEl("circle", { cx: "242", cy: "544", r: "11", fill: "#f6aa47", stroke: "#7d5324", "stroke-width": "2" }),
        svgEl("circle", { cx: "222", cy: "544", r: "11", fill: "#f6aa47", stroke: "#7d5324", "stroke-width": "2" }),
        svgEl("circle", { cx: "217", cy: "528", r: "11", fill: "#f6aa47", stroke: "#7d5324", "stroke-width": "2" }),
        svgEl("circle", { cx: "232", cy: "532", r: "9", fill: "#fdd85d", stroke: "#d49d2a", "stroke-width": "2" })
      ])
    );

    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("path", { d: "M726 628 Q748 596 768 624 Q786 648 806 608", fill: "none", stroke: "#f28ab2", "stroke-width": "3.5", "stroke-linecap": "round" }),
        svgEl("line", { x1: "792", y1: "588", x2: "792", y2: "656", stroke: "#52b755", "stroke-width": "4" }),
        svgEl("ellipse", { cx: "803", cy: "624", rx: "10", ry: "5", transform: "rotate(25 803 624)", fill: "#7ed968", stroke: "#52b755", "stroke-width": "2" }),
        svgEl("circle", { cx: "792", cy: "552", r: "10", fill: "#b48de6", stroke: "#5b467a", "stroke-width": "2" }),
        svgEl("circle", { cx: "806", cy: "562", r: "10", fill: "#b48de6", stroke: "#5b467a", "stroke-width": "2" }),
        svgEl("circle", { cx: "801", cy: "577", r: "10", fill: "#b48de6", stroke: "#5b467a", "stroke-width": "2" }),
        svgEl("circle", { cx: "783", cy: "577", r: "10", fill: "#b48de6", stroke: "#5b467a", "stroke-width": "2" }),
        svgEl("circle", { cx: "778", cy: "562", r: "10", fill: "#b48de6", stroke: "#5b467a", "stroke-width": "2" }),
        svgEl("circle", { cx: "792", cy: "566", r: "8", fill: "#fdd85d", stroke: "#d49d2a", "stroke-width": "2" })
      ])
    );

    svg.appendChild(
      svgEl("g", { filter: "url(#crayon-rough)" }, [
        svgEl("line", { x1: "944", y1: "606", x2: "944", y2: "656", stroke: "#52b755", "stroke-width": "4" }),
        svgEl("circle", { cx: "944", cy: "572", r: "9.5", fill: "#82c9f0", stroke: "#456f8c", "stroke-width": "2" }),
        svgEl("circle", { cx: "957", cy: "582", r: "9.5", fill: "#82c9f0", stroke: "#456f8c", "stroke-width": "2" }),
        svgEl("circle", { cx: "952", cy: "596", r: "9.5", fill: "#82c9f0", stroke: "#456f8c", "stroke-width": "2" }),
        svgEl("circle", { cx: "936", cy: "596", r: "9.5", fill: "#82c9f0", stroke: "#456f8c", "stroke-width": "2" }),
        svgEl("circle", { cx: "931", cy: "582", r: "9.5", fill: "#82c9f0", stroke: "#456f8c", "stroke-width": "2" }),
        svgEl("circle", { cx: "944", cy: "586", r: "7.5", fill: "#fdd85d", stroke: "#d49d2a", "stroke-width": "2" })
      ])
    );

    return svg;
  }

  function renderProgressPage() {
    const stats = computeOverallStats();
    const summaryContainer = document.getElementById("progress-summary-cards");
    clearNode(summaryContainer);

    const kpis = [
      ["Overall Completion", `${stats.overallPct}%`, `${stats.modulesDone + stats.activitiesDone} of ${stats.totalModules + stats.totalActivities} items done`],
      ["Modules Completed", `${stats.modulesDone} / ${stats.totalModules}`, "Mark complete on Dashboard or Lessons"],
      ["Graded Activities", `${stats.activitiesDone} / ${stats.totalActivities}`, "Simulator is ungraded and excluded"],
      ["Average Best Score", stats.avgBest !== null ? `${stats.avgBest}%` : "—", "Across attempted graded activities"]
    ];
    kpis.forEach(([label, val, sub]) => {
      summaryContainer.appendChild(
        dom("div", { className: "card kpi-card" }, [
          dom("span", { className: "kpi-label", text: label }),
          dom("strong", { text: val }),
          dom("span", { className: "muted", text: sub })
        ])
      );
    });

    document.getElementById("table-completion-badge").textContent =
      `${stats.activitiesDone} / ${stats.totalActivities} Completed`;

    const tbody = document.getElementById("progress-table-body");
    clearNode(tbody);
    ACTIVITIES.forEach((act) => {
      const sc = appState.progress.scores[act.id];
      const done = sc.attempts > 0;
      tbody.appendChild(
        dom("tr", null, [
          dom("td", null, [dom("strong", { text: act.title })]),
          dom("td", { text: act.topic }),
          dom("td", { text: String(sc.attempts) }),
          dom("td", { text: sc.latest !== null ? `${sc.latest}%` : "—" }),
          dom("td", null, [dom("strong", { text: sc.best !== null ? `${sc.best}%` : "—" })]),
          dom("td", null, [
            dom("span", {
              className: `pill ${done ? "pill-success" : "pill-warning"}`,
              text: done ? "✓ Completed" : "Not Attempted"
            })
          ]),
          dom("td", null, [
            dom("button", {
              type: "button",
              className: "btn btn-sm btn-secondary",
              text: done ? "Retry" : "Start",
              attrs: { "data-launch-activity": act.id }
            })
          ])
        ])
      );
    });

    const certContainer = document.getElementById("certificate-container");
    clearNode(certContainer);
    const unlocked = isCertificateUnlocked(appState.progress);

    if (unlocked && appState.student) {
      if (!appState.progress.completedAt) {
        saveProgress();
      }
      const savedDate = appState.progress.completedAt;
      const letterDefs = [
        ["C", "c-red"],
        ["o", "c-orange"],
        ["n", "c-gold"],
        ["g", "c-green"],
        ["r", "c-blue"],
        ["a", "c-purple"],
        ["t", "c-pink"],
        ["u", "c-orange"],
        ["l", "c-green"],
        ["a", "c-blue"],
        ["t", "c-purple"],
        ["i", "c-blue"],
        ["o", "c-pink"],
        ["n", "c-green"],
        ["s", "c-orange"],
        ["!", "c-gold"]
      ];

      const wavyUnderline = svgEl(
        "svg",
        {
          class: "crayon-wavy-underline",
          viewBox: "0 0 360 16",
          preserveAspectRatio: "none",
          "aria-hidden": "true"
        },
        [
          svgEl("path", {
            d: "M4 9 Q28 2 52 9 T100 9 T148 9 T196 9 T244 9 T292 9 T340 9 T356 8",
            fill: "none",
            stroke: "#4a82d1",
            "stroke-width": "3.5",
            "stroke-linecap": "round"
          })
        ]
      );

      certContainer.appendChild(
        dom("div", { className: "cert-actions-bar no-print" }, [
          dom("div", null, [
            dom("p", { className: "eyebrow", text: "100% Complete" }),
            dom("h2", { text: "Certificate of Completion" })
          ]),
          dom("button", {
            type: "button",
            id: "print-cert-btn",
            className: "btn btn-emerald",
            text: "Print / Save as PDF",
            on: { click: () => window.print() }
          })
        ])
      );

      certContainer.appendChild(
        dom("div", { className: "crayon-cert-frame" }, [
          dom(
            "div",
            {
              className: "crayon-cert",
              role: "region",
              attrs: { "aria-label": "Certificate of Completion for " + (appState.student ? appState.student.name : "student") }
            },
            [
              buildCrayonCertificateSvg(),
              dom("div", { className: "crayon-cert-content" }, [
                dom("div", null, [
                  dom(
                    "h2",
                    { className: "crayon-title" },
                    letterDefs.map(([ch, cls]) => dom("span", { className: cls, text: ch }))
                  ),
                  dom("p", { className: "crayon-subtitle", text: "This certificate proudly goes to" })
                ]),
                dom("div", { className: "crayon-name-wrap" }, [
                  dom("div", { className: "crayon-student-name", text: appState.student ? appState.student.name : "" }),
                  wavyUnderline
                ]),
                dom("div", null, [
                  dom("p", { className: "crayon-connector", text: "for completing the course" }),
                  dom("p", { className: "crayon-course-title", text: "Microservices and Distributed Systems" })
                ]),
                dom("p", {
                  className: "crayon-body-copy",
                  text:
                    "Congratulations! You went from one giant monolith to lots of tiny services, learned how they find and talk to each other, and survived the wild world of distributed systems. We're so proud of you!"
                }),
                dom("div", { className: "crayon-sig-row" }, [
                  dom("div", { className: "crayon-sig-block" }, [
                    dom("div", { className: "crayon-sig-value", text: savedDate }),
                    dom("div", { className: "crayon-sig-line" }),
                    dom("span", { className: "crayon-sig-label", text: "Date" })
                  ]),
                  dom("div", { className: "crayon-sig-block" }, [
                    dom("div", { className: "crayon-sig-value crayon-sig-cursive", text: "Prof. Maria Santos" }),
                    dom("div", { className: "crayon-sig-line" }),
                    dom("span", { className: "crayon-sig-label", text: "Instructor's signature" })
                  ])
                ])
              ])
            ]
          )
        ])
      );
    } else {
      const remainingMods = stats.totalModules - stats.modulesDone;
      const remainingActs = stats.totalActivities - stats.activitiesDone;
      certContainer.appendChild(
        dom("div", { className: "card certificate-locked" }, [
          dom("p", { className: "eyebrow", text: `Certificate of Completion — Locked (${stats.overallPct}%)` }),
          dom("h2", { text: "Reach 100% to Unlock Your Certificate" }),
          dom("p", { className: "muted" }, [
            "Remaining: ",
            dom("strong", { text: String(remainingMods) }),
            ` module${remainingMods === 1 ? "" : "s"} to mark complete and `,
            dom("strong", { text: String(remainingActs) }),
            ` graded activit${remainingActs === 1 ? "y" : "ies"} to finish.`
          ]),
          dom("div", { className: "header-actions cert-locked-actions" }, [
            remainingMods > 0
              ? dom("button", { type: "button", className: "btn btn-outline", text: "Complete Modules", attrs: { "data-goto": "dashboard" } })
              : null,
            remainingActs > 0
              ? dom("button", { type: "button", className: "btn btn-primary", text: "Continue Activities", attrs: { "data-goto": "activities" } })
              : null
          ])
        ])
      );
    }
  }

  // ==========================================================================
  // 5 GRADED ACTIVITIES RENDERERS & CONTROLLERS
  // ==========================================================================
  function renderActivityTabs() {
    const tabsEl = document.getElementById("activity-tabs");
    clearNode(tabsEl);
    ACTIVITIES.forEach((act) => {
      const active = appState.runtime.activeActivity === act.id;
      const sc = appState.progress.scores[act.id];
      const badgeText = sc.best !== null ? `${sc.best}%` : "New";
      tabsEl.appendChild(
        dom(
          "button",
          {
            type: "button",
            role: "tab",
            className: `activity-tab ${active ? "active" : ""}`,
            attrs: {
              "aria-selected": active ? "true" : "false",
              "data-activity-tab": act.id
            }
          },
          [
            dom("span", { text: act.shortLabel }),
            dom("span", { className: "pill", text: badgeText })
          ]
        )
      );
    });
  }

  function renderActiveActivity() {
    const ws = document.getElementById("activity-workspace");
    clearNode(ws);
    switch (appState.runtime.activeActivity) {
      case "quiz":
        renderQuizActivity(ws);
        break;
      case "architecture":
        renderArchitectureActivity(ws);
        break;
      case "matching":
        renderMatchingActivity(ws);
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

  // 1. Quiz
  function renderQuizActivity(container) {
    clearNode(container);
    const rt = appState.runtime.quiz;
    const totalQ = QUIZ_QUESTIONS.length;
    const answeredCount = Object.keys(rt.answers).length;

    let correctCount = 0;
    QUIZ_QUESTIONS.forEach((q, idx) => {
      if (rt.answers[idx] === q.correctIndex) correctCount++;
    });
    const pct = Math.round((correctCount / totalQ) * 100);
    const inSummaryView = rt.currentStep >= totalQ && answeredCount === totalQ;

    const resetQuiz = () => {
      appState.runtime.quiz = createQuizRuntime();
      saveRuntime();
      renderQuizActivity(container);
    };

    container.appendChild(
      dom("div", { className: "activity-header" }, [
        dom("div", null, [
          dom("h2", { text: "1. Microservices & Distributed Systems Quiz" }),
          dom("p", {
            text: "Questions and answer choices are randomized on each attempt. Answer each question to unlock the next."
          })
        ]),
        dom("div", { className: "activity-controls" }, [
          dom("span", { className: "pill pill-accent", text: `Answered: ${answeredCount} / ${totalQ}` }),
          dom("button", {
            type: "button",
            className: "btn btn-outline btn-sm",
            text: "Retry / Shuffle Quiz",
            on: { click: resetQuiz }
          })
        ])
      ])
    );

    if (inSummaryView) {
      container.appendChild(
        dom("div", { className: "score-banner" }, [
          dom("strong", { text: `✓ Quiz Complete! Final Score: ${correctCount} / ${totalQ} (${pct}%)` }),
          dom("button", {
            type: "button",
            className: "btn btn-primary btn-sm",
            text: "Retry with New Order",
            on: { click: resetQuiz }
          })
        ])
      );

      const reviewList = dom("div", { className: "question-list" });
      rt.questionOrder.forEach((qIdx, pos) => {
        const q = QUIZ_QUESTIONS[qIdx];
        const pickedOrig = rt.answers[qIdx];
        const isCorrect = pickedOrig === q.correctIndex;
        reviewList.appendChild(
          dom("div", { className: "question-card" }, [
            dom("div", { className: "question-meta" }, [
              dom("span", { className: "pill", text: `Q${pos + 1} • ${q.topic}` }),
              dom("span", {
                className: `pill ${isCorrect ? "pill-success" : "pill-danger"}`,
                text: isCorrect ? "✓ Correct" : "✕ Incorrect"
              })
            ]),
            dom("p", { className: "question-title", text: q.question }),
            dom("p", { className: "small-meta", text: `Your answer: ${q.options[pickedOrig]}` }),
            !isCorrect ? dom("p", { className: "small-meta", text: `Correct answer: ${q.options[q.correctIndex]}` }) : null,
            dom("div", { className: `feedback-box ${isCorrect ? "correct" : "wrong"}` }, [
              dom("strong", { text: isCorrect ? "✓ Correct: " : "✕ Incorrect: " }),
              q.optionExplanations[pickedOrig]
            ])
          ])
        );
      });
      container.appendChild(reviewList);
      return;
    }

    const step = Math.min(rt.currentStep, totalQ - 1);
    const qIdx = rt.questionOrder[step];
    const q = QUIZ_QUESTIONS[qIdx];
    const optOrder = rt.optionOrders[qIdx];
    const pickedOrig = rt.answers[qIdx];
    const isAnswered = typeof pickedOrig === "number";
    const isCorrect = pickedOrig === q.correctIndex;

    const progressTrack = dom(
      "div",
      {
        className: "progress-track",
        role: "progressbar",
        attrs: { "aria-valuemin": "0", "aria-valuemax": String(totalQ), "aria-valuenow": String(step + 1) }
      },
      [dom("div", { className: "progress-fill", styleWidth: `${Math.round(((step + 1) / totalQ) * 100)}%` })]
    );

    const optionsStack = dom("div", { className: "options-stack" });
    optOrder.forEach((origOptIdx, displayIdx) => {
      let cls = "choice-btn";
      let prefixIcon = "";
      if (isAnswered) {
        if (origOptIdx === q.correctIndex) {
          cls += " is-correct";
          prefixIcon = "✓ ";
        } else if (origOptIdx === pickedOrig) {
          cls += " is-wrong";
          prefixIcon = "✕ ";
        }
      }

      optionsStack.appendChild(
        dom(
          "button",
          {
            type: "button",
            className: cls,
            disabled: isAnswered,
            on: {
              click: () => {
                if (typeof rt.answers[qIdx] === "number") return;
                rt.answers[qIdx] = origOptIdx;
                saveRuntime();
                renderQuizActivity(container);
              }
            }
          },
          [
            dom("strong", { text: `${prefixIcon}${String.fromCharCode(65 + displayIdx)}.` }),
            dom("span", { text: q.options[origOptIdx] })
          ]
        )
      );
    });

    const cardChildren = [
      dom("div", { className: "question-meta" }, [
        dom("span", { className: "pill", text: q.topic }),
        dom("span", { className: "muted question-meta-text", text: `Question ${step + 1} of ${totalQ}` })
      ]),
      dom("p", { className: "question-title", text: q.question }),
      optionsStack
    ];

    if (isAnswered) {
      cardChildren.push(
        dom("div", { className: `feedback-box ${isCorrect ? "correct" : "wrong"}` }, [
          dom("strong", { text: isCorrect ? "✓ Correct! " : "✕ Incorrect. " }),
          q.optionExplanations[pickedOrig]
        ])
      );
    }

    const isLastStep = step === totalQ - 1;
    const nextBtn = dom("button", {
      type: "button",
      className: "btn btn-emerald",
      disabled: !isAnswered,
      text: isLastStep ? "Finish & Save Score" : "Next Question →",
      on: {
        click: () => {
          if (!isAnswered) return;
          if (isLastStep) {
            if (!rt.saved) {
              let right = 0;
              QUIZ_QUESTIONS.forEach((item, i) => {
                if (rt.answers[i] === item.correctIndex) right++;
              });
              rt.saved = true;
              rt.currentStep = totalQ;
              recordActivityScore("quiz", (right / totalQ) * 100);
            } else {
              rt.currentStep = totalQ;
              saveRuntime();
            }
          } else {
            rt.currentStep = step + 1;
            saveRuntime();
          }
          renderQuizActivity(container);
        }
      }
    });

    const prevBtn = dom("button", {
      type: "button",
      className: "btn btn-outline",
      disabled: step === 0,
      text: "← Previous",
      on: {
        click: () => {
          if (step > 0) {
            rt.currentStep = step - 1;
            saveRuntime();
            renderQuizActivity(container);
          }
        }
      }
    });

    container.appendChild(
      dom("div", { className: "quiz-stepper" }, [
        progressTrack,
        dom("div", { className: "question-card" }, cardChildren),
        dom("div", { className: "quiz-nav-row" }, [
          prevBtn,
          dom("span", {
            className: "muted small-meta",
            text: isAnswered ? "Answer recorded — proceed when ready." : "Select an answer above before moving on."
          }),
          nextBtn
        ])
      ])
    );
  }

  // 2. Monolith or Microservices?
  function renderArchitectureActivity(container) {
    clearNode(container);
    const rt = appState.runtime.architecture;
    const answeredCount = Object.keys(rt.answers).length;
    let correctCount = 0;
    ARCH_SCENARIOS.forEach((sc) => {
      if (rt.answers[sc.id] === sc.answer) correctCount++;
    });
    const allDone = answeredCount === ARCH_SCENARIOS.length;
    const pct = Math.round((correctCount / ARCH_SCENARIOS.length) * 100);

    const reset = () => {
      appState.runtime.architecture = { answers: {}, saved: false };
      saveRuntime();
      renderArchitectureActivity(container);
    };

    container.appendChild(
      dom("div", { className: "activity-header" }, [
        dom("div", null, [
          dom("h2", { text: "2. Monolith or Microservices?" }),
          dom("p", { text: "Evaluate each real-world scenario and choose the architecture that fits best." })
        ]),
        dom("div", { className: "activity-controls" }, [
          dom("span", { className: "pill pill-accent", text: `Completed: ${answeredCount} / ${ARCH_SCENARIOS.length}` }),
          dom("button", { type: "button", className: "btn btn-outline btn-sm", text: "Retry Scenarios", on: { click: reset } })
        ])
      ])
    );

    if (allDone) {
      container.appendChild(
        dom("div", { className: "score-banner" }, [
          dom("strong", { text: `✓ Scenarios Complete! Score: ${correctCount} / ${ARCH_SCENARIOS.length} (${pct}%)` }),
          dom("button", { type: "button", className: "btn btn-primary btn-sm", text: "Retry", on: { click: reset } })
        ])
      );
    }

    const list = dom("div", { className: "question-list" });
    ARCH_SCENARIOS.forEach((sc, idx) => {
      const picked = rt.answers[sc.id];
      const isAnswered = Boolean(picked);
      const isCorrect = picked === sc.answer;

      const makeBtn = (choice, label) => {
        let cls = "choice-btn";
        let prefix = "";
        if (isAnswered) {
          if (sc.answer === choice) {
            cls += " is-correct";
            prefix = "✓ ";
          } else if (picked === choice) {
            cls += " is-wrong";
            prefix = "✕ ";
          }
        }
        return dom(
          "button",
          {
            type: "button",
            className: cls,
            disabled: isAnswered,
            on: {
              click: () => {
                if (rt.answers[sc.id]) return;
                rt.answers[sc.id] = choice;
                if (Object.keys(rt.answers).length === ARCH_SCENARIOS.length && !rt.saved) {
                  let right = 0;
                  ARCH_SCENARIOS.forEach((item) => {
                    if (rt.answers[item.id] === item.answer) right++;
                  });
                  rt.saved = true;
                  recordActivityScore("architecture", (right / ARCH_SCENARIOS.length) * 100);
                } else {
                  saveRuntime();
                }
                renderArchitectureActivity(container);
              }
            }
          },
          [dom("strong", { text: `${prefix}${label}` })]
        );
      };

      const children = [
        dom("div", { className: "question-meta" }, [
          dom("span", { className: "pill", text: `Scenario ${idx + 1}` }),
          isAnswered
            ? dom("span", {
                className: `pill ${isCorrect ? "pill-success" : "pill-danger"}`,
                text: isCorrect ? "✓ Optimal Choice" : "✕ Suboptimal"
              })
            : null
        ]),
        dom("p", { className: "question-title", text: sc.title }),
        dom("p", { className: "scenario-desc", text: sc.scenario }),
        dom("div", { className: "options-grid" }, [
          makeBtn("monolith", "Monolith"),
          makeBtn("microservices", "Microservices")
        ])
      ];

      if (isAnswered) {
        children.push(
          dom("div", { className: `feedback-box ${isCorrect ? "correct" : "wrong"}` }, [
            dom("strong", { text: `${isCorrect ? "✓ " : "✕ "}Recommended: ${sc.answer === "monolith" ? "Monolith" : "Microservices"}. ` }),
            sc.reason
          ])
        );
      }

      list.appendChild(dom("div", { className: "question-card" }, children));
    });
    container.appendChild(list);
  }

  // 3. Drag-and-Drop Matching
  function renderMatchingActivity(container) {
    clearNode(container);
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

    const reset = () => {
      appState.runtime.matching = {
        termOrder: shuffleArray(MATCHING_ITEMS.map((m) => m.id)),
        placements: {},
        selectedTerm: null,
        checked: false,
        saved: false
      };
      saveRuntime();
      renderMatchingActivity(container);
    };

    const assignTermToDef = (termId, defId) => {
      if (rt.checked || !termId) return;
      Object.keys(rt.placements).forEach((k) => {
        if (rt.placements[k] === termId) delete rt.placements[k];
      });
      rt.placements[defId] = termId;
      rt.selectedTerm = null;
      saveRuntime();
      renderMatchingActivity(container);
    };

    container.appendChild(
      dom("div", { className: "activity-header" }, [
        dom("div", null, [
          dom("h2", { text: "3. Drag-and-Drop Term Matching" }),
          dom("p", {
            text: "Drag each term onto its definition—or tap/Enter a term to select it, then tap/Enter a definition slot."
          })
        ]),
        dom("div", { className: "activity-controls" }, [
          dom("span", { className: "pill pill-accent", text: `Placed: ${placedCount} / ${MATCHING_ITEMS.length}` }),
          dom("button", {
            type: "button",
            className: "btn btn-primary btn-sm",
            disabled: !allPlaced || rt.checked,
            text: "Check Matches",
            on: {
              click: () => {
                if (!allPlaced || rt.checked) return;
                rt.checked = true;
                if (!rt.saved) {
                  let right = 0;
                  MATCHING_ITEMS.forEach((item) => {
                    if (rt.placements[item.id] === item.id) right++;
                  });
                  rt.saved = true;
                  recordActivityScore("matching", (right / MATCHING_ITEMS.length) * 100);
                } else {
                  saveRuntime();
                }
                renderMatchingActivity(container);
              }
            }
          }),
          dom("button", { type: "button", className: "btn btn-outline btn-sm", text: "Reset / Shuffle", on: { click: reset } })
        ])
      ])
    );

    if (rt.checked) {
      container.appendChild(
        dom("div", { className: "score-banner" }, [
          dom("strong", { text: `Matching Result: ${correctCount} / ${MATCHING_ITEMS.length} (${pct}%)` }),
          dom("button", { type: "button", className: "btn btn-primary btn-sm", text: "Try Again", on: { click: reset } })
        ])
      );
    }

    const termList = dom("div", { className: "term-list" });
    rt.termOrder.forEach((termId) => {
      const item = MATCHING_ITEMS.find((m) => m.id === termId);
      if (!item) return;
      const isUsed = placedValues.includes(item.id);
      const isSelected = rt.selectedTerm === item.id;

      termList.appendChild(
        dom(
          "button",
          {
            type: "button",
            className: `term-chip ${isUsed ? "used" : ""} ${isSelected ? "selected" : ""}`,
            draggable: !rt.checked,
            disabled: rt.checked,
            attrs: { "aria-pressed": isSelected ? "true" : "false" },
            on: {
              click: () => {
                if (rt.checked) return;
                rt.selectedTerm = rt.selectedTerm === item.id ? null : item.id;
                saveRuntime();
                renderMatchingActivity(container);
              },
              dragstart: (e) => {
                if (rt.checked) return;
                e.dataTransfer.setData("text/plain", item.id);
                e.dataTransfer.effectAllowed = "move";
              }
            }
          },
          [
            dom("span", { text: item.term }),
            dom("span", { text: isUsed ? "✓" : "⠿", attrs: { "aria-hidden": "true" } })
          ]
        )
      );
    });

    const dropList = dom("div", { className: "drop-list" });
    MATCHING_ITEMS.forEach((defItem) => {
      const placedId = rt.placements[defItem.id];
      const placedObj = MATCHING_ITEMS.find((t) => t.id === placedId);
      const isCorrect = rt.checked && placedId === defItem.id;
      const isWrong = rt.checked && placedId !== defItem.id;

      const zone = dom(
        "div",
        {
          className: `drop-zone ${placedObj ? "filled" : ""}`,
          role: "button",
          tabIndex: 0,
          attrs: {
            "aria-label": `Drop slot for: ${defItem.definition}${placedObj ? `. Placed: ${placedObj.term}` : ". Empty"}`
          },
          on: {
            dragover: (e) => {
              if (rt.checked) return;
              e.preventDefault();
              zone.classList.add("drag-over");
            },
            dragleave: () => zone.classList.remove("drag-over"),
            drop: (e) => {
              e.preventDefault();
              zone.classList.remove("drag-over");
              const tid = e.dataTransfer.getData("text/plain");
              if (tid) assignTermToDef(tid, defItem.id);
            },
            click: () => {
              if (!rt.checked && rt.selectedTerm) assignTermToDef(rt.selectedTerm, defItem.id);
            },
            keydown: (e) => {
              if ((e.key === "Enter" || e.key === " ") && !rt.checked && rt.selectedTerm) {
                e.preventDefault();
                assignTermToDef(rt.selectedTerm, defItem.id);
              }
            }
          }
        },
        [
          dom("span", {
            text: placedObj ? `${rt.checked ? (isCorrect ? "✓ " : "✕ ") : ""}${placedObj.term}` : "Drop or tap here"
          }),
          placedObj && !rt.checked
            ? dom("button", {
                type: "button",
                className: "clear-chip-btn",
                text: "×",
                attrs: { "aria-label": `Remove ${placedObj.term}` },
                on: {
                  click: (e) => {
                    e.stopPropagation();
                    if (rt.checked) return;
                    delete rt.placements[defItem.id];
                    saveRuntime();
                    renderMatchingActivity(container);
                  }
                }
              })
            : null
        ]
      );

      dropList.appendChild(
        dom("div", { className: `match-row ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}` }, [
          dom("div", null, [
            dom("p", { className: "match-def-text", text: defItem.definition }),
            isWrong ? dom("p", { className: "match-correction", text: `✕ Correct term: ${defItem.term}` }) : null
          ]),
          zone
        ])
      );
    });

    container.appendChild(
      dom("div", { className: "matching-layout" }, [
        dom("div", { className: "term-bank" }, [
          dom("h3", { text: "Term Bank" }),
          dom("p", {
            className: "muted match-hint",
            text: rt.selectedTerm ? "Now tap or press Enter on a slot on the right." : "Drag a term or tap/Enter to select."
          }),
          termList
        ]),
        dropList
      ])
    );
  }

  // 4. Communication Picker
  function renderCommunicationActivity(container) {
    clearNode(container);
    const rt = appState.runtime.communication;
    const answeredCount = Object.keys(rt.answers).length;
    let correctCount = 0;
    COMM_SCENARIOS.forEach((sc) => {
      if (rt.answers[sc.id] === sc.answer) correctCount++;
    });
    const allDone = answeredCount === COMM_SCENARIOS.length;
    const pct = Math.round((correctCount / COMM_SCENARIOS.length) * 100);

    const reset = () => {
      appState.runtime.communication = { answers: {}, saved: false };
      saveRuntime();
      renderCommunicationActivity(container);
    };

    container.appendChild(
      dom("div", { className: "activity-header" }, [
        dom("div", null, [
          dom("h2", { text: "4. Communication Picker (Sync vs. Async)" }),
          dom("p", {
            text: "For each system interaction, decide whether Synchronous (REST / gRPC) or Asynchronous (Message Queue / Event Bus) fits best."
          })
        ]),
        dom("div", { className: "activity-controls" }, [
          dom("span", { className: "pill pill-accent", text: `Completed: ${answeredCount} / ${COMM_SCENARIOS.length}` }),
          dom("button", { type: "button", className: "btn btn-outline btn-sm", text: "Retry", on: { click: reset } })
        ])
      ])
    );

    if (allDone) {
      container.appendChild(
        dom("div", { className: "score-banner" }, [
          dom("strong", { text: `✓ Communication Picker Complete! Score: ${correctCount} / ${COMM_SCENARIOS.length} (${pct}%)` }),
          dom("button", { type: "button", className: "btn btn-primary btn-sm", text: "Retry", on: { click: reset } })
        ])
      );
    }

    const list = dom("div", { className: "question-list" });
    COMM_SCENARIOS.forEach((sc, idx) => {
      const picked = rt.answers[sc.id];
      const isAnswered = Boolean(picked);
      const isCorrect = picked === sc.answer;

      const makeBtn = (choice, label) => {
        let cls = "choice-btn";
        let prefix = "";
        if (isAnswered) {
          if (sc.answer === choice) {
            cls += " is-correct";
            prefix = "✓ ";
          } else if (picked === choice) {
            cls += " is-wrong";
            prefix = "✕ ";
          }
        }
        return dom(
          "button",
          {
            type: "button",
            className: cls,
            disabled: isAnswered,
            on: {
              click: () => {
                if (rt.answers[sc.id]) return;
                rt.answers[sc.id] = choice;
                if (Object.keys(rt.answers).length === COMM_SCENARIOS.length && !rt.saved) {
                  let right = 0;
                  COMM_SCENARIOS.forEach((item) => {
                    if (rt.answers[item.id] === item.answer) right++;
                  });
                  rt.saved = true;
                  recordActivityScore("communication", (right / COMM_SCENARIOS.length) * 100);
                } else {
                  saveRuntime();
                }
                renderCommunicationActivity(container);
              }
            }
          },
          [dom("strong", { text: `${prefix}${label}` })]
        );
      };

      const children = [
        dom("div", { className: "question-meta" }, [
          dom("span", { className: "pill", text: `Interaction ${idx + 1}` }),
          isAnswered
            ? dom("span", {
                className: `pill ${isCorrect ? "pill-success" : "pill-danger"}`,
                text: isCorrect ? "✓ Correct" : "✕ Try Another Approach"
              })
            : null
        ]),
        dom("p", { className: "question-title", text: sc.situation }),
        dom("div", { className: "options-grid" }, [
          makeBtn("sync", "Synchronous (REST / gRPC)"),
          makeBtn("async", "Asynchronous (Message Queue / Event)")
        ])
      ];
      if (isAnswered) {
        children.push(
          dom("div", { className: `feedback-box ${isCorrect ? "correct" : "wrong"}` }, [
            dom("strong", {
              text: `${isCorrect ? "✓ Great call! " : `✕ Better choice: ${sc.answer === "sync" ? "Synchronous" : "Asynchronous"}. `}Recommended: ${sc.technology}. `
            }),
            sc.feedback
          ])
        );
      }
      list.appendChild(dom("div", { className: "question-card" }, children));
    });
    container.appendChild(list);
  }

  // 5. Distributed Challenges
  function renderDistributedActivity(container) {
    clearNode(container);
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
        if (sel === c.expected.slice().sort().join("")) correctCount++;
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

    const maybeSaveDistributedScore = () => {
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
      } else {
        saveRuntime();
      }
    };

    const reset = () => {
      appState.runtime.distributed = {
        capSelections: { cap1: [], cap2: [], cap3: [] },
        capChecked: {},
        distAnswers: {},
        saved: false
      };
      saveRuntime();
      renderDistributedActivity(container);
    };

    container.appendChild(
      dom("div", { className: "activity-header" }, [
        dom("div", null, [
          dom("h2", { text: "5. Distributed Challenges & CAP Theorem" }),
          dom("p", { text: "Part A: Pick Two (C, A, P) for each CAP scenario. Part B: Solve network failure and consistency problems." })
        ]),
        dom("div", { className: "activity-controls" }, [
          dom("span", { className: "pill pill-accent", text: `Completed: ${completedCount} / ${totalItems}` }),
          dom("button", { type: "button", className: "btn btn-outline btn-sm", text: "Retry Challenge", on: { click: reset } })
        ])
      ])
    );

    if (allDone) {
      container.appendChild(
        dom("div", { className: "score-banner" }, [
          dom("strong", { text: `✓ Challenge Complete! Score: ${correctCount} / ${totalItems} (${pct}%)` }),
          dom("button", { type: "button", className: "btn btn-primary btn-sm", text: "Retry", on: { click: reset } })
        ])
      );
    }

    const qList = dom("div", { className: "question-list" });

    CAP_SCENARIOS.forEach((cap, idx) => {
      const sel = rt.capSelections[cap.id] || [];
      const isChecked = Boolean(rt.capChecked[cap.id]);
      const isCorrect = isChecked && sel.slice().sort().join("") === cap.expected.slice().sort().join("");

      const triad = dom(
        "div",
        { className: "cap-triad" },
        ["C", "A", "P"].map((letter) => {
          const active = sel.includes(letter);
          return dom("button", {
            type: "button",
            className: `cap-btn ${active ? "active" : ""}`,
            disabled: isChecked,
            text: capLabels[letter],
            attrs: { "aria-pressed": active ? "true" : "false" },
            on: {
              click: () => {
                if (rt.capChecked[cap.id]) return;
                const arr = rt.capSelections[cap.id] || [];
                const existingIdx = arr.indexOf(letter);
                if (existingIdx !== -1) {
                  arr.splice(existingIdx, 1);
                } else {
                  if (arr.length >= 2) arr.shift();
                  arr.push(letter);
                }
                rt.capSelections[cap.id] = arr;
                saveRuntime();
                renderDistributedActivity(container);
              }
            }
          });
        })
      );

      const children = [
        dom("div", { className: "question-meta" }, [
          dom("span", { className: "pill", text: `CAP Pick Two • ${idx + 1} of ${capTotal}` }),
          dom("span", { className: "muted question-meta-text", text: `Selected: ${sel.length} / 2` })
        ]),
        dom("p", { className: "question-title", text: cap.title }),
        dom("p", { className: "cap-hint", text: cap.prompt }),
        triad
      ];

      if (!isChecked) {
        children.push(
          dom("button", {
            type: "button",
            className: "btn btn-primary btn-sm",
            disabled: sel.length !== 2,
            text: `Check CAP Selection (${sel.length}/2)`,
            on: {
              click: () => {
                if ((rt.capSelections[cap.id] || []).length !== 2 || rt.capChecked[cap.id]) return;
                rt.capChecked[cap.id] = true;
                maybeSaveDistributedScore();
                renderDistributedActivity(container);
              }
            }
          })
        );
      } else {
        children.push(
          dom("div", { className: `feedback-box ${isCorrect ? "correct" : "wrong"}` }, [
            dom("strong", {
              text: isCorrect ? `✓ Correct (${cap.expected.join(" + ")})! ` : `✕ Expected: ${cap.expected.join(" + ")}. `
            }),
            cap.reason
          ])
        );
      }

      qList.appendChild(dom("div", { className: "question-card" }, children));
    });

    DIST_SCENARIOS.forEach((sc, idx) => {
      const picked = rt.distAnswers[sc.id];
      const isAnswered = typeof picked === "number";
      const isCorrect = picked === sc.correctIndex;

      const opts = dom("div", { className: "options-stack" });
      sc.options.forEach((opt, oIdx) => {
        let cls = "choice-btn";
        let prefix = "";
        if (isAnswered) {
          if (oIdx === sc.correctIndex) {
            cls += " is-correct";
            prefix = "✓ ";
          } else if (oIdx === picked) {
            cls += " is-wrong";
            prefix = "✕ ";
          }
        }
        opts.appendChild(
          dom(
            "button",
            {
              type: "button",
              className: cls,
              disabled: isAnswered,
              on: {
                click: () => {
                  if (typeof rt.distAnswers[sc.id] === "number") return;
                  rt.distAnswers[sc.id] = oIdx;
                  maybeSaveDistributedScore();
                  renderDistributedActivity(container);
                }
              }
            },
            [dom("strong", { text: `${prefix}${String.fromCharCode(65 + oIdx)}.` }), dom("span", { text: opt })]
          )
        );
      });

      const children = [
        dom("div", { className: "question-meta" }, [
          dom("span", { className: "pill", text: `Resilience & Consistency • ${idx + 1} of ${distTotal}` })
        ]),
        dom("p", { className: "question-title", text: sc.title }),
        dom("p", { className: "cap-hint", text: sc.prompt }),
        opts
      ];
      if (isAnswered) {
        children.push(
          dom("div", { className: `feedback-box ${isCorrect ? "correct" : "wrong"}` }, [
            dom("strong", { text: isCorrect ? "✓ Correct! " : "✕ Not quite. " }),
            sc.reason
          ])
        );
      }
      qList.appendChild(dom("div", { className: "question-card" }, children));
    });

    container.appendChild(qList);
  }

  // ==========================================================================
  // MASTER RENDER & AUTH SHELL
  // ==========================================================================
  function renderAllVisible() {
    renderGlobalProgressIndicators();
    if (appState.currentSection === "dashboard") renderDashboard();
    if (appState.currentSection === "lessons") renderLessons();
    if (appState.currentSection === "simulator") renderSimulatorSection();
    if (appState.currentSection === "activities") {
      renderActivityTabs();
      renderActiveActivity();
    }
    if (appState.currentSection === "progress") renderProgressPage();
  }

  function showAuthenticatedApp(student) {
    const session = readSession(student);
    if (!session) {
      safeStorageRemove(SESSION_KEY);
      showLoginScreen();
      return;
    }

    appState.student = session;
    loadStudentData(session);

    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("app-shell").classList.remove("hidden");

    const initials =
      session.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("") || "ST";

    document.getElementById("display-name").textContent = session.name;
    document.getElementById("display-id").textContent = session.studentNumber;
    document.getElementById("student-avatar").textContent = initials;

    const dashGreeting = document.getElementById("dash-greeting");
    if (dashGreeting) dashGreeting.textContent = "Welcome, " + firstNameOf(session.name) + "!";

    const sideName = document.getElementById("side-student-name");
    const sideId = document.getElementById("side-student-id");
    const sideAvatar = document.getElementById("side-avatar");
    if (sideName) sideName.textContent = session.name;
    if (sideId) sideId.textContent = session.studentNumber;
    if (sideAvatar) sideAvatar.textContent = initials;

    handleHashRoute();
  }

  let resetLoginTouch = function () {};

  function showLoginScreen() {
    clearSimulatorTimers();
    appState.student = null;
    document.getElementById("app-shell").classList.add("hidden");
    document.getElementById("login-view").classList.remove("hidden");
    const nameInput = document.getElementById("full-name");
    const numInput = document.getElementById("student-number");
    const nameError = document.getElementById("name-error");
    const numberError = document.getElementById("number-error");
    const submitBtn = document.getElementById("login-submit-btn");
    if (nameInput) nameInput.value = "";
    if (numInput) numInput.value = "";
    if (nameError) nameError.textContent = "";
    if (numberError) numberError.textContent = "";
    if (nameInput) nameInput.removeAttribute("aria-invalid");
    if (numInput) numInput.removeAttribute("aria-invalid");
    if (submitBtn) submitBtn.disabled = true;
    resetLoginTouch();
    if (nameInput) nameInput.focus();
  }

  // ==========================================================================
  // GLOBAL ERROR HANDLERS & BOOTSTRAP
  // ==========================================================================
  window.addEventListener("error", (event) => {
    showFriendlyError(
      event && event.message
        ? `Unexpected error: ${event.message}. Your saved progress remains intact.`
        : "An unexpected page error occurred. Your saved progress remains intact."
    );
  });

  window.addEventListener("unhandledrejection", () => {
    showFriendlyError("A background operation failed unexpectedly. Your saved progress remains intact.");
  });

  function init() {
    const errReload = document.getElementById("error-reload-btn");
    const errDismiss = document.getElementById("error-dismiss-btn");
    if (errReload) errReload.addEventListener("click", () => window.location.reload());
    if (errDismiss) {
      errDismiss.addEventListener("click", () => {
        document.getElementById("runtime-error-banner").classList.add("hidden");
      });
    }

    const loginForm = document.getElementById("login-form");
    const nameInput = document.getElementById("full-name");
    const numberInput = document.getElementById("student-number");
    const nameError = document.getElementById("name-error");
    const numberError = document.getElementById("number-error");
    const submitBtn = document.getElementById("login-submit-btn");
    const loginTouched = { name: false, number: false };

    function currentName() {
      return normalizeFullName(nameInput.value);
    }

    function currentNumber() {
      return numberInput.value.trim();
    }

    function refreshLoginForm() {
      const name = currentName();
      const studentNumber = currentNumber();
      const nameOk = isValidFullName(name);
      const numberOk = isValidStudentNumber(studentNumber);

      if (loginTouched.name && !nameOk) {
        nameError.textContent = "Please enter your full name (letters only, 2-40 characters).";
        nameInput.setAttribute("aria-invalid", "true");
      } else {
        nameError.textContent = "";
        nameInput.removeAttribute("aria-invalid");
      }

      if (loginTouched.number && !numberOk) {
        numberError.textContent = "Use the format 2024-00001 (4 digits, a hyphen, then 5 digits).";
        numberInput.setAttribute("aria-invalid", "true");
      } else {
        numberError.textContent = "";
        numberInput.removeAttribute("aria-invalid");
      }

      submitBtn.disabled = !(nameOk && numberOk);
    }

    resetLoginTouch = function () {
      loginTouched.name = false;
      loginTouched.number = false;
      if (nameError) nameError.textContent = "";
      if (numberError) numberError.textContent = "";
      if (nameInput) nameInput.removeAttribute("aria-invalid");
      if (numberInput) numberInput.removeAttribute("aria-invalid");
      if (submitBtn) submitBtn.disabled = true;
    };

    nameInput.addEventListener("input", () => {
      loginTouched.name = true;
      refreshLoginForm();
    });
    numberInput.addEventListener("input", () => {
      loginTouched.number = true;
      refreshLoginForm();
    });
    nameInput.addEventListener("blur", () => {
      const formatted = currentName();
      if (formatted && nameInput.value !== formatted) nameInput.value = formatted;
      if (nameInput.value.trim() !== "") loginTouched.name = true;
      refreshLoginForm();
    });
    numberInput.addEventListener("blur", () => {
      if (numberInput.value.trim() !== "") loginTouched.number = true;
      refreshLoginForm();
    });

    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      loginTouched.name = true;
      loginTouched.number = true;
      const name = currentName();
      const studentNumber = currentNumber();
      nameInput.value = name;
      refreshLoginForm();
      if (submitBtn.disabled || !isValidFullName(name) || !isValidStudentNumber(studentNumber)) return;

      const session = { version: STORAGE_VERSION, name: name, studentNumber: studentNumber };
      if (!safeStorageSet(SESSION_KEY, session)) {
        nameError.textContent = "";
        numberError.textContent = "Could not save this login in the browser. Check that site storage is allowed, then try again.";
        return;
      }
      showAuthenticatedApp(session);
      showToast("Welcome, " + firstNameOf(name) + "!");
    });

    const promoBar = document.getElementById("top-promo-bar");
    const promoClose = document.getElementById("promo-close-btn");
    if (promoBar && promoClose) {
      promoClose.addEventListener("click", () => {
        promoBar.classList.add("hidden");
      });
    }

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav");
        if (!target) return;
        if (target === "lessons") appState.lessonUi.openId = null;
        navigateTo(target);
      });
    });

    document.getElementById("menu-toggle").addEventListener("click", toggleMobileNav);

    const handleLogout = () => {
      safeStorageRemove(SESSION_KEY);
      closeMobileNav();
      showLoginScreen();
    };
    document.getElementById("logout-btn").addEventListener("click", handleLogout);
    const mobileLogout = document.getElementById("mobile-logout-btn");
    if (mobileLogout) mobileLogout.addEventListener("click", handleLogout);

    const modal = document.getElementById("confirm-modal");
    const modalConfirmBtn = document.getElementById("modal-confirm");
    const openResetModal = () => {
      closeMobileNav();
      modalConfirmBtn.disabled = false;
      modal.classList.remove("hidden");
      document.getElementById("modal-cancel").focus();
    };
    document.getElementById("reset-progress-btn").addEventListener("click", openResetModal);
    const mobileReset = document.getElementById("mobile-reset-btn");
    if (mobileReset) mobileReset.addEventListener("click", openResetModal);

    document.getElementById("modal-cancel").addEventListener("click", () => {
      modal.classList.add("hidden");
    });

    modalConfirmBtn.addEventListener("click", () => {
      if (modalConfirmBtn.disabled) return;
      modalConfirmBtn.disabled = true;
      appState.progress = createEmptyProgress();
      appState.runtime = createEmptyRuntime();
      saveProgress();
      saveRuntime();
      modal.classList.add("hidden");
      renderAllVisible();
      showToast("All course progress has been reset.");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!modal.classList.contains("hidden")) modal.classList.add("hidden");
        closeMobileNav();
        if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      }
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && appState.currentSection === "lessons" && appState.slideNav) {
        const tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        e.preventDefault();
        if (e.key === "ArrowLeft") appState.slideNav.prev();
        else appState.slideNav.next();
      }
    });

    document.addEventListener("click", (e) => {
      const openLessonBtn = e.target.closest("[data-open-lesson]");
      if (openLessonBtn) {
        const lessonId = Number(openLessonBtn.getAttribute("data-open-lesson"));
        if (LESSON_SLIDES.some((slot) => slot.id === lessonId)) {
          appState.lessonUi.openId = lessonId;
          navigateTo("lessons");
        }
        return;
      }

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
        appState.runtime.activeActivity = tabBtn.getAttribute("data-activity-tab");
        saveRuntime();
        renderActivityTabs();
        renderActiveActivity();
      }
    });

    const sessionRes = safeStorageGet(SESSION_KEY);
    const restored = sessionRes.ok ? readSession(sessionRes.value) : null;
    if (restored) {
      showAuthenticatedApp(restored);
      return;
    }
    if (!sessionRes.ok || sessionRes.value) {
      safeStorageRemove(SESSION_KEY);
    }
    showLoginScreen();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
