// RoastWithCode 🔥

const roasts = [
    "Your confidence is 100%, but your preparation is 0%. 😂",

    "You said 5 minutes, but it's been 5 hours! 😭",

    "Your brain has too many tabs open! 🧠",

    "Error 404: Motivation Not Found! 💀",

    "You are not lazy, you are just running in power-saving mode!"
];

// Generate random roast

function generateRoast() {

    let randomIndex = Math.floor(Math.random() * roasts.length);

    document.getElementById("roastOutput").innerText =
        roasts[randomIndex];
}
