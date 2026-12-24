// Idea: Roast someone who expects an instant reply
// but has been waiting for hours.

const waitingMinutes = 120;
const partnerStatus = "online";
const messageStatus = "seen";

console.log("❤️ Relationship Debugger");
console.log("--------------------------");

if (partnerStatus === "online" && messageStatus === "seen") {
    console.log("Last seen: Online right now 👀");
    console.log("Your message: Seen ✓✓");
}

if (waitingMinutes >= 60) {
    console.log("Reply status: Still loading...");
    console.log("Their typing speed is powered by a potato.");
    console.log("Error 404: Reply not found 💀");
} else {
    console.log("A reply arrived! Screenshot this historic moment.");
}