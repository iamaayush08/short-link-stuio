
const LINKS_KEY = "shortLinks";
const ANALYTICS_KEY = "analytics";

let links = [];
let analytics = {
    total: 0,
    human: 0,
    bot: 0
};


/* Load shared project data */

function loadData() {
    links = JSON.parse(localStorage.getItem(LINKS_KEY)) || [];

    analytics = JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || {
        total: 0,
        human: 0,
        bot: 0
    };

    analytics.total = Number(analytics.total) || 0;
    analytics.human = Number(analytics.human) || 0;
    analytics.bot = Number(analytics.bot) || 0;
}


/* Calculate percentage */

function getPercentage(value, total) {
    if (total === 0) {
        return 0;
    }

    return Math.round((value / total) * 100);
}


/* Update overview statistics */

function updateStatistics() {

    const total = analytics.total;
    const human = analytics.human;
    const bot = analytics.bot;

    const humanPercent = getPercentage(human, total);
    const botPercent = getPercentage(bot, total);

    document.getElementById("totalTraffic").textContent = total;
    document.getElementById("humanTraffic").textContent = human;
    document.getElementById("botTraffic").textContent = bot;

    document.getElementById("humanRate").textContent =
        `${humanPercent}% of total traffic`;

    document.getElementById("botRate").textContent =
        `${botPercent}% of total traffic`;

    document.getElementById("humanPercent").textContent =
        `${humanPercent}%`;

    document.getElementById("botPercent").textContent =
        `${botPercent}%`;

    document.getElementById("humanProgress").style.width =
        `${humanPercent}%`;

    document.getElementById("botProgress").style.width =
        `${botPercent}%`;

    updateRiskLevel(botPercent);
}


/* Determine overall bot risk */

function updateRiskLevel(botPercent) {

    const riskElement = document.getElementById("riskLevel");
    const descriptionElement =
        document.getElementById("riskDescription");

    if (analytics.total === 0) {

        riskElement.textContent = "Low";
        riskElement.style.color = "#16a34a";

        descriptionElement.textContent =
            "No traffic recorded yet";

        return;
    }

    if (botPercent < 20) {

        riskElement.textContent = "Low";
        riskElement.style.color = "#16a34a";

        descriptionElement.textContent =
            "Low level of automated traffic";

    } else if (botPercent < 50) {

        riskElement.textContent = "Medium";
        riskElement.style.color = "#d97706";

        descriptionElement.textContent =
            "Noticeable automated traffic";

    } else {

        riskElement.textContent = "High";
        riskElement.style.color = "#dc2626";

        descriptionElement.textContent =
            "High level of automated traffic";
    }
}


/* Escape HTML */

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


/* Display link-wise traffic */

function displayLinkAnalysis() {

    const container =
        document.getElementById("linkAnalysis");

    if (links.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No links available</h3>
                <p>
                    Create and generate traffic for a short link
                    to view its analysis.
                </p>
            </div>
        `;

        return;
    }

    const sortedLinks = [...links].sort(
        (a, b) =>
            (Number(b.clicks) || 0) -
            (Number(a.clicks) || 0)
    );

    const maxClicks = Math.max(
        ...sortedLinks.map(link =>
            Number(link.clicks) || 0
        ),
        1
    );

    container.innerHTML = `
        <div class="link-analysis-list"></div>
    `;

    const list =
        container.querySelector(".link-analysis-list");

    sortedLinks.forEach(link => {

        const clicks = Number(link.clicks) || 0;

        const percentage =
            Math.round((clicks / maxClicks) * 100);

        const card =
            document.createElement("div");

        card.className = "link-analysis-card";

        card.innerHTML = `
            <div class="link-top">

                <div>
                    <div class="link-code">
                        ${escapeHTML(link.code)}
                    </div>

                    <div class="link-url">
                        ${escapeHTML(link.url)}
                    </div>
                </div>

                <div class="link-clicks">
                    ${clicks} clicks
                </div>

            </div>

            <div class="mini-bar">
                <div
                    class="mini-bar-fill"
                    style="width: ${percentage}%">
                </div>
            </div>
        `;

        list.appendChild(card);
    });
}


/* Generate analysis summary */

function displaySummary() {

    const container =
        document.getElementById("analysisSummary");

    const total = analytics.total;
    const bot = analytics.bot;
    const human = analytics.human;

    const botPercent =
        getPercentage(bot, total);

    let riskClass = "low";
    let riskTitle = "Low Bot Activity";
    let riskText =
        "The recorded traffic currently contains a relatively small amount of automated activity.";

    if (botPercent >= 20 && botPercent < 50) {

        riskClass = "medium";
        riskTitle = "Moderate Bot Activity";
        riskText =
            "A noticeable portion of the recorded traffic has been classified as automated.";
    }

    if (botPercent >= 50) {

        riskClass = "high";
        riskTitle = "High Bot Activity";
        riskText =
            "Automated traffic represents a large portion of the recorded traffic and should be monitored.";
    }

    if (total === 0) {

        riskClass = "low";
        riskTitle = "No Traffic Yet";
        riskText =
            "Generate traffic using the main dashboard to begin bot analysis.";
    }

    container.innerHTML = `

        <div class="summary-box ${riskClass}">
            <h3>${riskTitle}</h3>
            <p>${riskText}</p>
        </div>

        <div class="summary-box">
            <h3>Human Traffic</h3>
            <p>
                ${human} out of ${total} recorded visits
                were classified as human traffic.
            </p>
        </div>

        <div class="summary-box">
            <h3>Bot Traffic</h3>
            <p>
                ${bot} out of ${total} recorded visits
                were classified as bot traffic.
            </p>
        </div>

    `;
}


/* Refresh page */

function refreshAnalysis() {

    loadData();

    updateStatistics();
    displayLinkAnalysis();
    displaySummary();
}


/* Initialize */

refreshAnalysis();