# DistributedLearn LMS — Microservices and Distributed Systems

## 1. Project Overview
- **Project Title:** DistributedLearn LMS
- **Topic:** Microservices and Distributed Systems
- **Description:** A client-side, offline-ready web Learning Management System (LMS) built for college instruction with plain HTML, CSS, and vanilla JavaScript. It covers four core areas—**Monolith vs. Microservices**, **Service Discovery**, **Communication (REST, gRPC, Message Queues, Sync vs. Async)**, and **Distributed Challenges (Latency, Consistency, CAP Theorem, Fault Tolerance)**—through four lesson decks with slide viewers, an interactive ungraded **Client-Server Simulator**, five graded activities, and a printable landscape Certificate of Completion.

---

## 2. Group Members
- `[Name 1]` — Module 1: Monolith vs. Microservices
- `[Name 2]` — Module 2: Service Discovery
- `[Name 3]` — Module 3: Communication (REST, gRPC, Message Queues, Sync vs. Async)
- `[Name 4]` — Module 4: Distributed Challenges (Latency, Consistency, CAP Theorem, Fault Tolerance)

---

## 3. File Structure
```text
├── index.html          # Semantic HTML shell, CSP header, login screen, LMS views, 404 & modal
├── styles.css          # Responsive light/navy/emerald styling, simulator animations, landscape print CSS
├── app.js              # Single-user config, lesson slide folders, safe DOM builders, simulator, and 5 graded activities
├── README.md           # Documentation, setup guide, simulator manual, and instructor answer key
└── slides/
    ├── README.md
    ├── module1/        # Lesson 1 images, 01.webp–20.webp
    ├── module2/        # Lesson 2 images, 01.webp–05.webp
    ├── module3/        # Lesson 3 images, 01.webp–09.webp
    └── module4/        # Lesson 4 images, 01.webp–06.webp
```

---

## 4. How to Run
1. Download or clone the project folder.
2. Double-click `index.html` to open it directly in Chrome, Edge, Firefox, or Safari.
3. No backend server, package manager, or build step is required.

---

## 5. Login
This login is for demo purposes only. It is not real authentication: there is no password, no server, and no fixed account.

Type your own full name and a student number, then press **Log In** (or Enter).

- **Full name:** 2 to 40 characters. Letters, spaces, hyphens, apostrophes, and periods only. Extra spaces are removed, and each word is capitalized (`maria santos` becomes `Maria Santos`).
- **Student number:** 4 digits, a hyphen, then 5 digits (`^\d{4}-\d{5}$`). Any numbers are accepted in that shape, such as `2023-04512` or `2025-00873`. The field hint reads `Format: 0000-00000`.
- **Log In** stays disabled until both fields are valid. A message appears under a field when its value is wrong.
- The name and student number are saved in this browser. The dashboard greets you by first name (`Welcome, Juan!`). The top bar shows the full name, the student number, and **Logout**.
- Progress, scores, attempts, and the certificate completion date are stored per student number. Logging out keeps that data. Logging in again with the same number restores it. A different number on the same browser starts fresh. **Reset Progress** clears only the signed-in student's data, after confirmation.
- The certificate prints the name entered at login and that student number's saved completion date.
- Names are written with `textContent` only. If saved login data is missing or invalid, the page returns to the login screen.

---

## 6. How the Lesson Slides Work
Each lesson uses one entry in `LESSON_SLIDES` near the top of `app.js`:

```js
{ id: 1, title: "Monolith vs. Microservices", folder: "slides/module1", count: 20, ext: "webp" }
```

The viewer builds each image path from `folder`, a zero-padded slide number, and `ext` (for example `slides/module1/03.webp`). Change `folder`, `count`, or `ext` when a deck moves or gains slides. If a folder or image is missing, that lesson shows **Slides not available yet** instead of a broken image.

On a lesson page the student can move with Previous / Next, the left and right arrow keys, a swipe, the slide menu, and Fullscreen. The last slide viewed for each lesson is stored in this browser's `localStorage` and restored the next time that lesson opens. Under the slides, each lesson has an **In short** recap, an ungraded **Try it** activity, an ungraded **Check yourself** quiz, and **Mark lesson as complete**.

---

## 7. How Progress and the Certificate Work
- **Progress Calculation (9 Total Items):** Overall progress is calculated from **4 Modules** (marked complete on the Dashboard or Lessons/PPT page) plus **5 Graded Activities**:
  1. Mastery Quiz (10 questions)
  2. Monolith or Microservices?
  3. Drag-and-Drop Matching
  4. Communication Picker
  5. Distributed Challenges
- **Ungraded Simulator:** The **Client-Server Simulator** (`Simulator` tab) is purely an interactive sandbox. It has no score, no attempt counter, and no effect on course progress or the certificate.
- **Certificate Unlock & Saved Date:** The Certificate of Completion unlocks on the **Progress** page only when all 4 modules are marked complete and all 5 graded activity records are valid and completed (`100%`). The completion date (formatted like `December 1, 2026`) is saved in `localStorage` once—the very first time `100%` is reached—and is never overwritten unless **Reset Progress** is confirmed. Click **Print / Save as PDF** to print only the certificate in landscape orientation.

---

## 8. How to Use the Client-Server Simulator
Open the **Simulator** tab in the top navigation bar. Select a target instance (`Order Service #1`, `Order Service #2`, or `Payment Service #1`) from the **Target Service** dropdown, toggle between **Client-side discovery** and **Server-side discovery**, and watch the animated diagram, **"What's happening?"** panel, and **Live Event Log**:

- **Client-side discovery / Server-side discovery toggle:** Switches the request path. In *Client-side*, the Client queries the Service Registry directly and bypasses the API Gateway / Load Balancer. In *Server-side*, the Client calls the API Gateway / Load Balancer, which queries the Service Registry and forwards traffic.
- **Register service:** Registers the selected service instance in the Service Registry as `Healthy` with its IP and port (`10.0.0.2:8080`, `10.0.0.3:8080`, or `10.0.0.4:8080`).
- **Deregister service:** Gracefully removes the selected instance from the Service Registry so callers stop routing to it immediately.
- **Send request:** Animates step-by-step arrows and messages for a request (`GET /orders` or `POST /payments`) to the selected service family. If a recently crashed instance is still listed in the registry before the health check marks it unhealthy, the simulator demonstrates automatic failover/retry to another healthy instance.
- **Crash a service:** Simulates an unexpected crash on the selected instance. Its heartbeats stop; after a 3-second health-check grace period, the Service Registry marks it **Unhealthy** and stops returning it in lookups.
- **Restart a service:** Restarts the crashed instance, restores heartbeats, and re-registers it in the Service Registry as **Healthy**.
- **Reset:** Cancels active animations/timers and restores all 3 instances, logs, and explanations to their clean starting state.

---

## 9. Answer Key (For the Instructor)

### Activity 1: Mastery Quiz (10 Multiple-Choice Questions)
> *Note: In the live LMS, both question order and option order (A–D) are randomized on every attempt. Below are the canonical question texts, the canonical option letters (`QUIZ_QUESTIONS` order in `app.js`), the exact correct answer text, and the explanation.*

1. **Why do many engineering teams recommend starting a brand-new product as a modular monolith instead of microservices?**
   - **Correct Answer:** **B** — *Lower operational overhead, simpler debugging, and easier refactoring while domain boundaries are still unclear*
   - **Explanation:** Early domain boundaries shift rapidly; a modular monolith avoids network hops and multi-service deployment overhead.

2. **Which practice is a classic microservices anti-pattern that creates tight coupling?**
   - **Correct Answer:** **B** — *Having multiple microservices read and write directly to the exact same shared database tables*
   - **Explanation:** Shared database tables create hidden schema coupling—changing one column can break multiple services.

3. **Why are hardcoded IP addresses problematic in a cloud microservices architecture?**
   - **Correct Answer:** **B** — *Auto-scaling, container restarts, and rolling deployments constantly assign new dynamic IPs*
   - **Explanation:** Ephemeral containers spin up and terminate dynamically, so callers must look up live addresses via discovery.

4. **In server-side service discovery, which component queries the service registry on behalf of the caller?**
   - **Correct Answer:** **B** — *A router, API gateway, or load balancer*
   - **Explanation:** In server-side discovery, the caller sends requests to a load balancer/router, which queries the registry and forwards traffic.

5. **How does a Service Registry detect that a registered service instance crashed abruptly without deregistering?**
   - **Correct Answer:** **B** — *Through missed periodic heartbeats or failed health-check probes (TTL expiration)*
   - **Explanation:** When heartbeats stop or health checks fail past the Time-To-Live (TTL), the registry evicts the dead instance.

6. **Which feature makes gRPC popular for internal service-to-service calls compared to JSON over HTTP/1.1?**
   - **Correct Answer:** **A** — *Compact binary Protocol Buffers over HTTP/2 multiplexing, reducing payload size and serialization latency*
   - **Explanation:** Binary Protobuf payloads are smaller/faster to parse than JSON, and HTTP/2 multiplexes concurrent streams.

7. **A customer places an order and needs an email receipt and analytics update. Why use a message queue for those side effects?**
   - **Correct Answer:** **B** — *Checkout can respond immediately while background workers process emails and analytics asynchronously*
   - **Explanation:** Publishing an OrderPlaced event decouples checkout response time from email/analytics workers.

8. **According to the CAP theorem, when a network partition (P) occurs, what trade-off must a distributed data store make?**
   - **Correct Answer:** **B** — *Choose between Consistency (latest write or error) and Availability (always respond, possibly with stale data)*
   - **Explanation:** During a partition, nodes cannot sync writes immediately while staying writable everywhere—so you choose CP or AP.

9. **What is the primary goal of the Circuit Breaker pattern?**
   - **Correct Answer:** **B** — *To fail fast when a downstream dependency repeatedly fails, preventing cascading thread exhaustion*
   - **Explanation:** An open circuit breaker stops hammering a failing dependency so caller threads don't pile up and crash upstream services.

10. **Why should automatic retries on payment endpoints be paired with idempotency keys?**
    - **Correct Answer:** **A** — *So retrying a timed-out request does not accidentally charge the customer twice*
    - **Explanation:** A charge may succeed even if the HTTP response drops; an idempotency key lets the server deduplicate retries safely.

---

### Activity 2: Monolith or Microservices? (6 Scenarios)

1. **Small Startup MVP** *(Three co-founders have 8 weeks to launch a niche tutoring marketplace MVP. Product requirements pivot weekly based on early student feedback.)*
   - **Correct Choice:** **Monolith**
   - **Reason:** A small team iterating rapidly benefits hugely from a single codebase, unified debugging, shared transactions, and zero distributed-ops overhead.

2. **Netflix-Scale Video Streaming** *(A global streaming platform serves 200M+ users with 60+ autonomous engineering squads managing billing, recommendations, video encoding, and playback independently.)*
   - **Correct Choice:** **Microservices**
   - **Reason:** Massive scale and dozens of independent teams demand isolated deployments, fault containment (recommendation failure shouldn't stop playback), and independent scaling.

3. **University Department Leave Tracker** *(An internal web tool used by 45 faculty members to submit and approve vacation days, maintained by one part-time campus developer.)*
   - **Correct Choice:** **Monolith**
   - **Reason:** Low traffic and a single maintainer make microservices overkill. A simple monolith deploys in minutes and costs a fraction to run.

4. **Global E-Commerce Peak Traffic** *(During holiday sales, product search receives 100x more traffic than order checkout, and the search team uses Python/ML while checkout runs on Java.)*
   - **Correct Choice:** **Microservices**
   - **Reason:** Dramatically asymmetric scaling needs and polyglot technology stacks (Python ML vs. Java transactional services) are textbook reasons to separate services.

5. **Local Bakery POS & Inventory App** *(A single-store bakery needs a point-of-sale and daily ingredient tracker running reliably on a modest budget.)*
   - **Correct Choice:** **Monolith**
   - **Reason:** Tightly coupled transactions (sale + stock deduction) are far simpler and safer inside one ACID database in a monolith.

6. **Multi-Region Ride-Sharing Platform** *(Real-time driver GPS ingestion processes millions of coordinates per minute, while trip billing, rider safety, and surge pricing evolve on separate release schedules.)*
   - **Correct Choice:** **Microservices**
   - **Reason:** High-throughput telemetry ingestion should scale independently from billing and safety workflows without one subsystem's deployment blocking the others.

---

### Activity 3: Drag-and-Drop Matching (6 Terms & Definitions)

| Term | Correct Definition |
| :--- | :--- |
| **API Gateway** | Single entry point for external clients that handles routing, authentication, rate limiting, and request aggregation across backend services. |
| **Service Registry** | Dynamic directory that tracks the live network locations (IP/port) and health statuses of running service instances. |
| **Circuit Breaker** | Resilience pattern that detects repeated downstream failures and trips open to fail fast, preventing cascading outages. |
| **Message Broker** | Middleware that buffers and routes asynchronous events or tasks between decoupled producers and consumers. |
| **Load Balancer** | Component that distributes incoming network requests evenly across multiple healthy instances of a service. |
| **Eventual Consistency** | Consistency model guaranteeing that if no new updates occur, all distributed replicas will converge to the same value over time. |

---

### Activity 4: Communication Picker (6 Situations)

1. **Order placed -> send confirmation email without blocking the customer's checkout response.**
   - **Correct Choice:** **Asynchronous** (`async`)
   - **Recommended Technology:** Message Queue / Event Bus (e.g., RabbitMQ or Kafka)
   - **Reason:** The Order Service publishes an `OrderPlaced` event and returns `201 Created` immediately while the Notification Service sends the email in the background.

2. **User clicks 'Sign In' -> verify username and password right now before granting dashboard access.**
   - **Correct Choice:** **Synchronous** (`sync`)
   - **Recommended Technology:** REST over HTTPS
   - **Reason:** The caller cannot proceed without an immediate pass/fail authentication decision.

3. **User uploads a 500 MB lecture video -> transcode it into 1080p, 720p, and 480p streams.**
   - **Correct Choice:** **Asynchronous** (`async`)
   - **Recommended Technology:** Message Queue / Job Queue (e.g., RabbitMQ or SQS)
   - **Reason:** Keeping an HTTP connection open for minutes would time out; queuing jobs lets worker nodes process heavy video transcoding reliably.

4. **Checkout service queries internal Inventory Service for live stock count before finalizing payment (sub-15ms budget).**
   - **Correct Choice:** **Synchronous** (`sync`)
   - **Recommended Technology:** gRPC (Protobuf over HTTP/2)
   - **Reason:** Checkout needs an immediate, authoritative answer with low internal latency before charging the card.

5. **IoT weather sensors emit 40,000 temperature readings per second into an analytics pipeline.**
   - **Correct Choice:** **Asynchronous** (`async`)
   - **Recommended Technology:** Event Streaming Broker (e.g., Apache Kafka)
   - **Reason:** High-throughput event streaming absorbs huge burst traffic and lets multiple analytics consumers read at their own pace without crashing producers.

6. **Mobile app opens the Profile screen -> fetch the user's current name, avatar URL, and bio.**
   - **Correct Choice:** **Synchronous** (`sync`)
   - **Recommended Technology:** REST over HTTP
   - **Reason:** Request-response is ideal when a UI screen needs data immediately to render for the user.

---

### Activity 5: Distributed Challenges (CAP Theorem + Resilience & Consistency)

#### Part A: CAP Theorem ("Pick Two: C, A, P")
1. **Global Banking ATM Ledger During Network Split**
   - **CAP Properties:** **C + P** *(Consistency & Partition Tolerance)*
   - **Explanation:** Partition Tolerance (P) is mandatory in distributed networks, and the bank chooses Consistency (C) over Availability (A) by refusing potentially conflicting withdrawals until the link heals.

2. **Social Media Likes & Feed Cache During Network Split**
   - **CAP Properties:** **A + P** *(Availability & Partition Tolerance)*
   - **Explanation:** Under a Partition (P), the system stays Available (A) everywhere and accepts temporary stale reads (eventual consistency) rather than blocking users.

3. **Single-Node ACID Database (No Network Partition)**
   - **CAP Properties:** **C + A** *(Consistency & Availability)*
   - **Explanation:** In the CAP model, a non-distributed single-node database exhibits local Consistency and Availability because there are no network partitions between replicas (though it lacks distributed P).

#### Part B: Network Failure & Consistency Scenarios
4. **Slow Downstream Tax Service**
   - **Correct Answer:** **Timeout + Circuit Breaker (with cached/fallback tax estimate)**
   - **Explanation:** Timeouts bound how long a thread waits, and a Circuit Breaker trips open after repeated failures so the Order Service fails fast or falls back instead of exhausting all threads.

5. **Stale Read After Profile Update**
   - **Correct Answer:** **Eventual Consistency (replication lag)**
   - **Explanation:** Asynchronous read replicas propagate writes shortly after the primary commits. During that replication lag window, reads are eventually consistent—meaning briefly stale.

6. **Duplicate Charge on Flaky Mobile Network**
   - **Correct Answer:** **Attach a unique Idempotency-Key per checkout attempt so the server deduplicates retries**
   - **Explanation:** An idempotency key lets the payment service store the outcome of the first processed request and safely return that same result when a retry arrives with the same key.

---

## 10. Known Limitations
- **Demo-Only Login:** There is no real authentication. Anyone can sign in by typing a name and a student number in the form `0000-00000`. Nothing is checked against a server or a list of accounts. Progress stays in this browser, one record per student number.
- **Client-Side Storage:** Progress, completion dates, and scores are stored in browser `localStorage`, which means a user can inspect or edit values locally via browser developer tools, and data does not sync across different browsers or devices.
- **No Backend Persistence:** Clearing browser site data erases saved progress.
- **Slide files:** Lesson images are local `.webp` files under `/slides`. A missing file shows "Slides not available yet" for that lesson.

---

## 11. Credits and References
- Built with pure HTML5, CSS3, and Vanilla JavaScript (ES6) for college instruction on Microservices and Distributed Systems.
- Architectural concepts referenced from standard distributed systems literature:
  - Sam Newman, *Building Microservices* (Monolith decomposition, service boundaries, resilience patterns).
  - Chris Richardson, *Microservices Patterns* (API Gateway, Client-Side & Server-Side Service Discovery, Circuit Breaker, Messaging).
  - Eric Brewer / Seth Gilbert & Nancy Lynch, *CAP Theorem* (Consistency, Availability, Partition Tolerance trade-offs).
