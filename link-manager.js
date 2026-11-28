


const LINKS_KEY = "shortLinks";

let links = [];



/* -----------------------------
   LOAD DATA
----------------------------- */

function loadData() {

    links =
        JSON.parse(
            localStorage.getItem(LINKS_KEY)
        ) || [];

}



/* -----------------------------
   SAVE DATA
----------------------------- */

function saveData() {

    localStorage.setItem(
        LINKS_KEY,
        JSON.stringify(links)
    );

}



/* -----------------------------
   CHECK EXPIRY
----------------------------- */

function isExpired(link) {

    if (!link.expiry) {
        return false;
    }

    return new Date(link.expiry) < new Date();

}



/* -----------------------------
   FORMAT DATE
----------------------------- */

function formatDate(date) {

    if (!date) {
        return "Never";
    }

    return new Date(date).toLocaleString();

}



/* -----------------------------
   CREATE SHORT URL
----------------------------- */

function getShortUrl(link) {

    const mainPage =
        new URL("index.html", window.location.href);

    return `${mainPage.href}#${link.code}`;

}



/* -----------------------------
   COPY LINK
----------------------------- */

function copyLink(index) {

    const shortUrl =
        getShortUrl(links[index]);


    navigator.clipboard.writeText(shortUrl)
        .then(() => {

            alert("Short link copied!");

        })
        .catch(() => {

            alert("Unable to copy the link.");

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


    try {

        const url =
            new URL(newUrl);

        if (
            url.protocol !== "http:" &&
            url.protocol !== "https:"
        ) {
            throw new Error();
        }

        link.url = url.href;

    } catch {

        alert(
            "Please enter a valid HTTP or HTTPS URL."
        );

        return;
    }


    const newExpiry =
        prompt(
            "Enter expiry date/time or leave blank:",
            link.expiry || ""
        );


    if (newExpiry !== null) {

        if (newExpiry) {

            if (
                new Date(newExpiry) <= new Date()
            ) {

                alert(
                    "Expiry date must be in the future."
                );

                return;
            }

            link.expiry = newExpiry;

        } else {

            link.expiry = null;

        }

    }


    saveData();

    refreshLinks();

}



/* -----------------------------
   DELETE LINK
----------------------------- */

function deleteLink(index) {

    const link =
        links[index];


    const confirmation =
        confirm(
            `Delete "${link.code}" permanently?`
        );


    if (!confirmation) {
        return;
    }


    links.splice(index, 1);

    saveData();

    refreshLinks();

}



/* -----------------------------
   SORT LINKS
----------------------------- */

function sortLinks(list) {

    const type =
        document.getElementById(
            "sortSelect"
        ).value;


    return [...list].sort((a, b) => {

        if (type === "newest") {

            return (
                new Date(b.createdAt) -
                new Date(a.createdAt)
            );

        }


        if (type === "oldest") {

            return (
                new Date(a.createdAt) -
                new Date(b.createdAt)
            );

        }


        if (type === "clicks") {

            return (
                (b.clicks || 0) -
                (a.clicks || 0)
            );

        }


        if (type === "leastClicks") {

            return (
                (a.clicks || 0) -
                (b.clicks || 0)
            );

        }

    });

}



/* -----------------------------
   DISPLAY LINKS
----------------------------- */

function displayLinks() {

    const container =
        document.getElementById(
            "linkList"
        );


    const search =
        document.getElementById(
            "searchInput"
        ).value
            .toLowerCase()
            .trim();


    let filtered =
        links.filter(link => {

            return (
                link.code
                    .toLowerCase()
                    .includes(search)

                ||

                link.url
                    .toLowerCase()
                    .includes(search)
            );

        });


    filtered =
        sortLinks(filtered);


    document.getElementById(
        "linkCount"
    ).textContent =
        `${filtered.length} ${
            filtered.length === 1
                ? "link"
                : "links"
        }`;


    if (filtered.length === 0) {

        container.innerHTML = `
            <div class="empty">
                <h3>No links found</h3>
                <p>
                    Create a short link from the
                    main dashboard.
                </p>
            </div>
        `;

        return;
    }


    container.innerHTML = "";


    filtered.forEach(link => {

        const index =
            links.indexOf(link);


        const expired =
            isExpired(link);


        const card =
            document.createElement("div");


        card.className =
            `link-card ${
                expired ? "expired" : ""
            }`;


        card.innerHTML = `

            <div class="link-details">

                <div class="top-row">

                    <strong>
                        ${link.code}
                    </strong>

                    <span class="
                        status
                        ${
                            expired
                                ? "expired-status"
                                : "active-status"
                        }
                    ">
                        ${
                            expired
                                ? "Expired"
                                : "Active"
                        }
                    </span>

                </div>


                <a
                    class="short-url"
                    href="${getShortUrl(link)}"
                >
                    ${getShortUrl(link)}
                </a>


                <p class="destination">
                    ${link.url}
                </p>


                <div class="metadata">

                    <span>
                        Clicks:
                        <strong>
                            ${link.clicks || 0}
                        </strong>
                    </span>

                    <span>
                        Created:
                        ${formatDate(link.createdAt)}
                    </span>

                    <span>
                        Expiry:
                        ${formatDate(link.expiry)}
                    </span>

                </div>

            </div>


            <div class="actions">

                <button
                    onclick="copyLink(${index})"
                >
                    Copy
                </button>

                <button
                    onclick="editLink(${index})"
                >
                    Edit
                </button>

                <button
                    class="delete-btn"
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
   UPDATE SUMMARY
----------------------------- */

function updateSummary() {

    const active =
        links.filter(
            link => !isExpired(link)
        ).length;


    const expired =
        links.filter(
            link => isExpired(link)
        ).length;


    const clicks =
        links.reduce(
            (total, link) =>
                total + (link.clicks || 0),
            0
        );


    document.getElementById(
        "totalLinks"
    ).textContent =
        links.length;


    document.getElementById(
        "activeLinks"
    ).textContent =
        active;


    document.getElementById(
        "expiredLinks"
    ).textContent =
        expired;


    document.getElementById(
        "totalClicks"
    ).textContent =
        clicks;

}



/* -----------------------------
   REFRESH
----------------------------- */

function refreshLinks() {

    loadData();

    updateSummary();

    displayLinks();

}



/* -----------------------------
   EVENTS
----------------------------- */

document.getElementById(
    "searchInput"
).addEventListener(
    "input",
    displayLinks
);


document.getElementById(
    "sortSelect"
).addEventListener(
    "change",
    displayLinks
);



/* -----------------------------
   INITIALIZE
----------------------------- */

refreshLinks();
