// Idea: Roast the classic relationship response
// "I'm fine" when absolutely nothing is fine.

const response = "I'm fine";
const actualMood = "angry";

console.log("❤️ Mood Detector");

if (response === "I'm fine" && actualMood !== "happy") {
    console.log("Verbal response: I'm fine 😊");
    console.log("Actual mood: " + actualMood.toUpperCase());
    console.log("Warning: You are currently walking on thin ice.");
    console.log("Error 500: Understanding partner's feelings failed 💀");
}