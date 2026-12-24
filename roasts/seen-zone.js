// Idea: Roast someone who leaves messages on seen
// but somehow has time to post Instagram stories.

const messageSeen = true;
const storyUploaded = true;
const replyReceived = false;

console.log("📱 Seen Zone Detector");

if (messageSeen && storyUploaded && !replyReceived) {
    console.log("Message seen: YES ✓");
    console.log("Instagram story: UPDATED ✓");
    console.log("Reply: MISSING ❌");
    console.log("Congratulations! You've been promoted to a follower. 💀");
}