# Role C - Event Detail and Real-time Interactions

This branch contains a focused front-end slice for the event platform's single event experience.

## Included work

- `event_detail.html` for the full event presentation
- a highlighted PayID / bank transfer instructions block
- jQuery-based asynchronous "Like" interaction
- jQuery-based asynchronous "Join / Leave Event" interaction
- capacity-aware UI states including a sold out badge and disabled join button when full

## Files

- `index.html` - simple entry page linking to the event detail screen
- `event_detail.html` - main event detail page
- `styles.css` - styling for the landing page and event detail layout
- `app.js` - jQuery interaction logic with mock AJAX behavior backed by `localStorage`
- `jquery.min.js` - local jQuery dependency

## Run locally

```bash
python3 -m http.server 8000
```

Then open:

- `http://localhost:8000/`
- `http://localhost:8000/event_detail.html`

## Notes

The project uses a small simulated AJAX layer so the page behaves like a real asynchronous interface even without a backend service. Interaction state is stored in `localStorage` for demo purposes.
