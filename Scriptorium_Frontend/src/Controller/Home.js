// Gestion du thème
const theme = document.getElementById("theme-toggle");

if (theme) {
    theme.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        theme.textContent = isDark ? "☀️" : "🌙";
    });
}

const currentUserData = sessionStorage.getItem('user');
const currentUser = currentUserData ? JSON.parse(currentUserData) : null;

if(!currentUser)
{
    window.location.href="./login.html";
}
function redirectHome() {
    window.location.href = "Home.html";
}

// ========== SUGGESTIONS ==========
async function loadSuggestions() {
    try {
        if (!currentUser) return;
        const response = await fetch(`http://localhost:3000/users/suggestions/${currentUser.id}`);
        if (!response.ok) return;

        const users = await response.json();
        const suggestionsList = document.getElementById('suggestions-list');
        suggestionsList.innerHTML = '';

        users.forEach(user => {
            const div = document.createElement('div');
            div.className = 'suggestion-item';

            div.innerHTML = `
                <div class="suggestion-info" onclick="goToProfile(${user.id})" style="cursor: pointer; flex: 1;">
                    <h4>${user.displayName}</h4>
                    <p>@${user.username.toLowerCase()}</p>
                </div>
                <button 
                    class="follow-btn ${user.isFollowing ? 'followed' : ''}"
                    onclick="event.stopPropagation(); handleFollowToggleFromPost(${user.id}, this)"
                >
                    ${user.isFollowing ? 'Suivi' : 'Suivre'}
                </button>
            `;
            suggestionsList.appendChild(div);
        });
    } catch (error) {
        console.error('Erreur suggestions:', error);
    }
}

// ========== CHARGEMENT DES POSTS ==========
async function loadPosts() {
    try {
        const url =`http://localhost:3000/post/all?currentUserId=${currentUser.id}`;

        const response = await fetch(url);
        if (response.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const posts = await response.json();
        const createPostBox = document.querySelector('.create-post-box');

      
        const oldPosts = document.querySelectorAll('.card[data-post-id]');
        oldPosts.forEach(p => p.remove());

       
        posts.reverse().forEach(post => {
            const postElement = createPostElement(post);
            createPostBox.insertAdjacentElement('afterend', postElement);
        });
    } catch (error) {
        console.error('Erreur chargement posts:', error);
    }
}

// ========== POST ==========
function createPostElement(post) {
    
    const postDate = post.createdAt ? new Date(post.createdAt) : new Date();
    const displayTime = postDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    const postDiv = document.createElement('div');
    postDiv.className = 'card';
    postDiv.setAttribute('data-post-id', post.id);

    
    let displayAuthor = post.authorName;
    let displayContent = post.content;
    let authorId = post.userId;
    let displayName = post.user?.displayName || post.authorName;
    let avatarUrl = post.user?.profilePhotoUrl
        ? `http://localhost:3000${post.user.profilePhotoUrl}`
        : `https://ui-avatars.com/api/?name=${post.authorName}`;

    
    let originalPostId = post.id;

    
    let repostHeader = "";
    let isOriginalPostOwner = false;

    if (post.isRepost && post.parentPost) {
        repostHeader = `
            <div class="repost-header" style="color: #657786; font-size: 0.85rem; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
                <span>🔄</span>
                <span onclick="goToProfile(${post.userId})" style="cursor:pointer; font-weight: 600; color: #1da1f2;">${post.user?.displayName || post.authorName}</span>
                <span>a republié</span>
            </div>`;

        
        let currentPost = post.parentPost;
        while (currentPost.isRepost && currentPost.parentPost) {
            currentPost = currentPost.parentPost;
        }

        displayAuthor = currentPost.authorName;
        displayContent = currentPost.content;
        authorId = currentPost.userId;
        displayName = currentPost.user?.displayName || currentPost.authorName;
        avatarUrl = currentPost.user?.profilePhotoUrl
            ? `http://localhost:3000${currentPost.user.profilePhotoUrl}`
            : `https://ui-avatars.com/api/?name=${currentPost.authorName}`;

        
        originalPostId = currentPost.id;

        
        if (currentUser && currentPost.userId === currentUser.id) {
            isOriginalPostOwner = true;
        }
    } else {
        
        if (currentUser && post.userId === currentUser.id) {
            isOriginalPostOwner = true;
        }
    }

    
    let followBtnHTML = "";
   
    if (currentUser && !isOriginalPostOwner) {
        const isFollowing = post.isFollowingAuthor;
        followBtnHTML = `
            <button class="follow-inline-btn ${isFollowing ? 'followed' : ''}" 
                    onclick="handleFollowToggleFromPost(${authorId}, this)">
                ${isFollowing ? 'Suivi' : 'Suivre'}
            </button>
        `;
    }

    const tagsHTML = (post.tags || []).map((tag, index) => {
        const colors = ['', 'green', 'purple'];
        const colorClass = colors[index % colors.length];
        return `<span class="tag ${colorClass}">${tag}</span>`;
    }).join('');

    postDiv.innerHTML = `
        ${repostHeader}
        <div class="post-header" style="display: flex; gap: 12px; align-items: flex-start;">
            <img src="${avatarUrl}" onclick="goToProfile(${authorId})" class="avatar-clickable" 
                 style="width: 45px; height: 45px; border-radius: 50%; object-fit: cover; cursor: pointer;">
                 
            <div class="post-info" style="flex: 1;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 onclick="goToProfile(${authorId})" style="margin:0; font-size: 1.1rem; cursor: pointer;">
                        ${displayName} 
                        <span style="font-weight:normal; color:gray; font-size: 0.9rem;">@${displayAuthor.toLowerCase()}</span>
                    </h3>
                    ${followBtnHTML}
                </div>
                <p style="color: gray; font-size: 0.8rem; margin: 0;">${displayTime}</p>
                <p style="margin: 8px 0; line-height: 1.5;">${displayContent}</p>
                ${post.tags && post.tags.length > 0 ? `<div class="post-tags">${tagsHTML}</div>` : ''}
            </div>
        </div>
        <div class="post-actions">
            <div class="action-btn" onclick="handleLike(${post.id}, this)">
                <span class="heart-icon">${post.isLikedByUser ? '❤️' : '🤍'}</span> 
                <span class="like-count">${post.likesCount || 0}</span>
            </div>
            <div class="action-btn" onclick="ouvrirModalCommentaire(${post.id}, this)">
                <span>💬</span> <span class="comment-count">${post.commentsCount || 0}</span>
            </div>
            <div class="action-btn" onclick="handleRepost(${originalPostId}, this)">
                <span style="color: ${post.isRepostedByUser ? '#17bf63' : 'inherit'}">🔄</span> 
                <span class="repost-count">${post.repostsCount || 0}</span>
            </div>
            <div class="action-btn" onclick="ajouterAuxSignets(${originalPostId})">
                <span>🔖</span>
            </div>
            <div class="action-btn">
                ${post.isOwnPost ? `<button onclick="deletePost(${post.id})" style="background:none; border:none; cursor:pointer;">🗑️</button>` : ''}
            </div>
        </div>
    `;
    return postDiv;
}

// ==========  FOLLOW ==========
async function handleFollowToggleFromPost(targetUserId, button) {
    if (!currentUser) return;
    
    const isCurrentlyFollowing = button.classList.contains("followed");
    const url = isCurrentlyFollowing ? "http://localhost:3000/users/unfollow" : "http://localhost:3000/users/follow";

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: currentUser.id, targetUserId: targetUserId })
        });
        const result = await response.json();

        if (result.success) {
            
            const allFollowButtons = document.querySelectorAll(`
                button[onclick*="handleFollowToggleFromPost(${targetUserId}"],
                button[onclick*="handleFollowToggleFromPost(${targetUserId},"]
            `);

            console.log(`🔄 Updating ${allFollowButtons.length} follow buttons for user ${targetUserId}`);

            allFollowButtons.forEach(btn => {
                if (isCurrentlyFollowing) {
                    // Unfollow
                    btn.classList.remove("followed");
                    btn.textContent = "Suivre";
                } else {
                    // Follow
                    btn.classList.add("followed");
                    btn.textContent = "Suivi";
                }
            });

            
            loadSuggestions();
        }
    } catch (error) {
        console.error("Erreur toggle follow:", error);
    }
}

// ========== SIGNETS ==========
async function ajouterAuxSignets(postId) {
    if (!currentUser || !currentUser.id) {
        alert("Veuillez vous connecter pour enregistrer ce post.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/bookmarks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: currentUser.id,
                postId: postId
            }),
        });

        if (response.ok) {
            const result = await response.json();
            alert("🔖 Post enregistré dans vos signets !");
        } else {
            const error = await response.json();
            // Check if it's a duplicate bookmark error
            if (response.status === 409 || error.message?.includes('déjà')) {
                alert("ℹ️ Ce post est déjà dans vos signets !");
            } else {
                alert(error.message || "Erreur lors de l'enregistrement.");
            }
        }
    } catch (error) {
        console.error("Erreur technique :", error);
        alert("Impossible de joindre le serveur.");
    }
}

// ========== ACTIONS (LIKE, REPOST, DELETE) ==========
async function handleLike(postId, element) {
    if (!currentUser) return;

    try {
        const response = await fetch('http://localhost:3000/likes/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUser.id,
                postId: postId
            })
        });

        const result = await response.json();
        if (result.success) {
            element.querySelector('.heart-icon').textContent = result.isLiked ? '❤️' : '🤍';
            const countSpan = element.querySelector('.like-count');
            let currentCount = parseInt(countSpan.textContent) || 0;
            countSpan.textContent = result.isLiked ? currentCount + 1 : Math.max(0, currentCount - 1);
        }
    } catch (e) { console.error('Erreur Like:', e); }
}


async function handleRepost(originalPostId, element) {
    if (!currentUser) {
        alert("Vous devez être connecté pour republier");
        return;
    }

    console.log('🔄 Tentative de repost:', { originalPostId });

    if (!confirm("Republier ce post ?")) return;

    try {
        const response = await fetch(`http://localhost:3000/post/${originalPostId}/repost`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id })
        });

        if (response.status === 409) {
            alert("✋ Vous avez déjà republié ce post !");
            return;
        }

        if (!response.ok) {
            const error = await response.json();
            alert(error.message || "Erreur lors de la republication");
            return;
        }

        const result = await response.json();
        console.log('✅ Repost créé:', result);

       
        const repostIcon = element.querySelector('span:first-child');
        const repostCount = element.querySelector('.repost-count');

        if (repostIcon) {
            repostIcon.style.color = '#17bf63';
        }

        if (repostCount) {
            const currentCount = parseInt(repostCount.textContent) || 0;
            repostCount.textContent = currentCount + 1;
        }

      
        setTimeout(() => {
            location.reload();
        }, 500);

    } catch (e) {
        console.error('❌ Erreur Repost:', e);
        alert("Erreur lors de la republication");
    }
}

async function deletePost(id) {
    if (!confirm("Supprimer ce post ? (Tous les reposts seront également supprimés)")) return;

    try {
        const res = await fetch(`http://localhost:3000/post/${id}`, { method: "DELETE" });

        if (res.ok) {
            const result = await res.json();

            if (result.repostsAffected > 0) {
                alert(`✅ Post supprimé avec succès\n${result.repostsAffected} repost(s) ont également été supprimés`);
            } else {
                alert('✅ Post supprimé avec succès');
            }

           
            location.reload();
        }
    } catch (e) {
        console.error('❌ Delete error:', e);
        alert('❌ Erreur lors de la suppression');
    }
}

// ========== COMMENTAIRES ==========
let currentPostId = null;
let currentCommentBtn = null;

async function ouvrirModalCommentaire(postId, element) {
    if (!currentUser) {
        alert("Vous devez être connecté pour commenter");
        return;
    }

    currentPostId = postId;
    currentCommentBtn = element;

    const modal = document.getElementById("commentModal");
    if (modal) {
        modal.style.display = "block";
        document.body.style.overflow = "hidden";
        chargerCommentaires(postId);
    }
}

async function chargerCommentaires(postId) {
    const list = document.getElementById("commentsList");
    if (!list) return;

    list.innerHTML = "Chargement...";
    try {
        const res = await fetch(`http://localhost:3000/comments/post/${postId}`);
        const comments = await res.json();
        list.innerHTML = comments.map(c => `
            <div class="comment-item" style="padding:10px; border-bottom:1px solid #eee;">
                <strong>@${c.user?.username || 'Anonyme'}</strong>: ${c.content}
            </div>
        `).join('') || "Aucun commentaire.";
    } catch (e) {
        list.innerHTML = "Erreur.";
    }
}

// ========== SEARCH FUNCTIONALITY ==========
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchContainer = document.querySelector('.search-container');

    if (!searchInput || !searchContainer) {
        console.error('Éléments de recherche introuvables');
        return;
    }

    let searchResults = document.getElementById('search-results');

    if (!searchResults) {
        searchResults = document.createElement('div');
        searchResults.id = 'search-results';
        searchResults.style.cssText = `
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #e1e8ed;
            border-radius: 12px;
            margin-top: 8px;
            max-height: 500px;
            overflow-y: auto;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            z-index: 1000;
        `;
        searchContainer.style.position = 'relative';
        searchContainer.appendChild(searchResults);
    }

    let searchTimeout;

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        clearTimeout(searchTimeout);

        if (query.length < 2) {
            searchResults.style.display = 'none';
            return;
        }

        searchTimeout = setTimeout(() => performSearch(query), 300);
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value.trim();
            if (query.length >= 2) {
                clearTimeout(searchTimeout);
                performSearch(query);
                
                searchInput.value = '';
            }
        }
    });

    document.addEventListener('click', (e) => {
        if (!searchContainer.contains(e.target)) {
            searchResults.style.display = 'none';
        }
    });

    searchInput.addEventListener('focus', () => {
        const query = searchInput.value.trim();
        if (query.length >= 2 && searchResults.innerHTML) {
            searchResults.style.display = 'block';
        }
    });

    console.log('✅ Recherche initialisée');
}

async function performSearch(query) {
    const searchResults = document.getElementById('search-results');

    if (!searchResults) {
        console.error('search-results element not found');
        return;
    }

    searchResults.innerHTML = '<p style="padding: 16px; text-align: center; color: #666;">🔍 Recherche...</p>';
    searchResults.style.display = 'block';

    try {
        const usersUrl = `http://localhost:3000/users/search?q=${encodeURIComponent(query)}`;
        const postsUrl = `http://localhost:3000/post/search?q=${encodeURIComponent(query)}${currentUser ? `&currentUserId=${currentUser.id}` : ''}`;

        const [usersResponse, postsResponse] = await Promise.all([
            fetch(usersUrl),
            fetch(postsUrl)
        ]);

        const users = await usersResponse.json();
        const posts = await postsResponse.json();

        displaySearchResults(users, posts, query);
    } catch (error) {
        console.error('❌ Erreur de recherche:', error);
        searchResults.innerHTML = '<p style="padding: 16px; text-align: center; color: red;">❌ Erreur de recherche</p>';
    }
}

function displaySearchResults(users, posts, query) {
    const searchResults = document.getElementById('search-results');

    const usersList = Array.isArray(users) ? users : [];
    const postsList = Array.isArray(posts) ? posts : (posts?.posts || posts?.data || []);

    if (usersList.length === 0 && postsList.length === 0) {
        searchResults.innerHTML = `
            <p style="padding: 20px; text-align: center; color: #666;">
                Aucun résultat pour "<strong>${query}</strong>"
            </p>
        `;
        return;
    }

    let html = '';

    if (usersList.length > 0) {
        html += `
            <div style="padding: 12px 16px; background: #f7f9fa; font-weight: 600; font-size: 14px; color: #657786; border-bottom: 1px solid #e1e8ed;">
                👤 Utilisateurs (${usersList.length})
            </div>
        `;

        usersList.forEach(user => {
            const avatarUrl = user.profilePhotoUrl
                ? `http://localhost:3000${user.profilePhotoUrl}`
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.username)}`;

            html += `
                <div class="search-user-item" onclick="goToProfile(${user.id})" style="
                    padding: 12px 16px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                    border-bottom: 1px solid #f0f0f0;
                    transition: background 0.2s;
                " onmouseover="this.style.background='#f7f9fa'" onmouseout="this.style.background='white'">
                    <img src="${avatarUrl}" 
                         onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.username)}'"
                         style="width: 45px; height: 45px; border-radius: 50%; object-fit: cover;">
                    <div style="flex: 1;">
                        <div style="font-weight: 600; font-size: 15px; color: #14171a;">
                            ${user.displayName || user.username}
                        </div>
                        <div style="color: #657786; font-size: 14px;">
                            @${user.username.toLowerCase()}
                        </div>
                        ${user.bio ? `<div style="color: #657786; font-size: 13px; margin-top: 4px;">${user.bio.substring(0, 60)}${user.bio.length > 60 ? '...' : ''}</div>` : ''}
                    </div>
                </div>
            `;
        });
    }

    if (postsList.length > 0) {
        html += `
            <div style="padding: 12px 16px; background: #f7f9fa; font-weight: 600; font-size: 14px; color: #657786; border-bottom: 1px solid #e1e8ed;">
                📝 Posts (${postsList.length})
            </div>
        `;

        postsList.forEach(post => {
            const avatarUrl = post.user?.profilePhotoUrl
                ? `http://localhost:3000${post.user.profilePhotoUrl}`
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(post.authorName || 'User')}`;

            const displayTime = post.createdAt ? new Date(post.createdAt).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'short'
            }) : 'Récent';

            const authorName = post.user?.displayName || post.authorName || 'Anonyme';
            const username = (post.authorName || 'user').toLowerCase();

            html += `
                <div class="search-post-item" onclick="scrollToPost(${post.id})" style="
                    padding: 12px 16px;
                    cursor: pointer;
                    border-bottom: 1px solid #f0f0f0;
                    transition: background 0.2s;
                " onmouseover="this.style.background='#f7f9fa'" onmouseout="this.style.background='white'">
                    <div style="display: flex; gap: 10px;">
                        <img src="${avatarUrl}" 
                             onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}'"
                             onclick="event.stopPropagation(); goToProfile(${post.userId})"
                             style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">
                        <div style="flex: 1;">
                            <div style="display: flex; gap: 6px; align-items: center; margin-bottom: 4px;">
                                <span style="font-weight: 600; font-size: 14px;">${authorName}</span>
                                <span style="color: #657786; font-size: 14px;">@${username}</span>
                                <span style="color: #657786; font-size: 14px;">• ${displayTime}</span>
                            </div>
                            <div style="color: #14171a; font-size: 14px; line-height: 1.4;">
                                ${(post.content || '').substring(0, 120)}${(post.content || '').length > 120 ? '...' : ''}
                            </div>
                            <div style="display: flex; gap: 16px; margin-top: 8px; color: #657786; font-size: 13px;">
                                <span>❤️ ${post.likesCount || 0}</span>
                                <span>💬 ${post.commentsCount || 0}</span>
                                <span>🔄 ${post.repostsCount || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
    }

    searchResults.innerHTML = html;
}

function scrollToPost(postId) {
    const searchResults = document.getElementById('search-results');
    searchResults.style.display = 'none';

    const postElement = document.querySelector(`[data-post-id="${postId}"]`);
    if (postElement) {
        postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        postElement.style.transition = 'background 0.3s';
        postElement.style.background = '#e8f5fe';
        setTimeout(() => {
            postElement.style.background = '';
        }, 2000);
    } else {
        window.location.reload();
    }
}

function extractHashtags(text) {
    const hashtagRegex = /#(\w+)/g;
    const hashtags = [];
    let match;
    while ((match = hashtagRegex.exec(text)) !== null) {
        hashtags.push(match[0]);
    }
    return hashtags;
}

function removeHashtags(text) {
    return text.replace(/#\w+/g, '').trim();
}

// ========== INITIALISATION ==========
document.addEventListener('DOMContentLoaded', () => {
    const publierBtn = document.getElementById("publierBtn");
    const postInput = document.getElementById("postInput");

    if (publierBtn && postInput) {
        publierBtn.addEventListener('click', handlePost);

        postInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                publierBtn.click();
            }
        });
    }
    const submitBtn = document.getElementById("submitComment");
    if (submitBtn) {
        submitBtn.onclick = async () => {
            const input = document.getElementById("newCommentInput");
            if (!input) return;

            const content = input.value.trim();
            if (!content) return;

            try {
                const response = await fetch("http://localhost:3000/comments", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        content,
                        userId: currentUser.id,
                        postId: currentPostId
                    })
                });

                if (response.ok) {
                    input.value = "";
                    chargerCommentaires(currentPostId);
                    if (currentCommentBtn) {
                        const countSpan = currentCommentBtn.querySelector('.comment-count');
                        if (countSpan) {
                            countSpan.textContent = parseInt(countSpan.textContent) + 1;
                        }
                    }
                }
            } catch (e) {
                console.error("Erreur commentaire:", e);
            }
        };
    }

    const closeBtn = document.querySelector(".close-modal");
    const modal = document.getElementById("commentModal");

    if (closeBtn && modal) {
        closeBtn.onclick = () => {
            modal.style.display = "none";
            document.body.style.overflow = "auto";
        };

        window.onclick = (event) => {
            if (event.target == modal) {
                modal.style.display = "none";
                document.body.style.overflow = "auto";
            }
        };
    }

    loadPosts();
    loadSuggestions();
    setupSearch();

    console.log('✅ Application initialisée');
});

async function handlePost() {
    const postInput = document.getElementById("postInput");
    const publierBtn = document.getElementById("publierBtn");

    if (!postInput || !publierBtn) return;

    const content = postInput.value.trim();

    if (content === '') {
        alert('Veuillez écrire quelque chose avant de publier !');
        return;
    }

    if (content.length > 280) {
        alert('Votre post est trop long (max 280 caractères)');
        return;
    }

    publierBtn.disabled = true;
    publierBtn.textContent = 'Publication...';

    const tags = extractHashtags(content);
    const cleanContent = removeHashtags(content);

    try {
        const response = await fetch("http://localhost:3000/post/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                content: cleanContent,
                userId: currentUser.id,
                tags: tags
            }),
        });

        if (response.status === 401) {
            alert("Session expirée. Veuillez vous reconnecter.");
            window.location.href = "login.html";
            return;
        }

        if (!response.ok) {
            throw new Error("Erreur backend");
        }

        const savedPost = await response.json();

        savedPost.userId = currentUser.id;
        savedPost.authorName = currentUser.username;
        savedPost.user = {
            id: currentUser.id,
            displayName: currentUser.displayName,
            profilePhotoUrl: currentUser.profilePhotoUrl || null
        };
        
        savedPost.isOwnPost = true;
        savedPost.isFollowingAuthor = false; 
        savedPost.isLikedByUser = false; 
        savedPost.isRepostedByUser = false; 
        savedPost.likesCount = 0;
        savedPost.commentsCount = 0;
        savedPost.repostsCount = 0;

        const newPost = createPostElement(savedPost);
        const createPostBox = document.querySelector('.create-post-box');
        
        createPostBox.insertAdjacentElement('afterend', newPost);
        postInput.value = '';
    } catch (error) {
        console.error('Erreur:', error);
        alert('Impossible de publier le post.');
    } finally {
        publierBtn.disabled = false;
        publierBtn.textContent = 'Publier';
    }
}

function goToProfile(userId) {
    if (!userId) return;
    window.location.href = (currentUser && userId === currentUser.id)
        ? "./Profile.html"
        : `./UserProfile.html?id=${userId}`;
}

function goToCreatePost() {
    const postInput = document.getElementById("postInput");
    const createPostBox = document.querySelector(".create-post-box");

    if (!postInput || !createPostBox) return;

    createPostBox.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    setTimeout(() => {
        postInput.focus();
    }, 400);
}