// Short-Link Studio - Phase 2
// Aayush: Short-Link Engine Logic

let links = JSON.parse(localStorage.getItem("shortLinks")) || [];

let analytics = JSON.parse(localStorage.getItem("analytics")) || {
    total: 0,
    human: 0,
    bot: 0
};


// Generate unique short code
function generateCode() {
    let code;

    do {
        code = Math.random()
            .toString(36)
            .substring(2, 8);
    } while (links.some(link => link.code === code));

    return code;
}


// Save application data
function saveData() {
    localStorage.setItem("shortLinks", JSON.stringify(links));
    localStorage.setItem("analytics", JSON.stringify(analytics));
}


// Create short link
function createShortLink() {

    const urlInput = document.getElementById("longUrl");
    const aliasInput = document.getElementById("customAlias");
    const expiryInput = document.getElementById("expiryDate");
    const result = document.getElementById("result");

    const url = urlInput.value.trim();
    const alias = aliasInput.value.trim();
    const expiry = expiryInput.value;

    if (!url) {
        result.textContent = "Please enter a URL.";
        return;
    }

    let destination;

    try {
        destination = new URL(url);

        if (!["http:", "https:"].includes(destination.protocol)) {
            throw new Error("Invalid protocol");
        }

    } catch {
        result.textContent =
            "Please enter a valid HTTP or HTTPS URL.";
        return;
    }


    const code = alias || generateCode();


    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(code)) {
        result.textContent =
            "Alias must be 3–20 characters.";
        return;
    }


    if (links.some(link => link.code === code)) {
        result.textContent =
            "This alias already exists!";
        return;
    }


    links.push({
        id: Date.now(),
        code: code,
        url: destination.href,
        expiry: expiry || null,
        clicks: 0,
        createdAt: new Date().toISOString()
    });


    saveData();
    displayLinks();

    const shortUrl =
        location.origin +
        location.pathname +
        "#" +
        code;

    result.innerHTML =
        "Short link created: <strong>" +
        shortUrl +
        "</strong>";

    urlInput.value = "";
    aliasInput.value = "";
    expiryInput.value = "";
}


// Check whether a link has expired
function isExpired(link) {

    if (!link.expiry) {
        return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(link.expiry);
    expiry.setHours(0, 0, 0, 0);

    return expiry < today;
}


// Display all links
function displayLinks() {

    const list = document.getElementById("linkList");
    const count = document.getElementById("linkCount");

    list.innerHTML = "";

    count.textContent =
        links.length +
        (links.length === 1 ? " Link" : " Links");


    if (links.length === 0) {
        list.innerHTML =
            "<p>No links created yet.</p>";
        return;
    }


    links.forEach((link, index) => {

        const card = document.createElement("div");
        card.className = "link-card";


        const shortUrl =
            location.origin +
            location.pathname +
            "#" +
            link.code;


        const title = document.createElement("h3");
        title.textContent =
            "Short Link: " + link.code;


        const destination = document.createElement("p");
        destination.textContent =
            "Destination: " + link.url;


        const clicks = document.createElement("p");
        clicks.textContent =
            "Clicks: " + link.clicks;


        const expiry = document.createElement("p");

        if (link.expiry) {

            expiry.textContent =
                isExpired(link)
                    ? "Status: Expired"
                    : "Expires: " + link.expiry;

            expiry.className =
                isExpired(link)
                    ? "expired"
                    : "active";

        } else {

            expiry.textContent =
                "Status: Active";

            expiry.className = "active";
        }


        const shortLink = document.createElement("p");

        shortLink.innerHTML =
            "<strong>Short URL:</strong> " +
            shortUrl;


        // Open button
        const openButton =
            document.createElement("button");

        openButton.textContent =
            "Open Link";

        openButton.disabled =
            isExpired(link);

        openButton.onclick = function () {
            openShortLink(index);
        };


        // Edit button
        const editButton =
            document.createElement("button");

        editButton.textContent =
            "Edit";

        editButton.className =
            "secondary-button";

        editButton.onclick = function () {
            editLink(index);
        };


        // Delete button
        const deleteButton =
            document.createElement("button");

        deleteButton.textContent =
            "Delete";

        deleteButton.className =
            "delete-button";

        deleteButton.onclick = function () {

            if (confirm("Delete this short link?")) {

                links.splice(index, 1);

                saveData();
                displayLinks();
            }
        };


        const actions =
            document.createElement("div");

        actions.className = "link-actions";

        actions.append(
            openButton,
            editButton,
            deleteButton
        );


        card.append(
            title,
            destination,
            clicks,
            expiry,
            shortLink,
            actions
        );

        list.appendChild(card);
    });
}


// Edit destination and expiry
function editLink(index) {

    const link = links[index];

    if (!link) return;


    const newUrl =
        prompt(
            "Enter new destination URL:",
            link.url
        );


    if (!newUrl) return;


    try {

        const destination =
            new URL(newUrl);

        if (
            !["http:", "https:"]
                .includes(destination.protocol)
        ) {
            throw new Error();
        }

        link.url =
            destination.href;

    } catch {

        alert(
            "Please enter a valid HTTP or HTTPS URL."
        );

        return;
    }


    const newExpiry =
        prompt(
            "Enter expiry date (YYYY-MM-DD), or leave blank:",
            link.expiry || ""
        );


    link.expiry =
        newExpiry.trim() || null;


    saveData();
    displayLinks();
}


// Open short link
function openShortLink(index) {

    const link = links[index];

    if (!link) return;


    if (isExpired(link)) {

        alert("This short link has expired.");

        return;
    }


    trackTraffic("human", index);

    window.open(
        link.url,
        "_blank",
        "noopener,noreferrer"
    );
}


// Bot / Human classification
function classifyTraffic(
    interval,
    frequency,
    userAgent,
    referrer
) {

    let risk = 0;

    if (interval < 1)
        risk += 2;

    if (frequency > 10)
        risk += 2;

    if (/bot|crawler|spider/i.test(userAgent))
        risk += 2;

    if (!referrer)
        risk += 1;


    return risk >= 3
        ? "bot"
        : "human";
}


// Track traffic
function trackTraffic(type, index = null) {

    analytics.total++;


    if (type === "bot") {
        analytics.bot++;
    } else {
        analytics.human++;
    }


    if (
        index !== null &&
        links[index]
    ) {
        links[index].clicks++;
    }


    saveData();

    updateAnalytics();
    displayLinks();
}


// Simulate traffic
function simulateTraffic() {

    const interval =
        Math.random() * 5;

    const frequency =
        Math.floor(
            Math.random() * 20
        );

    const userAgent =
        Math.random() > 0.7
            ? "Googlebot"
            : navigator.userAgent;

    const referrer =
        Math.random() > 0.5
            ? "https://example.com"
            : "";


    const result =
        classifyTraffic(
            interval,
            frequency,
            userAgent,
            referrer
        );


    trackTraffic(result);


    alert(
        "Simulated click classified as: " +
        result.toUpperCase()
    );
}


// Update analytics
function updateAnalytics() {

    document.getElementById(
        "totalClicks"
    ).textContent =
        analytics.total;


    document.getElementById(
        "humanClicks"
    ).textContent =
        analytics.human;


    document.getElementById(
        "botClicks"
    ).textContent =
        analytics.bot;
}


// Resolve hash-based short link
function resolveShortLink() {

    const code =
        window.location.hash
            .substring(1);


    if (!code) return;


    const index =
        links.findIndex(
            link => link.code === code
        );


    if (index === -1) {

        document.body.innerHTML =
            "<h2 class='error-page'>" +
            "Short link not found." +
            "</h2>";

        return;
    }


    const link = links[index];


    if (isExpired(link)) {

        document.body.innerHTML =
            "<h2 class='error-page'>" +
            "This short link has expired." +
            "</h2>";

        return;
    }


    trackTraffic("human", index);

    window.location.href =
        link.url;
}


// Initialize
displayLinks();
updateAnalytics();


// Only resolve a short link when a hash exists
if (window.location.hash) {
    resolveShortLink();
}
