# Slides

Each lesson reads its images from the folder listed in `LESSON_SLIDES` at the top of `app.js`.

```text
slides/module1/01.webp … 20.webp   Lesson 1 — Monolith vs. Microservices
slides/module2/01.webp … 05.webp   Lesson 2 — Service Discovery
slides/module3/01.webp … 09.webp   Lesson 3 — Communication
slides/module4/01.webp … 06.webp   Lesson 4 — Distributed Challenges
```

Paths are built as `folder + "/" + zero-padded number + "." + ext` (for example `slides/module1/03.webp`).

To point a lesson at a different folder later, edit that lesson's `folder`, `count`, and `ext` in `LESSON_SLIDES`. If the folder or an image is missing, the lesson shows the "Slides not available yet" card.
