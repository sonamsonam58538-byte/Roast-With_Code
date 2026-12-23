
// =====================================
// ROASTWITHCODE - HOME PAGE
// =====================================


// =====================================
// SUPABASE CONNECTION
// =====================================

const SUPABASE_URL =
    "https://qknosuevuygjsdnnvotx.supabase.co";

const SUPABASE_KEY =
    "sb_publishable_NqC3HR7yHrjf5C2kF5a47w_g9ogqhqS";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const REPO = "sonamsonam58538-byte/Roast-With_Code";


// =====================================
// GLOBAL VARIABLES
// =====================================

let communityPosts = [];

let currentSort = "latest";

let currentSession = null;

let activeCommentPost = null;

let isLoading = false;

let refreshTimer = null;


// =====================================
// HTML ELEMENTS
// =====================================

const githubLoginBtn =
    document.getElementById("githubLoginBtn");

const githubUserProfile =
    document.getElementById("githubUserProfile");

const gallery =
    document.getElementById("githubRoasts");

const commentDrawer =
    document.getElementById("commentDrawer");


// =====================================
// LANGUAGE DETECTION
// =====================================

const languages = {

    js: "JavaScript",
    py: "Python",
    cpp: "C++",
    java: "Java",
    c: "C",
    html: "HTML",
    css: "CSS"

};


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
// GITHUB LOGIN
// =====================================

async function loginWithGitHub() {

    const { error } =
        await supabaseClient.auth.signInWithOAuth({

            provider: "github",

            options: {

                redirectTo:
                    window.location.href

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
// UPDATE LOGIN BUTTON
// =====================================

function updateLoginButton() {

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
// LOAD GITHUB PROFILE
// =====================================

function loadGitHubProfile() {

    if (!githubUserProfile) return;

    githubUserProfile.innerHTML = "";

    if (!currentSession) return;

    const user = currentSession.user;

    const username =
        user.user_metadata.user_name ||
        user.user_metadata.preferred_username ||
        "GitHub User";

    const avatar =
        user.user_metadata.avatar_url || "";

    if (avatar) {

        const image = document.createElement("img");

        image.src = avatar;

        image.alt = username;

        githubUserProfile.appendChild(image);

    }

    const link = document.createElement("a");

    link.href = "https://github.com/" + username;

    link.target = "_blank";

    link.rel = "noopener noreferrer";

    link.textContent = "@" + username;

    githubUserProfile.appendChild(link);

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
// LOAD PROFILES
// =====================================

async function loadProfiles(userIds) {

    const profiles = {};

    const uniqueIds = [...new Set(userIds.filter(Boolean))];

    if (uniqueIds.length === 0) {
        return profiles;
    }

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("id, github_username, avatar_url")
        .in("id", uniqueIds);

    if (error) {

        console.error("Profile loading error:", error);

        return profiles;

    }

    (data || []).forEach(profile => {

        profiles[profile.id] = profile;

    });

    return profiles;

}


// =====================================
// LOAD ALL COMMUNITY POSTS
// =====================================

async function loadCommunityRoasts() {

    if (!gallery || isLoading) return;

    isLoading = true;

    gallery.innerHTML = `
        <div class="feed-loading">
            <div class="loading-spinner"></div>
            <p>Loading latest codes...</p>
        </div>
    `;

    try {

        // =====================================
        // DATABASE POSTS
        // =====================================

        const { data: databasePosts, error } =
            await supabaseClient
                .from("posts")
                .select("*");

        if (error) throw error;


        // =====================================
        // ALL LIKES
        // =====================================

        const { data: allLikes, error: likesError } =
            await supabaseClient
                .from("likes")
                .select("id, post_id, user_id");

        if (likesError) throw likesError;


        // =====================================
        // ALL COMMENTS
        // =====================================

        const { data: allComments, error: commentsError } =
            await supabaseClient
                .from("comments")
                .select("id, post_id, user_id, content, created_at");

        if (commentsError) throw commentsError;


        // =====================================
        // GITHUB REPOSITORY FILES
        // =====================================

        const apiURL =
            `https://api.github.com/repos/${REPO}/contents/roasts`;

        const response = await fetch(apiURL);

        if (!response.ok) {

            throw new Error("GitHub API request failed");

        }

        const files = await response.json();

        const codeFiles = files.filter(file =>

            file.type === "file" &&

            /\.(js|py|cpp|java|c|html|css)$/i.test(file.name)

        );


        communityPosts = [];


        // =====================================
        // GITHUB POSTS
        // =====================================

        for (const file of codeFiles) {

            const codeResponse =
                await fetch(file.download_url);

            if (!codeResponse.ok) continue;

            const code = await codeResponse.text();


            // GET LATEST COMMIT

            const commitURL =
                `https://api.github.com/repos/${REPO}/commits?path=${encodeURIComponent(file.path)}&per_page=1`;

            const commitsResponse =
                await fetch(commitURL);

            let contributor = null;

            let commitDate = null;

            if (commitsResponse.ok) {

                const commits =
                    await commitsResponse.json();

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


            const likes = databasePost
                ? allLikes.filter(like =>
                    like.post_id === databasePost.id
                )
                : [];


            const comments = databasePost
                ? allComments.filter(comment =>
                    comment.post_id === databasePost.id
                )
                : [];


            communityPosts.push({

                id: databasePost?.id || file.path,

                file,

                code,

                title: databasePost?.title || file.name,

                contributor,

                language:
                    databasePost?.language ||
                    languages[extension] ||
                    extension,

                databasePost,

                likes,

                comments,

                likesCount: likes.length,

                commentCount: comments.length,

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

                id: post.id,

                file: {
                    name: post.title,
                    path: post.github_path
                },

                code: post.code,

                title: post.title,

                contributor: null,

                submittedBy: post.submitted_by,

                language: post.language,

                databasePost: post,

                likes,

                comments,

                likesCount: likes.length,

                commentCount: comments.length,

                commitDate: post.created_at

            });

        }


        // =====================================
        // LOAD USER PROFILES
        // =====================================

        const userIds = [

            ...communityPosts.map(post =>
                post.submittedBy
            ),

            ...allComments.map(comment =>
                comment.user_id
            )

        ];

        const profiles = await loadProfiles(userIds);


        communityPosts.forEach(post => {

            if (post.submittedBy) {

                post.profile =
                    profiles[post.submittedBy] || null;

            }

            post.comments.forEach(comment => {

                comment.profile =
                    profiles[comment.user_id] || null;

            });

        });


        displayCommunityFeed();

    }

    catch (error) {

        console.error("Feed error:", error);

        gallery.innerHTML = `
            <div class="feed-loading">
                <p>Unable to load community codes.</p>
                <p>Please refresh the page.</p>
            </div>
        `;

    }

    finally {

        isLoading = false;

    }

}


// =====================================
// SORT POSTS
// =====================================

function getSortedPosts() {

    const posts = [...communityPosts];

    if (currentSort === "latest") {

        posts.sort((a, b) =>

            new Date(b.commitDate || 0) -
            new Date(a.commitDate || 0)

        );

    }

    else if (currentSort === "liked") {

        posts.sort((a, b) =>

            b.likesCount - a.likesCount

        );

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
// CREATE POST ELEMENT
// =====================================

function createPostElement(post) {

    const card = document.createElement("article");

    card.className = "community-code-card";


    // =====================================
    // HEADER
    // =====================================

    const header = document.createElement("div");

    header.className = "post-header";


    const title = document.createElement("h3");

    title.textContent = post.title;

    header.appendChild(title);


    card.appendChild(header);


    // =====================================
    // PROFILE
    // =====================================

    const author = document.createElement("div");

    author.className = "contributor-info";


    const avatar = document.createElement("img");

    const profileLink = document.createElement("a");


    if (post.contributor?.login) {

        avatar.src = post.contributor.avatar_url;

        avatar.alt = post.contributor.login;

        profileLink.href = post.contributor.html_url;

        profileLink.textContent =
            "@" + post.contributor.login;

    }

    else if (post.profile) {

        avatar.src =
            post.profile.avatar_url || "";

        avatar.alt =
            post.profile.github_username || "User";

        profileLink.href =
            "https://github.com/" +
            (post.profile.github_username || "");

        profileLink.textContent =
            "@" + (post.profile.github_username || "User");

    }

    else {

        avatar.src =
            "https://github.com/identicons/app.png";

        avatar.alt = "Community User";

        profileLink.href = "#";

        profileLink.textContent = "Community Contributor";

    }


    profileLink.target = "_blank";

    profileLink.rel = "noopener noreferrer";

    author.appendChild(avatar);

    author.appendChild(profileLink);

    card.appendChild(author);


    // =====================================
    // LANGUAGE
    // =====================================

    const language = document.createElement("p");

    language.className = "post-language";

    language.textContent = post.language;

    card.appendChild(language);


    // =====================================
    // CODE
    // =====================================

    const codeWrapper = document.createElement("div");

    codeWrapper.className = "post-code-wrapper";


    const pre = document.createElement("pre");

    const code = document.createElement("code");

    code.textContent = post.code;

    pre.appendChild(code);

    codeWrapper.appendChild(pre);

    card.appendChild(codeWrapper);


    // =====================================
    // ACTION BAR
    // =====================================

    const actionBar = document.createElement("div");

    actionBar.className = "post-action-bar";


    // =====================================
    // COPY BUTTON
    // =====================================

    const copyButton = document.createElement("button");

    copyButton.className = "post-action-btn";

    copyButton.innerHTML =
        "📋 <span>Copy Code</span>";

    copyButton.addEventListener("click", async function() {

        try {

            await navigator.clipboard.writeText(post.code);

            copyButton.innerHTML =
                "✅ <span>Copied!</span>";

            setTimeout(() => {

                copyButton.innerHTML =
                    "📋 <span>Copy Code</span>";

            }, 2000);

        }

        catch (error) {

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


    return card;

}


// =====================================
// DISPLAY ALL POSTS
// =====================================

function displayCommunityFeed() {

    if (!gallery) return;

    gallery.innerHTML = "";

    const posts = getSortedPosts();


    if (posts.length === 0) {

        gallery.innerHTML = `
            <div class="feed-loading">
                <p>No community codes available yet.</p>
            </div>
        `;

        return;

    }


    posts.forEach(post => {

        const card = createPostElement(post);

        gallery.appendChild(card);

    });

}


// =====================================
// UPDATE LIKE BUTTON
// =====================================

function updateLikeButton(button, post) {

    const user = currentSession?.user;

    const liked = user && post.likes.some(like =>

        like.user_id === user.id

    );

    button.classList.toggle("liked", !!liked);

    button.innerHTML =
        `${liked ? "❤️" : "🤍"} <span>${post.likesCount} Likes</span>`;

}


// =====================================
// LIKE / UNLIKE
// =====================================

async function toggleLike(button, post) {

    const user = await getCurrentUser();

    if (!user) {

        alert("Please login with GitHub to like posts.");

        return;

    }


    button.disabled = true;

    const existingLike = post.likes.find(like =>

        like.user_id === user.id

    );


    if (existingLike) {

        const { error } = await supabaseClient

            .from("likes")

            .delete()

            .eq("post_id", post.databasePost.id)

            .eq("user_id", user.id);


        if (error) {

            alert(error.message);

            button.disabled = false;

            return;

        }


        post.likes = post.likes.filter(like =>

            like.user_id !== user.id

        );

    }

    else {

        const { data, error } = await supabaseClient

            .from("likes")

            .insert({

                post_id: post.databasePost.id,

                user_id: user.id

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

    displayCommunityFeed();

}


// =====================================
// OPEN COMMENT DRAWER
// =====================================

function openCommentDrawer(post) {

    if (!commentDrawer) return;

    activeCommentPost = post;

    commentDrawer.classList.add("active");

    commentDrawer.setAttribute("aria-hidden", "false");

    displayDrawerComments(post);

}


// =====================================
// CLOSE COMMENT DRAWER
// =====================================

function closeCommentDrawer() {

    if (!commentDrawer) return;

    commentDrawer.classList.remove("active");

    commentDrawer.setAttribute("aria-hidden", "true");

    activeCommentPost = null;

}


const closeDrawerButton =
    document.getElementById("closeCommentDrawer");

if (closeDrawerButton) {

    closeDrawerButton.addEventListener(
        "click",
        closeCommentDrawer
    );

}


// =====================================
// DISPLAY COMMENTS
// =====================================

function displayDrawerComments(post) {

    const commentsBox =
        document.getElementById("drawerComments");

    if (!commentsBox) return;

    commentsBox.innerHTML = "";


    if (post.comments.length === 0) {

        const empty = document.createElement("p");

        empty.textContent =
            "No comments yet. Be the first to comment!";

        commentsBox.appendChild(empty);

        return;

    }


    post.comments.forEach(comment => {

        const item = document.createElement("div");

        item.className = "drawer-comment";


        const author = document.createElement("strong");

        author.textContent =
            comment.profile?.github_username || "GitHub User";


        const text = document.createElement("p");

        text.textContent = comment.content;


        const date = document.createElement("small");

        date.textContent = comment.created_at
            ? new Date(comment.created_at).toLocaleString()
            : "";


        item.appendChild(author);

        item.appendChild(text);

        item.appendChild(date);

        commentsBox.appendChild(item);

    });

}


// =====================================
// SUBMIT COMMENT
// =====================================

const commentInput =
    document.getElementById("drawerCommentInput");

const commentSubmit =
    document.getElementById("drawerCommentSubmit");


if (commentSubmit) {

    commentSubmit.addEventListener("click", async function() {

        if (!activeCommentPost) return;

        const user = await getCurrentUser();

        if (!user) {

            alert("Please login with GitHub to comment.");

            return;

        }


        const content = commentInput.value.trim();

        if (!content) return;


        commentSubmit.disabled = true;

        commentSubmit.textContent = "Posting...";


        const { data, error } = await supabaseClient

            .from("comments")

            .insert({

                post_id: activeCommentPost.databasePost.id,

                user_id: user.id,

                content: content

            })

            .select("id, post_id, user_id, content, created_at")

            .single();


        if (error) {

            console.error(error);

            alert(error.message);

        }

        else {

            const { data: profileData } =
                await supabaseClient
                    .from("profiles")
                    .select("id, github_username, avatar_url")
                    .eq("id", user.id)
                    .maybeSingle();

            data.profile = profileData || null;

            activeCommentPost.comments.push(data);

            activeCommentPost.commentCount =
                activeCommentPost.comments.length;

            commentInput.value = "";

            displayDrawerComments(activeCommentPost);

            displayCommunityFeed();

        }


        commentSubmit.disabled = false;

        commentSubmit.textContent = "Post";

    });

}


// =====================================
// ENTER TO SUBMIT COMMENT
// =====================================

if (commentInput) {

    commentInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            event.preventDefault();

            commentSubmit?.click();

        }

    });

}


// =====================================
// FEED SORTING
// =====================================

function setupFeedTabs() {

    const tabs =
        document.querySelectorAll(".feed-tabs button");


    tabs.forEach(button => {

        button.addEventListener("click", function() {

            tabs.forEach(tab => {

                tab.classList.remove("active");

            });

            button.classList.add("active");

            currentSort =
                button.dataset.sort || "latest";

            displayCommunityFeed();

        });

    });

}


// =====================================
// AUTH STATE CHANGES
// =====================================

supabaseClient.auth.onAuthStateChange(

    function(event, session) {

        currentSession = session;

        setTimeout(function() {

            updateLoginButton();

            loadGitHubProfile();

            displayCommunityFeed();

        }, 0);

    }

);


// =====================================
// AUTO REFRESH
// =====================================

function startFeedRefresh() {

    if (refreshTimer) {

        clearInterval(refreshTimer);

    }

    refreshTimer = setInterval(function() {

        if (!document.hidden) {

            loadCommunityRoasts();

        }

    }, 60000);

}


// =====================================
// INITIALIZE HOME PAGE
// =====================================

document.addEventListener("DOMContentLoaded", async function() {

    const { data, error } =
        await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
    }

    currentSession = data.session;

    updateLoginButton();

    loadGitHubProfile();

    setupFeedTabs();

    await loadCommunityRoasts();

    startFeedRefresh();

});


console.log("🔥 RoastWithCode Home Feed Loaded!");
