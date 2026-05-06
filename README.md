# Agile Sprint Board

A lightweight single-page web app for managing an agile sprint board.

## Features

- Add new user stories with title, description, priority, assignee, story points, and status
- Organize work into **Backlog**, **In Progress**, and **Done**
- Move tasks across the board with quick action buttons
- Track sprint summary metrics for total stories, completed stories, and completion percentage
- Persist board data in `localStorage`
- Reset the board to sample sprint data for demos

## Project Files

- `index.html` - page structure
- `styles.css` - layout and responsive styling
- `app.js` - board logic and local storage handling

## How to Run

Because this is a static app, you can open `index.html` directly in a browser.

If you want to serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Why this works well for an agile project

This project demonstrates common agile workflow concepts:

- user stories
- sprint tracking
- work-in-progress movement
- completion metrics
- a clean, presentable UI for demos
