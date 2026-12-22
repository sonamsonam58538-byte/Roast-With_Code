const roastData = {
    student: [
        "My assignments have a deadline, but my motivation has no arrival date.",
        "Exam preparation: 10% studying, 90% praying.",
        "My attendance is like my Wi-Fi: sometimes unavailable."
    ],

    programmer: [
        "I don't have bugs. I have unexpected features.",
        "My code works perfectly until someone watches it.",
        "Debugging is my daily cardio."
    ],

    friendship: [
        "Friendship is like an array. Some friends are out of bounds.",
        "Best friends share everything, except their passwords.",
        "Our friendship has unlimited errors but zero regrets."
    ],

    relationship: [
        "Relationship status: Connection timed out.",
        "Searching for love... No results found.",
        "My heart needs a software update."
    ],

    daily: [
        "My daily routine is an infinite loop.",
        "Monday is the biggest bug in my calendar.",
        "Life keeps loading, but nothing happens."
    ],

    overthinking: [
        "My brain has 100 tabs open and all are unresponsive.",
        "Overthinking.exe has stopped responding.",
        "I create problems before they even exist."
    ]
};


// Show category roasts
function showCategory(category) {

    const categoryResults = document.getElementById("categoryResults");
    const categoryTitle = document.getElementById("categoryTitle");
    const categoryRoasts = document.getElementById("categoryRoasts");

    const titles = {
        student: "🎓 Student Life Roasts",
        programmer: "💻 Programmer Life Roasts",
        friendship: "😂 Friendship Roasts",
        relationship: "❤️ Relationship Roasts",
        daily: "🌍 Daily Life Roasts",
        overthinking: "🤯 Overthinking Roasts"
    };

    categoryTitle.textContent = titles[category];

    categoryRoasts.innerHTML = "";

    roastData[category].forEach(function(roast) {

        const roastCard = document.createElement("div");

        roastCard.className = "roast-output";
        roastCard.textContent = roast;

        categoryRoasts.appendChild(roastCard);

    });

    categoryResults.style.display = "block";

    categoryResults.scrollIntoView({
        behavior: "smooth"
    });
}


// Random Roast Generator
function generateRoast() {

    const allRoasts = Object.values(roastData).flat();

    const randomIndex = Math.floor(Math.random() * allRoasts.length);

    document.getElementById("roastOutput").textContent =
        allRoasts[randomIndex];

}
// Load actual community codes from GitHub

async function loadCommunityRoasts() {

    const gallery = document.getElementById("githubRoasts");

    gallery.innerHTML = "<p>Loading community codes...</p>";

    const apiURL = "https://api.github.com/repos/sonamsonam58538-byte/Roast-With_Code/contents/roasts";

    try {

        const response = await fetch(apiURL);

        if (!response.ok) {
            throw new Error("Unable to load GitHub files");
        }

        const files = await response.json();

        const codeFiles = files.filter(file =>
            file.type === "file" &&
            /\.(js|py|cpp|java|c|html)$/i.test(file.name)
        );

        gallery.innerHTML = "";

        if (codeFiles.length === 0) {
            gallery.innerHTML = "<p>No community codes available yet.</p>";
            return;
        }

        for (const file of codeFiles) {

            const codeResponse = await fetch(file.download_url);
            const code = await codeResponse.text();

            const card = document.createElement("div");
            card.className = "community-code-card";

            const title = document.createElement("h3");
            title.textContent = "💻 " + file.name;

            const codeBlock = document.createElement("pre");
            const codeText = document.createElement("code");

            // Display code safely; never execute contributor code.
            codeText.textContent = code;

            codeBlock.appendChild(codeText);

            const copyButton = document.createElement("button");
            copyButton.textContent = "📋 Copy Code";

            copyButton.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(code);
                    copyButton.textContent = "Copied!";
                } catch {
                    copyButton.textContent = "Copy failed";
                }
            });

            card.appendChild(title);
            card.appendChild(codeBlock);
            card.appendChild(copyButton);

            gallery.appendChild(card);
        }

    } catch (error) {

        gallery.textContent =
            "Unable to load community codes. Please try again.";

        console.error(error);

    }
}