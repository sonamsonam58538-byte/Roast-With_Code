// =====================================
// SUPABASE CONNECTION
// =====================================

const SUPABASE_URL = "https://qknosuevuygjsdnnvotx.supabase.co";

const SUPABASE_KEY = "sb_publishable_NqC3HR7yHrjf5C2kF5a47w_g9ogqhqS";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const REPO = "sonamsonam58538-byte/Roast-With_Code";


// =====================================
// GLOBAL VARIABLES
// =====================================

let communityPosts = [];

let currentSort = "trending";

let currentSession = null;

let currentPostIndex = 0;

let activeCommentPost = null;

const githubLoginBtn =
    document.getElementById("githubLoginBtn");


// =====================================
// ROAST DATA
// =====================================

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


// =====================================
// SHOW CATEGORY ROASTS
// =====================================

function showCategory(category) {

    const categoryResults =
        document.getElementById("categoryResults");

    const categoryTitle =
        document.getElementById("categoryTitle");

    const categoryRoasts =
        document.getElementById("categoryRoasts");

    const titles = {

        student: "🎓 Student Life Roasts",
        programmer: "💻 Programmer Life Roasts",
        friendship: "😂 Friendship Roasts",
        relationship: "❤️ Relationship Roasts",
        daily: "🌍 Daily Life Roasts",
        overthinking: "🤯 Overthinking Roasts"

    };

    if (!roastData[category]) return;

    categoryTitle.textContent = titles[category];

    categoryRoasts.innerHTML = "";

    roastData[category].forEach(function(roast) {

        const card = document.createElement("div");

        card.className = "roast-output";

        card.textContent = roast;

        categoryRoasts.appendChild(card);

    });

    categoryResults.style.display = "block";

    categoryResults.scrollIntoView({
        behavior: "smooth"
    });

}


// =====================================
// RANDOM ROAST GENERATOR
// =====================================

function generateRoast() {

    const allRoasts = Object.values(roastData).flat();

    const randomIndex =
        Math.floor(Math.random() * allRoasts.length);

    document.getElementById("roastOutput").textContent =
        allRoasts[randomIndex];

}


// =====================================
// GITHUB LOGIN
// =====================================

async function loginWithGitHub() {

    const { error } =
        await supabaseClient.auth.signInWithOAuth({

            provider: "github",

            options: {

                redirectTo:
                    window.location.origin +
                    window.location.pathname

            }

        });

    if (error) {
        alert(error.message);
    }

}


// =====================================
// GITHUB LOGOUT
// =====================================

async function logoutGitHub() {

    const { error } =
        await supabaseClient.auth.signOut();

    if (error) {
        alert(error.message);
    }

}


// =====================================
// LOGIN BUTTON EVENT
// =====================================

if (githubLoginBtn) {

    githubLoginBtn.addEventListener("click", async function() {

        if (currentSession) {

            await logoutGitHub();

        } else {

            await loginWithGitHub();

        }

    });

}


// =====================================
// GET CURRENT USER
// =====================================

async function getCurrentUser() {

    const { data, error } =
        await supabaseClient.auth.getUser();

    if (error) {
        console.error(error);
        return null;
    }

    return data.user;

}


// =====================================
// LOAD GITHUB PROFILE
// =====================================

async function loadGitHubProfile() {

    const profileBox =
        document.getElementById("githubUserProfile");

    if (!profileBox) return;

    profileBox.innerHTML = "";

    if (!currentSession) return;

    const user = currentSession.user;

    const username =
        user.user_metadata.user_name ||
        user.user_metadata.preferred_username ||
        "GitHub User";

    const avatar =
        user.user_metadata.avatar_url || "";

    const profileURL =
        "https://github.com/" + username;

    if (avatar) {

        const image = document.createElement("img");

        image.src = avatar;

        image.alt = username;

        image.loading = "lazy";

        profileBox.appendChild(image);

    }

    const link = document.createElement("a");

    link.href = profileURL;

    link.target = "_blank";

    link.rel = "noopener noreferrer";

    link.textContent = "@" + username;

    profileBox.appendChild(link);

}


// =====================================
// UPDATE LOGIN BUTTON
// =====================================

async function updateLoginButton() {

    if (!githubLoginBtn) return;

    if (currentSession) {

        const user = currentSession.user;

        const username =
            user.user_metadata.user_name ||
            user.user_metadata.preferred_username ||
            "GitHub User";

        githubLoginBtn.textContent =
            "@" + username + " | Logout";

    } else {

        githubLoginBtn.textContent =
            "Login with GitHub";

    }

}


// =====================================
// SUBMIT YOUR ROAST
// =====================================

const submitRoastForm =
    document.getElementById("submitRoastForm");

if (submitRoastForm) {

    submitRoastForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const user = await getCurrentUser();

        if (!user) {
            alert("Please login with GitHub before submitting.");
            return;
        }

        const title =
            document.getElementById("postTitle").value.trim();

        const language =
            document.getElementById("postLanguage").value;

        const code =
            document.getElementById("postCode").value.trim();

        const submitButton =
            document.getElementById("submitRoastBtn");

        const message =
            document.getElementById("submitMessage");

        if (!title || !language || !code) {
            message.textContent = "Please fill all fields.";
            return;
        }

        submitButton.disabled = true;

        submitButton.textContent = "Submitting...";

        message.textContent = "";

        const githubPath =
            "community/" + crypto.randomUUID() + ".txt";

        const { error } = await supabaseClient
            .from("posts")
            .insert({

                github_path: githubPath,

                title: title,

                language: language,

                github_url: "",

                submitted_by: user.id,

                code: code

            });

        if (error) {

            console.error(error);

            message.textContent =
                "Submission failed: " + error.message;

        } else {

            message.textContent =
                "🎉 Your roast has been submitted successfully!";

            submitRoastForm.reset();

            await loadCommunityRoasts();

        }

        submitButton.disabled = false;

        submitButton.textContent = "🚀 Submit Your Roast";

    });

}


// =====================================
// LOAD COMMUNITY CODES
// =====================================

async function loadCommunityRoasts() {

    const gallery =
        document.getElementById("githubRoasts");

    if (!gallery) return;

    gallery.textContent = "Loading community codes...";

    try {

        const apiURL =
            `https://api.github.com/repos/${REPO}/contents/roasts`;

        const response = await fetch(apiURL);

        if (!response.ok) {
            throw new Error("GitHub API request failed");
        }

        const files = await response.json();

        const codeFiles = files.filter(file =>

            file.type === "file" &&

            /\.(js|py|cpp|java|c|html)$/i.test(file.name)

        );


        // DATABASE POSTS

        const { data: databasePosts, error } =
            await supabaseClient
                .from("posts")
                .select("*");

        if (error) throw error;


        // ALL LIKES

        const { data: allLikes, error: likesError } =
            await supabaseClient
                .from("likes")
                .select("id, post_id, user_id");

        if (likesError) throw likesError;


        // ALL COMMENTS

        const { data: allComments, error: commentsError } =
            await supabaseClient
                .from("comments")
                .select("id, post_id, user_id, content, created_at");

        if (commentsError) throw commentsError;


        const languages = {

            js: "JavaScript",
            py: "Python",
            cpp: "C++",
            java: "Java",
            c: "C",
            html: "HTML"

        };


        communityPosts = [];


        // =====================================
        // GITHUB REPOSITORY POSTS
        // =====================================

        for (const file of codeFiles) {

            const codeResponse =
                await fetch(file.download_url);

            if (!codeResponse.ok) continue;

            const code = await codeResponse.text();


            // CONTRIBUTOR

            const commitURL =
                `https://api.github.com/repos/${REPO}/commits?path=${encodeURIComponent(file.path)}&per_page=1`;

            const commitsResponse =
                await fetch(commitURL);

            let contributor = null;

            let commitDate = null;

            if (commitsResponse.ok) {

                const commits = await commitsResponse.json();

                if (commits.length > 0) {

                    contributor = commits[0].author;

                    commitDate =
                        commits[0].commit.author.date;

                }

            }


            const extension =
                file.name.split(".").pop().toLowerCase();


            const databasePost =
                databasePosts.find(post =>
                    post.github_path === file.path
                );


            let likes = [];

            let comments = [];

            if (databasePost) {

                likes = allLikes.filter(like =>
                    like.post_id === databasePost.id
                );

                comments = allComments.filter(comment =>
                    comment.post_id === databasePost.id
                );

            }


            communityPosts.push({

                file,

                code,

                contributor,

                language: languages[extension] || extension,

                databasePost,

                likesCount: likes.length,

                commentCount: comments.length,

                likes,

                comments,

                commitDate

            });

        }


        // =====================================
        // USER SUBMITTED POSTS
        // =====================================

        const userPosts = databasePosts.filter(post =>

            post.code &&

            post.github_path &&

            post.github_path.startsWith("community/")

        );


        for (const post of userPosts) {

            const likes = allLikes.filter(like =>
                like.post_id === post.id
            );

            const comments = allComments.filter(comment =>
                comment.post_id === post.id
            );


            communityPosts.push({

                file: {

                    name: post.title,

                    path: post.github_path

                },

                code: post.code,

                contributor: null,

                language: post.language,

                databasePost: post,

                likesCount: likes.length,

                commentCount: comments.length,

                likes,

                comments,

                commitDate: post.created_at

            });

        }


        currentPostIndex = 0;

        displayCommunityFeed();

    }

    catch (error) {

        console.error("Community feed error:", error);

        gallery.textContent =
            "Unable to load community codes. Please refresh the page.";

    }

}


// =====================================
// SORT COMMUNITY POSTS
// =====================================

function getSortedPosts() {

    const posts = [...communityPosts];

    if (currentSort === "liked") {

        posts.sort((a, b) =>
            b.likesCount - a.likesCount
        );

    }

    else if (currentSort === "latest") {

        posts.sort((a, b) => {

            const dateA =
                new Date(a.commitDate || 0);

            const dateB =
                new Date(b.commitDate || 0);

            return dateB - dateA;

        });

    }

    else {

        posts.sort((a, b) => {

            const scoreA =
                a.likesCount + a.commentCount;

            const scoreB =
                b.likesCount + b.commentCount;

            return scoreB - scoreA;

        });

    }

    return posts;

}


// =====================================
// DISPLAY COMMUNITY FEED
// =====================================

function displayCommunityFeed() {

    const gallery =
        document.getElementById("githubRoasts");

    if (!gallery) return;

    gallery.innerHTML = "";

    const sortedPosts = getSortedPosts();


    if (sortedPosts.length === 0) {

        gallery.textContent =
            "No community codes available yet.";

        updateNavigationButtons(0);

        return;

    }


    if (currentPostIndex >= sortedPosts.length) {
        currentPostIndex = sortedPosts.length - 1;
    }

    if (currentPostIndex < 0) {
        currentPostIndex = 0;
    }


    const post = sortedPosts[currentPostIndex];


    // =====================================
    // MAIN CARD
    // =====================================

    const card = document.createElement("div");

    card.className = "community-code-card";


    // =====================================
    // POST HEADER
    // =====================================

    const header = document.createElement("div");

    header.className = "post-header";


    const title = document.createElement("h3");

    title.textContent = "💻 " + post.file.name;

    header.appendChild(title);


    const postNumber = document.createElement("span");

    postNumber.className = "post-number";

    postNumber.textContent =
        `${currentPostIndex + 1} / ${sortedPosts.length}`;

    header.appendChild(postNumber);

    card.appendChild(header);


    // =====================================
    // CONTRIBUTOR
    // =====================================

    const author = document.createElement("div");

    author.className = "contributor-info";


    if (post.contributor && post.contributor.login) {

        const avatar = document.createElement("img");

        avatar.src = post.contributor.avatar_url;

        avatar.alt = post.contributor.login;

        avatar.loading = "lazy";


        const profile = document.createElement("a");

        profile.href = post.contributor.html_url;

        profile.target = "_blank";

        profile.rel = "noopener noreferrer";

        profile.textContent =
            "@" + post.contributor.login;


        author.appendChild(avatar);

        author.appendChild(profile);

    }

    else {

        author.textContent =
            "Community Contributor";

    }

    card.appendChild(author);


    // =====================================
    // LANGUAGE
    // =====================================

    const language = document.createElement("p");

    language.className = "post-language";

    language.textContent =
        "Language: " + post.language;

    card.appendChild(language);


    // =====================================
    // CODE AREA
    // =====================================

    const codeWrapper = document.createElement("div");

    codeWrapper.className = "post-code-wrapper";


    const pre = document.createElement("pre");

    const codeElement = document.createElement("code");

    codeElement.textContent = post.code;

    pre.appendChild(codeElement);

    codeWrapper.appendChild(pre);

    card.appendChild(codeWrapper);


    // =====================================
    // ACTION BAR
    // =====================================

    const actionBar = document.createElement("div");

    actionBar.className = "post-action-bar";


    // COPY BUTTON

    const copyButton = document.createElement("button");

    copyButton.className = "post-action-btn";

    copyButton.innerHTML = "📋 <span>Copy</span>";

    copyButton.addEventListener("click", async function() {

        try {

            await navigator.clipboard.writeText(post.code);

            copyButton.innerHTML = "✅ <span>Copied</span>";

            setTimeout(function() {

                copyButton.innerHTML =
                    "📋 <span>Copy</span>";

            }, 2000);

        }

        catch {

            alert("Unable to copy code.");

        }

    });

    actionBar.appendChild(copyButton);


    // =====================================
    // LIKE BUTTON
    // =====================================

    const likeButton = document.createElement("button");

    likeButton.className = "post-action-btn";

    if (post.databasePost) {

        updateLikeButton(likeButton, post);

        likeButton.addEventListener("click", async function() {

            await toggleLike(likeButton, post);

        });

    }

    else {

        likeButton.innerHTML =
            `🤍 <span>${post.likesCount} Likes</span>`;

        likeButton.disabled = true;

    }

    actionBar.appendChild(likeButton);


    // =====================================
    // COMMENT BUTTON
    // =====================================

    const commentButton = document.createElement("button");

    commentButton.className = "post-action-btn";

    commentButton.innerHTML =
        `💬 <span>${post.commentCount} Comments</span>`;

    if (post.databasePost) {

        commentButton.addEventListener("click", function() {

            openCommentDrawer(post);

        });

    }

    else {

        commentButton.disabled = true;

    }

    actionBar.appendChild(commentButton);


    card.appendChild(actionBar);


    gallery.appendChild(card);


    updateNavigationButtons(sortedPosts.length);

}


// =====================================
// UPDATE NAVIGATION BUTTONS
// =====================================

function updateNavigationButtons(totalPosts) {

    const previousButton =
        document.getElementById("prevPostBtn");

    const nextButton =
        document.getElementById("nextPostBtn");


    if (previousButton) {

        previousButton.disabled =
            currentPostIndex <= 0 || totalPosts === 0;

    }

    if (nextButton) {

        nextButton.disabled =
            currentPostIndex >= totalPosts - 1 ||
            totalPosts === 0;

    }

}


// =====================================
// PREVIOUS POST
// =====================================

function previousPost() {

    if (currentPostIndex > 0) {

        currentPostIndex--;

        displayCommunityFeed();

    }

}


// =====================================
// NEXT POST
// =====================================

function nextPost() {

    const totalPosts = getSortedPosts().length;

    if (currentPostIndex < totalPosts - 1) {

        currentPostIndex++;

        displayCommunityFeed();

    }

}


// =====================================
// NAVIGATION EVENTS
// =====================================

const previousButton =
    document.getElementById("prevPostBtn");

const nextButton =
    document.getElementById("nextPostBtn");


if (previousButton) {

    previousButton.addEventListener("click", previousPost);

}

if (nextButton) {

    nextButton.addEventListener("click", nextPost);

}


// =====================================
// UPDATE LIKE BUTTON
// =====================================

function updateLikeButton(button, post) {

    const user = currentSession?.user || null;

    const liked = user && post.likes.some(like =>

        like.user_id === user.id

    );

    button.innerHTML =
        `${liked ? "❤️" : "🤍"} <span>${post.likes.length} Likes</span>`;

}


// =====================================
// TOGGLE LIKE
// =====================================

async function toggleLike(button, post) {

    const currentUser = await getCurrentUser();

    if (!currentUser) {

        alert("Please login with GitHub to like this post.");

        return;

    }


    button.disabled = true;

    const existingLike = post.likes.find(like =>

        like.user_id === currentUser.id

    );


    if (existingLike) {

        const { error } = await supabaseClient

            .from("likes")

            .delete()

            .eq("post_id", post.databasePost.id)

            .eq("user_id", currentUser.id);


        if (error) {

            alert(error.message);

            button.disabled = false;

            return;

        }


        post.likes = post.likes.filter(like =>

            like.user_id !== currentUser.id

        );

    }

    else {

        const { data, error } = await supabaseClient

            .from("likes")

            .insert({

                post_id: post.databasePost.id,

                user_id: currentUser.id

            })

            .select("id, post_id, user_id")

            .single();


        if (error) {

            alert(error.message);

            button.disabled = false;

            return;

        }


        post.likes.push(data);

    }


    post.likesCount = post.likes.length;

    button.disabled = false;

    displayCommunityFeed();

}


// =====================================
// OPEN COMMENT DRAWER
// =====================================

function openCommentDrawer(post) {

    const drawer =
        document.getElementById("commentDrawer");

    if (!drawer) {

        alert("Comment drawer HTML is missing.");

        return;

    }


    activeCommentPost = post;

    drawer.classList.add("active");

    drawer.setAttribute("aria-hidden", "false");

    displayDrawerComments(post);

}


// =====================================
// CLOSE COMMENT DRAWER
// =====================================

function closeCommentDrawer() {

    const drawer =
        document.getElementById("commentDrawer");

    if (!drawer) return;

    drawer.classList.remove("active");

    drawer.setAttribute("aria-hidden", "true");

    activeCommentPost = null;

}


// =====================================
// COMMENT DRAWER EVENTS
// =====================================

const closeDrawerButton =
    document.getElementById("closeCommentDrawer");


if (closeDrawerButton) {

    closeDrawerButton.addEventListener(
        "click",
        closeCommentDrawer
    );

}


const commentDrawer =
    document.getElementById("commentDrawer");


if (commentDrawer) {

    commentDrawer.addEventListener("click", function(event) {

        if (event.target === commentDrawer) {

            closeCommentDrawer();

        }

    });

}


// =====================================
// DISPLAY DRAWER COMMENTS
// =====================================

function displayDrawerComments(post) {

    const commentsBox =
        document.getElementById("drawerComments");

    if (!commentsBox) return;

    commentsBox.innerHTML = "";


    if (post.comments.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent =
            "No comments yet. Be the first to comment!";

        commentsBox.appendChild(emptyMessage);

        return;

    }


    post.comments.forEach(function(comment) {

        const commentCard = document.createElement("div");

        commentCard.className = "drawer-comment";


        const commentText = document.createElement("p");

        commentText.textContent = comment.content;

        commentCard.appendChild(commentText);


        if (comment.created_at) {

            const date = document.createElement("small");

            date.textContent =
                new Date(comment.created_at).toLocaleString();

            commentCard.appendChild(date);

        }


        commentsBox.appendChild(commentCard);

    });

}


// =====================================
// SUBMIT COMMENT
// =====================================

const drawerCommentSubmit =
    document.getElementById("drawerCommentSubmit");


if (drawerCommentSubmit) {

    drawerCommentSubmit.addEventListener("click", async function() {

        if (!activeCommentPost) return;


        const currentUser = await getCurrentUser();

        if (!currentUser) {

            alert("Please login with GitHub to comment.");

            return;

        }


        const commentInput =
            document.getElementById("drawerCommentInput");

        const content = commentInput.value.trim();


        if (!content) {

            alert("Please write a comment.");

            return;

        }


        if (content.length > 1000) {

            alert("Comment must be under 1000 characters.");

            return;

        }


        drawerCommentSubmit.disabled = true;

        drawerCommentSubmit.textContent = "Posting...";


        const { data, error } = await supabaseClient

            .from("comments")

            .insert({

                post_id: activeCommentPost.databasePost.id,

                user_id: currentUser.id,

                content: content

            })

            .select("id, post_id, user_id, content, created_at")

            .single();


        if (error) {

            alert(error.message);

            drawerCommentSubmit.disabled = false;

            drawerCommentSubmit.textContent = "Post Comment";

            return;

        }


        activeCommentPost.comments.push(data);

        activeCommentPost.commentCount =
            activeCommentPost.comments.length;


        commentInput.value = "";

        displayDrawerComments(activeCommentPost);

        displayCommunityFeed();


        drawerCommentSubmit.disabled = false;

        drawerCommentSubmit.textContent = "Post Comment";

    });

}


















// =====================================
// FEED TABS
// =====================================

function setupFeedTabs() {

    const tabs =
        document.querySelectorAll(".feed-tabs button");


    tabs.forEach(function(button) {

        button.addEventListener("click", function() {

            tabs.forEach(tab =>

                tab.classList.remove("active")

            );

            button.classList.add("active");


            currentSort =
                button.dataset.sort || "trending";


            currentPostIndex = 0;

            displayCommunityFeed();

        });

    });

}


// =====================================
// AUTH STATE CHANGES
// =====================================

supabaseClient.auth.onAuthStateChange(

    async function(event, session) {

        currentSession = session;

        setTimeout(async function() {

            await loadGitHubProfile();

            await updateLoginButton();

            displayCommunityFeed();

        }, 0);

    }

);


// =====================================
// INITIALIZE WEBSITE
// =====================================

document.addEventListener("DOMContentLoaded", async function() {

    const { data } =
        await supabaseClient.auth.getSession();

    currentSession = data.session;


    await updateLoginButton();

    await loadGitHubProfile();


    setupFeedTabs();


    await loadCommunityRoasts();

});


console.log("🔥 RoastWithCode initialized!");