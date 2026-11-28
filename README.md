# Short-Link Creation & Bot-Traffic Analytics Studio

A frontend web application for creating, managing, and analyzing shortened links with simulated human and bot traffic detection.

## Project Overview

The Short-Link Creation & Bot-Traffic Analytics Studio provides a simple dashboard for generating short links and monitoring their usage.

The application allows users to:

- Create shortened links from long URLs
- Create custom aliases
- Set link expiry dates
- Manage existing shortened links
- Copy generated short links
- Track link clicks
- Simulate incoming traffic
- Classify traffic as human or bot
- View traffic analytics
- Analyze potential bot activity

All project data is stored locally in the browser using `localStorage`.

---

## Features

### Short-Link Creation

Users can enter a long URL and generate a unique short code.

The application also supports:

- Custom aliases
- URL validation
- Expiry dates
- Automatic short-code generation
- Copying generated links

### Link Management

The Link Manager provides functionality for managing created links.

Users can:

- Search links
- Sort links
- View click counts
- Edit links
- Delete links
- Check active and expired links

### Traffic Analytics

The Analytics section displays:

- Total clicks
- Human traffic
- Bot traffic
- Human traffic percentage
- Bot traffic percentage
- Active links
- Per-link click performance

### Bot Traffic Analysis

The Bot Analysis section evaluates simulated traffic using several signals.

The system considers:

- Request interval
- Request frequency
- User-agent information
- Referrer availability

Based on these signals, traffic is classified as either human or bot.

---

## Technology Used

The project is implemented using:

- HTML5
- CSS3
- JavaScript
- Browser Local Storage

No backend server or database is required for the current implementation.

---

## Project Structure

```text
short-link-studio/
│
├── index.html
├── style.css
├── script.js
│
├── link-manager.html
├── link-manager.css
├── link-manager.js
│
├── analytics.html
├── analytics.css
├── analytics.js
│
├── bot-analysis.html
├── bot-analysis.css
├── bot-analysis.js
│
└── README.md

<!-- GitHub Pages deployment refresh -->
