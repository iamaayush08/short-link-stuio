const LINKS_KEY = "shortLinks";
const ANALYTICS_KEY = "analytics";

let links = [];
let analytics = {
    total: 0,
    human: 0,
    bot: 0
};


/* Load shared data */

function loadData() {
    links = JSON.parse(localStorage.getItem(LINKS_KEY)) || [];

    analytics = JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || {
        total: 0,
        human: 0,
        bot: 0
    };

    // Protect against missing values
    analytics.total = Number(analytics.total) || 0;
    analytics.human = Number(analytics.human) || 0;
    analytics.bot = Number(analytics.bot) || 0;
}


/* Check whether a link has expired */

function isExpired(link) {
    if (!link.expiry) {
        return false;
    }

    return new Date(link.expiry) < new Date();
}


/* Calculate percentage */

function percentage(value, total) {
    if (total === 0) {
        return 0;
    }

    return Math.round((value / total) * 100);
}


/* Update main statistics */

function updateStatistics() {
    const totalClicks = analytics.total;
    const humanClicks = analytics.human;
    const botClicks = analytics.bot;

    const activeLinks = links.filter(link => !isExpired(link)).length;

    const humanPercent = percentage(humanClicks, totalClicks);
    const botPercent = percentage(botClicks, totalClicks);

    document.getElementById("totalClicks").textContent = totalClicks;
    document.getElementById("humanClicks").textContent = humanClicks;
    document.getElementById("botClicks").textContent = botClicks;
    document.getElementById("activeLinks").textContent = activeLinks;

    document.getElementById("humanPercentage").textContent =
        `${humanPercent}% of total traffic`;

    document.getElementById("botPercentage").textContent =
        `${botPercent}% of total traffic`;

    document.getElementById("humanBarValue").textContent =
        `${humanPercent}%`;

    document.getElementById("botBarValue").textContent =
        `${botPercent}%`;

    document.getElementById("humanBar").style.width =
        `${humanPercent}%`;

    document.getElementById("botBar").style.width =
        `${botPercent}%`;
}


/* Get short URL */

function getShortUrl(link) {
    return `${window.location.origin}${window.location.pathname.replace(
        "analytics.html",
        "index.html"
    )}#${link.code}`;
}


/* Display individual link performance */

function displayLinkAnalytics() {
    const container = document.getElementById("linkAnalytics");

    if (links.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No links available</h3>
                <p>Create a short link first to start viewing analytics.</p>
            </div>
        `;

        return;
    }

    const sortedLinks = [...links].sort(
        (a, b) => (Number(b.clicks) || 0) - (Number(a.clicks) || 0)
    );

    const highestClicks = Math.max(
        ...sortedLinks.map(link => Number(link.clicks) || 0),
        1
    );

    container.innerHTML = "";

    sortedLinks.forEach(link => {

        const clicks = Number(link.clicks) || 0;

        const barWidth = Math.round(
            (clicks / highestClicks) * 100
        );

        const row = document.createElement("div");

        row.className = "link-row";

        row.innerHTML = `
            <div class="link-info">
                <div class="short-code">
                    ${escapeHTML(link.code)}
                </div>

                <div class="destination">
                    ${escapeHTML(link.url)}
                </div>
            </div>

            <div class="click-bar">
                <div
                    class="click-bar-fill"
                    style="width: ${barWidth}%">
                </div>
            </div>

            <div class="click-number">
                ${clicks} clicks
            </div>
        `;

        container.appendChild(row);
    });
}


/* Generate traffic insights */

function displayInsights() {
    const container = document.getElementById("insightsContent");

    const totalClicks = analytics.total;
    const humanClicks = analytics.human;
    const botClicks = analytics.bot;

    const humanPercent = percentage(humanClicks, totalClicks);
    const botPercent = percentage(botClicks, totalClicks);

    let mostClickedLink = null;

    if (links.length > 0) {
        mostClickedLink = [...links].sort(
            (a, b) => (Number(b.clicks) || 0) -
                      (Number(a.clicks) || 0)
        )[0];
    }

    let mostClickedText = "No clicks yet";

    if (mostClickedLink && Number(mostClickedLink.clicks) > 0) {
        mostClickedText =
            `${mostClickedLink.code} (${mostClickedLink.clicks} clicks)`;
    }

    let trafficType = "No traffic yet";

    if (totalClicks > 0) {
        if (humanPercent > botPercent) {
            trafficType = "Mostly human traffic";
        } else if (botPercent > humanPercent) {
            trafficType = "Mostly bot traffic";
        } else {
            trafficType = "Equal human and bot traffic";
        }
    }

    container.innerHTML = `
        <div class="insight-list">

            <div class="insight">
                <div class="insight-title">
                    Dominant Traffic
                </div>

                <div class="insight-value">
                    ${trafficType}
                </div>

                <div class="insight-text">
                    Human: ${humanPercent}% |
                    Bot: ${botPercent}%
                </div>
            </div>

            <div class="insight">
                <div class="insight-title">
                    Most Clicked Link
                </div>

                <div class="insight-value">
                    ${escapeHTML(mostClickedText)}
                </div>

                <div class="insight-text">
                    Based on recorded clicks
                </div>
            </div>

            <div class="insight">
                <div class="insight-title">
                    Total Short Links
                </div>

                <div class="insight-value">
                    ${links.length}
                </div>

                <div class="insight-text">
                    ${links.filter(link => !isExpired(link)).length}
                    currently active
                </div>
            </div>

        </div>
    `;
}


/* Basic HTML escaping */

function escapeHTML(value) {
    if (value === undefined || value === null) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* Refresh entire analytics page */

function refreshAnalytics() {
    loadData();
    updateStatistics();
    displayLinkAnalytics();
    displayInsights();
}


/* Start */

refreshAnalytics();
