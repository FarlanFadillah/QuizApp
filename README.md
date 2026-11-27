# QuickQuiz

A small multiple-choice quiz website built with plain HTML, CSS, and JavaScript.

## Run locally

Because the questions are loaded with `fetch()`, run the folder through a local web server instead of opening `index.html` directly.

For example, if you have Node.js installed:

```bash
npx serve .
```

Or with Python:

```bash
python -m http.server 8000
```

Then open the local address printed by the server (for Python, usually `http://localhost:8000`).

## Add or edit questions

Open `questions.json`. Each question uses this structure:

```json
{
  "category": "General Knowledge",
  "question": "Your question goes here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": 0,
  "explanation": "Optional explanation shown after the user answers."
}
```

- `options` must contain exactly 4 choices.
- `answer` is the zero-based index of the correct option: `0` = first, `1` = second, `2` = third, `3` = fourth.
- `explanation` is optional.
- Add more question objects separated by commas inside the JSON array.

No JavaScript changes are needed when adding questions.
