const LINKS_KEY = "shortLinks";
const ANALYTICS_KEY = "analytics";

let links = JSON.parse(localStorage.getItem(LINKS_KEY)) || [];

let analytics = JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || {
    total: 0,
    human: 0,
    bot: 0
};



/* -----------------------------
   STORAGE
----------------------------- */

function saveData() {
    localStorage.setItem(LINKS_KEY, JSON.stringify(links));
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
}



/* -----------------------------
   SHORT CODE GENERATION
----------------------------- */

function generateCode(length = 6) {

    const characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    let code = "";

    do {

        code = "";

        for (let i = 0; i < length; i++) {

            const randomIndex =
                Math.floor(Math.random() * characters.length);

            code += characters[randomIndex];
        }

    } while (links.some(link => link.code === code));

    return code;
}



/* -----------------------------
   URL VALIDATION
----------------------------- */

function validateUrl(value) {

    try {

        const url = new URL(value);

        if (
            url.protocol !== "http:" &&
            url.protocol !== "https:"
        ) {
            return false;
        }

        return true;

    } catch {
        return false;
    }
}



/* -----------------------------
   EXPIRY
----------------------------- */

function isExpired(link) {

    if (!link.expiry) {
        return false;
    }

    return new Date(link.expiry) < new Date();
}



/* -----------------------------
   CREATE SHORT LINK
----------------------------- */

function createShortLink() {

    const longUrlInput =
        document.getElementById("longUrl");

    const aliasInput =
        document.getElementById("customAlias");

    const expiryInput =
        document.getElementById("expiryDate");

    const result =
        document.getElementById("result");


    const longUrl =
        longUrlInput.value.trim();

    const alias =
        aliasInput.value.trim();

    const expiry =
        expiryInput.value;


    result.className = "result";


    /* Validate URL */

    if (!longUrl) {

        result.textContent =
            "Please enter a destination URL.";

        result.classList.add("error");

        return;
    }


    if (!validateUrl(longUrl)) {

        result.textContent =
            "Please enter a valid HTTP or HTTPS URL.";

        result.classList.add("error");

        return;
    }


    /* Validate alias */

    if (alias) {

        if (!/^[a-zA-Z0-9-_]+$/.test(alias)) {

            result.textContent =
                "Alias can contain only letters, numbers, hyphens and underscores.";

            result.classList.add("error");

            return;
        }


        if (links.some(link => link.code === alias)) {

            result.textContent =
                "This custom alias already exists.";

            result.classList.add("error");

            return;
        }
    }


    /* Validate expiry */

    if (expiry) {

        if (new Date(expiry) <= new Date()) {

            result.textContent =
                "Expiry date must be in the future.";

            result.classList.add("error");

            return;
        }
    }


    const code =
        alias || generateCode();


    const newLink = {

        id: Date.now(),

        code: code,

        url: new URL(longUrl).href,

        expiry: expiry || null,

        clicks: 0,

        createdAt: new Date().toISOString()

    };


    links.push(newLink);

    saveData();

    displayLinks();

    updateAnalytics();


    const shortUrl =
        `${window.location.origin}${window.location.pathname}#${code}`;


    result.innerHTML = `
        <strong>Short link created:</strong><br>
        <a href="${shortUrl}">
            ${shortUrl}
        </a>
    `;

    result.classList.add("success");


    longUrlInput.value = "";
    aliasInput.value = "";
    expiryInput.value = "";
}



/* -----------------------------
   DISPLAY LINKS
----------------------------- */

function displayLinks() {

    const container =
        document.getElementById("linkList");

    const count =
        document.getElementById("linkCount");


    count.textContent =
        `${links.length} ${links.length === 1 ? "link" : "links"}`;


    if (links.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No links created yet</h3>
                <p>Create your first short link above.</p>
            </div>
        `;

        return;
    }


    container.innerHTML = "";


    [...links].reverse().forEach((link) => {

        const index =
            links.indexOf(link);

        const expired =
            isExpired(link);


        const shortUrl =
            `${window.location.origin}${window.location.pathname}#${link.code}`;


        const card =
            document.createElement("div");

        card.className =
            `link-card ${expired ? "expired" : ""}`;


        card.innerHTML = `

            <div class="link-main">

                <div class="link-top">

                    <span class="short-code">
                        ${link.code}
                    </span>

                    <span class="status ${expired ? "expired-status" : "active-status"}">
                        ${expired ? "Expired" : "Active"}
                    </span>

                </div>


                <a
                    class="short-url"
                    href="${shortUrl}"
                >
                    ${shortUrl}
                </a>


                <p class="destination">
                    ${link.url}
                </p>


                <div class="link-meta">

                    <span>
                        Clicks: <strong>${link.clicks || 0}</strong>
                    </span>

                    <span>
                        Created:
                        ${formatDate(link.createdAt)}
                    </span>

                    <span>
                        Expiry:
                        ${link.expiry
                            ? formatDate(link.expiry)
                            : "Never"}
                    </span>

                </div>

            </div>


            <div class="link-actions">

                <button
                    class="small-btn"
                    onclick="copyShortLink(${index})"
                >
                    Copy
                </button>


                <button
                    class="small-btn"
                    onclick="editLink(${index})"
                >
                    Edit
                </button>


                <button
                    class="small-btn danger"
                    onclick="deleteLink(${index})"
                >
                    Delete
                </button>

            </div>
        `;


        container.appendChild(card);

    });
}



/* -----------------------------
   FORMAT DATE
----------------------------- */

function formatDate(date) {

    return new Date(date).toLocaleString();

}



/* -----------------------------
   COPY SHORT LINK
----------------------------- */

function copyShortLink(index) {

    const link =
        links[index];


    const shortUrl =
        `${window.location.origin}${window.location.pathname}#${link.code}`;


    navigator.clipboard.writeText(shortUrl)
        .then(() => {

            alert("Short link copied to clipboard.");

        })
        .catch(() => {

            alert("Unable to copy the short link.");

        });
}



/* -----------------------------
   EDIT LINK
----------------------------- */

function editLink(index) {

    const link =
        links[index];


    const newUrl =
        prompt(
            "Enter new destination URL:",
            link.url
        );


    if (newUrl === null) {
        return;
    }


    if (!validateUrl(newUrl)) {

        alert("Please enter a valid HTTP or HTTPS URL.");

        return;
    }


    const newExpiry =
        prompt(
            "Enter expiry date/time or leave blank for no expiry:",
            link.expiry || ""
        );


    if (newExpiry !== null) {

        if (newExpiry) {

            if (new Date(newExpiry) <= new Date()) {

                alert("Expiry date must be in the future.");

                return;
            }

            link.expiry = newExpiry;

        } else {

            link.expiry = null;

        }
    }


    link.url =
        new URL(newUrl).href;


    saveData();

    displayLinks();

}



/* -----------------------------
   DELETE LINK
----------------------------- */

function deleteLink(index) {

    const link =
        links[index];


    const confirmed =
        confirm(
            `Delete the short link "${link.code}"?`
        );


    if (!confirmed) {
        return;
    }


    links.splice(index, 1);

    saveData();

    displayLinks();

}



/* -----------------------------
   SHORT-LINK RESOLUTION
----------------------------- */

function resolveShortLink() {

    const code =
        window.location.hash.substring(1);


    if (!code) {
        return;
    }


    const link =
        links.find(item => item.code === code);


    if (!link) {

        alert("Short link not found.");

        return;
    }


    if (isExpired(link)) {

        alert("This short link has expired.");

        return;
    }


    link.clicks =
        (link.clicks || 0) + 1;


    analytics.total++;

    trackTraffic("human", links.indexOf(link));

    saveData();


    window.location.href =
        link.url;
}



/* -----------------------------
   TRAFFIC CLASSIFICATION
----------------------------- */

function classifyTraffic(
    interval,
    frequency,
    userAgent,
    referrer
) {

    let risk = 0;


    if (interval < 1) {
        risk += 2;
    }


    if (frequency > 10) {
        risk += 2;
    }


    if (/bot|crawler|spider/i.test(userAgent)) {
        risk += 2;
    }


    if (!referrer) {
        risk += 1;
    }


    return risk >= 3
        ? "bot"
        : "human";
}



/* -----------------------------
   TRACK TRAFFIC
----------------------------- */

function trackTraffic(type, index = null) {

    if (type === "bot") {
        analytics.bot++;
    } else {
        analytics.human++;
    }


    if (index !== null && links[index]) {

        links[index].clicks =
            (links[index].clicks || 0) + 1;
    }


    analytics.total++;

    saveData();

    updateAnalytics();

}



/* -----------------------------
   SIMULATE TRAFFIC
----------------------------- */

function simulateTraffic() {

    if (links.length === 0) {

        alert(
            "Create a short link before simulating traffic."
        );

        return;
    }


    const randomIndex =
        Math.floor(Math.random() * links.length);


    const interval =
        Math.random() * 3;


    const frequency =
        Math.floor(Math.random() * 15);


    const userAgents = [

        "Mozilla/5.0",

        "Chrome Browser",

        "Googlebot",

        "Mozilla/5.0",

        "Spider Crawler"

    ];


    const userAgent =
        userAgents[
            Math.floor(Math.random() * userAgents.length)
        ];


    const referrer =
        Math.random() > 0.3
            ? "https://google.com"
            : "";


    const trafficType =
        classifyTraffic(
            interval,
            frequency,
            userAgent,
            referrer
        );


    links[randomIndex].clicks =
        (links[randomIndex].clicks || 0) + 1;


    analytics.total++;


    if (trafficType === "bot") {

        analytics.bot++;

    } else {

        analytics.human++;

    }


    saveData();

    displayLinks();

    updateAnalytics();


    alert(
        `Simulated ${trafficType} traffic`
    );

}



/* -----------------------------
   UPDATE ANALYTICS
----------------------------- */

function updateAnalytics() {

    document.getElementById("totalClicks").textContent =
        analytics.total;


    document.getElementById("humanClicks").textContent =
        analytics.human;


    document.getElementById("botClicks").textContent =
        analytics.bot;

}



/* -----------------------------
   INITIALIZATION
----------------------------- */

displayLinks();

updateAnalytics();

resolveShortLink();
