// Idea: Roast someone who makes promises
// but forgets them faster than their phone password.

const promises = [
    { text: "I'll call you tonight", completed: false },
    { text: "I'll never forget your birthday", completed: false },
    { text: "I'll reply quickly next time", completed: false }
];

console.log("🤝 Promise Tracker");
console.log("-------------------");

promises.forEach((promise, index) => {
    console.log(`${index + 1}. ${promise.text}`);

    if (!promise.completed) {
        console.log("   Status: Promise not found ❌");
    }
});

console.log("\nRelationship reliability: 0% 💀");