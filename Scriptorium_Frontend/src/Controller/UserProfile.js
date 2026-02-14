const currentUserData = sessionStorage.getItem('user');
const currentUser = currentUserData ? JSON.parse(currentUserData) : null;
const currentUserId = currentUser?.id;

const urlParams = new URLSearchParams(window.location.search);
const targetUserId = urlParams.get('id');

if (currentUserId && targetUserId == currentUserId) {
    window.location.href = 'Profile.html';
}

document.addEventListener('DOMContentLoaded', () => {
    if (!targetUserId) { 
        window.location.href = 'Home.html'; 
        return; 
    }
    loadUserProfile();
    loadUserPosts();
    setupCommentSubmission();
});

async function loadUserProfile() {
    try {
        const response = await fetch(`http://localhost:3000/users/profile/${targetUserId}?currentUserId=${currentUserId}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const profile = await response.json();

        console.log('Profile loaded:', profile);
        console.log('isFollowing from profile:', profile.isFollowing);

        
        document.getElementById('user-display-name').textContent = profile.displayName || "Utilisateur";
        document.getElementById('user-handle').textContent = `@${profile.username.toLowerCase()}`;
        document.getElementById('user-bio').textContent = profile.bio || "";

        
        const avatar = document.getElementById('user-avatar');
        const cover = document.getElementById('user-cover');

        const avatarUrl = profile.profilePhotoUrl
            ? `http://localhost:3000${profile.profilePhotoUrl}`
            : `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.displayName)}&size=150&background=random`;

       
        const coverUrl = profile.coverPhotoUrl
            ? `http://localhost:3000${profile.coverPhotoUrl}`
            : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='300'%3E%3Crect fill='%231e40af' width='1200' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='24' font-family='Arial'%3ECover Photo%3C/text%3E%3C/svg%3E";

        avatar.src = avatarUrl;
        cover.src = coverUrl;

        
        const followersCount = document.getElementById('followers-count');
        const followingCount = document.getElementById('following-count');
        
        if (followersCount) {
            followersCount.textContent = profile.followersCount || 0;
        }
        
        if (followingCount) {
            followingCount.textContent = profile.followingCount || 0;
        }
        
        const followersElement = followersCount?.closest('.stat-item') || followersCount?.parentElement;
        const followingElement = followingCount?.closest('.stat-item') || followingCount?.parentElement;
        
        if (followersElement) {
            followersElement.style.cursor = 'pointer';
            followersElement.onclick = () => openFollowModal('followers');
        }
        
        if (followingElement) {
            followingElement.style.cursor = 'pointer';
            followingElement.onclick = () => openFollowModal('following');
        }

       
        const btn = document.getElementById('follow-btn');
        if (!btn || !currentUserId || !targetUserId || currentUserId == targetUserId) {
            if (btn) btn.style.display = 'none';
        } else {
            
            updateFollowButtonUI(profile.isFollowing || false);
        }

        console.log('Profile loaded successfully:', profile.username);
        
    } catch (error) {
        console.error("ERREUR PROFIL :", error);
        
       
        document.getElementById('user-display-name').textContent = "Utilisateur non trouvé";
        document.getElementById('user-handle').textContent = "@inconnu";
        document.getElementById('user-bio').textContent = "Impossible de charger le profil.";
        
        
        const btn = document.getElementById('follow-btn');
        if (btn) {
            btn.style.display = 'none';
        }
        
        if (error.message.includes('404')) {
            console.error('User not found:', targetUserId);
        }
    }
}


function updateFollowButtonUI(isFollowing) {
    const btn = document.getElementById('follow-btn');
    if (!btn) return;
    
    console.log('Updating button to:', isFollowing ? 'Suivi' : 'Suivre');
    
    
    btn.textContent = isFollowing ? "Suivi" : "Suivre";
    btn.style.background = isFollowing ? "#e2e8f0" : "var(--accent)";
    btn.style.color = isFollowing ? "#475569" : "white";
    btn.disabled = false;
    
    
    btn.onclick = null;
    
   
    btn.onclick = async () => {
        console.log('Follow button clicked, current state:', isFollowing);
        btn.disabled = true;
        const action = isFollowing ? 'unfollow' : 'follow';
        
        try {
            const res = await fetch(`http://localhost:3000/users/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId: currentUserId, 
                    targetUserId: parseInt(targetUserId) 
                })
            });
            
            const result = await res.json();
            console.log('API response:', result);
            
            if (result.success) {
                
                isFollowing = !isFollowing;
                updateFollowButtonUI(isFollowing);
                
                
                const followersCount = document.getElementById('followers-count');
                if (followersCount && result.followersCount !== undefined) {
                    followersCount.textContent = result.followersCount;
                }
                console.log('Action successful, new state:', isFollowing);
            } else {
                
                if (result.message === 'Déjà suivi') {
                    console.log('Already following, updating UI to Suivi');
                    isFollowing = true;
                    updateFollowButtonUI(true);
                } else if (result.message === 'Vous ne suivez pas cet utilisateur') {
                    console.log('Not following, updating UI to Suivre');
                    isFollowing = false;
                    updateFollowButtonUI(false);
                } else {
                    console.error('Follow action failed:', result);
                    
                    alert(result.message || `Action ${action} échouée.`);
                }
            }
        } catch (error) {
            console.error('Network error:', error);
            alert('Erreur réseau. Veuillez vérifier votre connexion.');
        } finally {
            btn.disabled = false;
        }
    };
}

function redirectHome() {
    window.location.href = "Home.html";
}

async function loadUserPosts() {
    const container = document.getElementById('posts-container');
    try {
        const res = await fetch(`http://localhost:3000/post/user/${targetUserId}?currentUserId=${currentUserId}`);
        const posts = await res.json();
        
        container.innerHTML = posts.length === 0 ? '<p class="card" style="padding:20px; text-align:center;">Aucun post.</p>' : '';

        posts.forEach(post => {
            const postElement = createPostElement(post);
            container.appendChild(postElement);
        });
    } catch (e) { console.error(e); }
}

function createPostElement(post) {
    if (!post) return document.createElement('div');

    const postDate = post.createdAt ? new Date(post.createdAt) : new Date();
    const isToday = postDate.toDateString() === new Date().toDateString();
    const timeOptions = { hour: '2-digit', minute: '2-digit' };
    const dateOptions = { day: 'numeric', month: 'short' };

    const displayTime = isToday
        ? postDate.toLocaleTimeString('fr-FR', timeOptions)
        : `${postDate.toLocaleDateString('fr-FR', dateOptions)} • ${postDate.toLocaleTimeString('fr-FR', timeOptions)}`;

    const heartIcon = post.isLikedByUser ? '❤️' : '🤍';

    let repostHeader = "";
    let displayAuthor = post.authorName || "User";
    let displayContent = post.content || "";
    let displayUsername = (post.authorName || 'user').toLowerCase();
    let authorId = post.userId; 

    let authorAvatar =
        post.user?.profilePhotoUrl
            ? `http://localhost:3000${post.user.profilePhotoUrl}`
            : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayAuthor)}`;

    
    if (post.isRepost && post.parentPost) {
        repostHeader = `
            <div class="repost-header"
                 style="color:#657786;font-size:0.85rem;margin-bottom:8px;
                        font-weight:bold;padding-left:10px;">
                🔄 <span onclick="goToProfile(${post.userId})" style="cursor:pointer;color:#1da1f2;">${post.user?.displayName || post.authorName || "User"}</span> a republié
            </div>`;

        displayAuthor = post.parentPost.authorName || "User";
        displayContent = post.parentPost.content || "";
        displayUsername = (post.parentPost.authorName || 'user').toLowerCase();
        authorId = post.parentPost.userId; 

        authorAvatar =
            post.parentPost.user?.profilePhotoUrl
                ? `http://localhost:3000${post.parentPost.user.profilePhotoUrl}`
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayAuthor)}`;
    }

    const formattedContent = (displayContent || "")
        .replace(/#(\w+)/g, '<span class="hashtag" data-tag="$1">#$1</span>');

    let tagsHTML = "";
    if (Array.isArray(post.tags) && post.tags.length > 0) {
        tagsHTML = `
            <div class="post-tags"
                 style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
                ${post.tags.map((tag, index) => {
                    const colors = ['#16a34a', '#7c3aed', '#2563eb'];
                    const color = colors[index % colors.length];
                    return `<span class="tag"
                                  style="color:${color};
                                         font-weight:600;
                                         font-size:13px;
                                         cursor:pointer;">
                                #${tag}
                            </span>`;
                }).join('')}
            </div>
        `;
    }

    const div = document.createElement('div');
    div.className = 'post-card card';
    div.style.marginBottom = "15px";
    div.id = `post-${post.id || Math.random()}`;

    div.innerHTML = `
        ${repostHeader}

        <div class="post-header" style="display:flex;gap:12px;align-items:center;">
            <img src="${authorAvatar}"
                 onclick="goToProfile(${authorId})"
                 onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(displayAuthor)}'"
                 style="width:45px;height:45px;border-radius:50%;object-fit:cover;cursor:pointer;">
            <div>
                <h4 onclick="goToProfile(${authorId})" style="margin:0;cursor:pointer;">${displayAuthor}</h4>
                <small class="muted">@${displayUsername} • ${displayTime}</small>
            </div>
        </div>

        <div class="post-content"
             style="margin:12px 0;font-size:15px;line-height:1.4;">
            <p>${formattedContent}</p>
            ${tagsHTML}
        </div>

        <div class="post-footer"
             style="display:flex;gap:25px;border-top:1px solid rgba(0,0,0,0.05);
                    padding-top:10px;">

            <div class="action-btn"
                 onclick="handleLike(${post.id}, this)"
                 style="cursor:pointer;display:flex;align-items:center;gap:6px;">
                <span class="heart-icon">${heartIcon}</span>
                <span class="like-count">${post.likesCount || 0}</span>
            </div>

            <div class="action-btn"
                 onclick="ouvrirModalCommentaire(${post.id})"
                 style="cursor:pointer;display:flex;align-items:center;gap:6px;">
                💬 <span class="comment-count">${post.commentsCount || 0}</span>
            </div>

            <div class="action-btn"
                 onclick="handleRepost(${post.id}, this)"
                 style="cursor:pointer;display:flex;align-items:center;gap:6px;">
                🔁 <span class="repost-count">${post.repostsCount || 0}</span>
            </div>

            <div class="action-btn"
                 onclick="ajouterAuxSignets(${post.id})"
                 style="cursor:pointer;display:flex;align-items:center;gap:6px;">
                🔖
            </div>
        </div>
    `;

    return div;
}

async function handleLike(postId, element) {
    if (!currentUserId) {
        alert("Veuillez vous connecter pour liker.");
        return;
    }

    try {
        const res = await fetch(`http://localhost:3000/likes/toggle`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUserId, postId: postId })
        });
        
        const result = await res.json();
        
        if (result.success) {
            element.querySelector('.heart-icon').textContent = result.isLiked ? '❤️' : '🤍';
            
            const countResponse = await fetch(`http://localhost:3000/likes/count/${postId}`);
            const countData = await countResponse.json();
            element.querySelector('.like-count').textContent = countData.count || 0;
        }
    } catch (error) {
        console.error('Erreur like:', error);
    }
}

// ========== REPOST ==========
async function handleRepost(postId, element) {
    if (!currentUserId) {
        alert("Veuillez vous connecter pour reposter.");
        return;
    }

    if (!confirm("Voulez-vous repartager cette publication sur votre profil ?")) {
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/post/${postId}/repost`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUserId })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            const countSpan = element.querySelector('.repost-count');
            if (countSpan) {
                let currentCount = parseInt(countSpan.textContent) || 0;
                countSpan.textContent = currentCount + 1;
            }

            alert("🚀 Post republié avec succès !");
        } else {
            alert(`Erreur : ${result.message || "Impossible de reposter"}`);
        }
    } catch (error) {
        console.error("Erreur lors du repost :", error);
        alert("Le serveur ne répond pas.");
    }
}

// ========== SIGNETS ==========
async function ajouterAuxSignets(postId) {
    if (!currentUserId) {
        alert("Veuillez vous connecter pour enregistrer ce post.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/bookmarks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: currentUserId,
                postId: postId
            }),
        });

        if (response.ok) {
            alert("🔖 Post enregistré dans vos signets !");
        } else {
            const error = await response.json();
            alert(error.message || "Erreur lors de l'enregistrement.");
        }
    } catch (error) {
        console.error("Erreur technique :", error);
        alert("Impossible de joindre le serveur.");
    }
}

// ========== MODAL COMMENTAIRES ==========
let activePostId = null;

async function ouvrirModalCommentaire(postId) {
    activePostId = postId;
    
    const modal = document.getElementById('commentModal');
    const list = document.getElementById('commentsList');
    
    modal.style.display = 'flex';
    list.innerHTML = '<p style="text-align:center;">Chargement...</p>';

    try {
        const res = await fetch(`http://localhost:3000/comments/post/${postId}`);
        const comments = await res.json();
        list.innerHTML = comments.length === 0 ? '<p style="text-align:center;">Aucun commentaire.</p>' : '';

        comments.forEach(c => {
            const div = document.createElement('div');
            div.style.padding = "8px 0";
            div.style.borderBottom = "1px solid #f0f0f0";
            div.innerHTML = `<strong>${c.user?.username || 'User'}</strong>: ${c.content}`;
            list.appendChild(div);
        });
    } catch (e) { 
        console.error('Erreur chargement commentaires:', e);
        list.innerHTML = '<p style="text-align:center; color:red;">Erreur de chargement.</p>';
    }
}

function setupCommentSubmission() {
    const btn = document.getElementById('submitComment');
    const input = document.getElementById('newCommentInput');

    if (btn) {
        btn.onclick = async () => {
            const content = input.value.trim();
            if (!content) {
                alert('Veuillez écrire un commentaire');
                return;
            }
            
            if (!activePostId) {
                console.error('activePostId est null');
                alert('Erreur: impossible de poster le commentaire');
                return;
            }

            try {
                const res = await fetch(`http://localhost:3000/comments`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        content, 
                        userId: currentUserId, 
                        postId: activePostId
                    })
                });

                if (res.ok) {
                    input.value = '';
                    await ouvrirModalCommentaire(activePostId);
                    
                    const postElement = document.getElementById(`post-${activePostId}`);
                    if (postElement) {
                        const countSpan = postElement.querySelector('.comment-count');
                        if (countSpan) {
                            countSpan.textContent = (parseInt(countSpan.textContent) || 0) + 1;
                        }
                    }
                    
                    alert('Commentaire ajouté avec succès!');
                } else {
                    const error = await res.json();
                    alert(`Erreur: ${error.message || 'Impossible d\'ajouter le commentaire'}`);
                }
            } catch (e) { 
                console.error('Erreur ajout commentaire:', e);
                alert('Erreur réseau');
            }
        };
    }
}

function fermerModal() {
    document.getElementById('commentModal').style.display = 'none';
}

// ========== MODAL FOLLOWERS/FOLLOWING ==========
async function openFollowModal(type) {
    const modal = document.getElementById('follow-modal') || createFollowModal();
    const title = document.getElementById('follow-modal-title');
    const list = document.getElementById('follow-list');
    
    modal.style.display = 'flex';
    title.textContent = type === 'followers' ? 'Abonnés' : 'Abonnements';
    list.innerHTML = '<p style="text-align:center; padding:20px;">Chargement...</p>';
    
    try {
        const endpoint = type === 'followers' 
            ? `http://localhost:3000/users/${targetUserId}/followers?currentUserId=${currentUserId}`
            : `http://localhost:3000/users/${targetUserId}/following?currentUserId=${currentUserId}`;
        
        const response = await fetch(endpoint);
        const users = await response.json();
        
        list.innerHTML = '';
        
        if (!users || users.length === 0) {
            list.innerHTML = `<p style="text-align:center; padding:20px; color:#666;">Aucun${type === 'followers' ? ' abonné' : ' abonnement'} pour le moment.</p>`;
            return;
        }
        
        users.forEach(user => {
            const userDiv = document.createElement('div');
            userDiv.className = 'follow-user-item';
            userDiv.style.cssText = `
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 12px 16px;
                border-bottom: 1px solid #f0f0f0;
                cursor: pointer;
                transition: background 0.2s;
            `;
            
            userDiv.onmouseover = () => userDiv.style.background = '#f9f9f9';
            userDiv.onmouseout = () => userDiv.style.background = 'transparent';
            
            const avatarUrl = user.profilePhotoUrl 
                ? `http://localhost:3000${user.profilePhotoUrl}`
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.username)}`;
            
            const isOwnProfile = user.id === currentUserId;
            
            userDiv.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px; flex: 1;" onclick="goToUserProfile(${user.id})">
                    <img src="${avatarUrl}" 
                         onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.username)}'"
                         style="width: 45px; height: 45px; border-radius: 50%; object-fit: cover;">
                    <div>
                        <h4 style="margin: 0; font-size: 15px; font-weight: 600;">${user.displayName || user.username}</h4>
                        <p style="margin: 0; color: #666; font-size: 14px;">@${user.username.toLowerCase()}</p>
                    </div>
                </div>
                ${!isOwnProfile ? `
                    <button class="follow-modal-btn ${user.isFollowing ? 'followed' : ''}" 
                            onclick="handleFollowToggleInModal(${user.id}, this); event.stopPropagation();"
                            style="
                                padding: 6px 16px;
                                border: none;
                                border-radius: 20px;
                                font-weight: 600;
                                font-size: 14px;
                                cursor: pointer;
                                transition: all 0.2s;
                                background: ${user.isFollowing ? '#e2e8f0' : '#1da1f2'};
                                color: ${user.isFollowing ? '#475569' : 'white'};
                            ">
                        ${user.isFollowing ? 'Suivi' : 'Suivre'}
                    </button>
                ` : ''}
            `;
            
            list.appendChild(userDiv);
        });
    } catch (error) {
        console.error('Erreur chargement liste:', error);
        list.innerHTML = '<p style="text-align:center; padding:20px; color:red;">Erreur de chargement.</p>';
    }
}

function createFollowModal() {
    const modal = document.createElement('div');
    modal.id = 'follow-modal';
    modal.style.cssText = `
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        z-index: 10000;
        justify-content: center;
        align-items: center;
    `;
    
    modal.innerHTML = `
        <div style="
            background: white;
            border-radius: 12px;
            width: 90%;
            max-width: 500px;
            max-height: 80vh;
            display: flex;
            flex-direction: column;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        ">
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 16px 20px;
                border-bottom: 1px solid #e0e0e0;
            ">
                <h2 id="follow-modal-title" style="margin: 0; font-size: 20px; font-weight: 700;">Abonnés</h2>
                <button onclick="closeFollowModal()" style="
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #666;
                    padding: 0;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                ">×</button>
            </div>
            <div id="follow-list" style="
                overflow-y: auto;
                max-height: calc(80vh - 70px);
            "></div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeFollowModal();
    });
    
    return modal;
}

function closeFollowModal() {
    const modal = document.getElementById('follow-modal');
    if (modal) modal.style.display = 'none';
}

async function handleFollowToggleInModal(userId, button) {
    if (!currentUserId) return;
    
    const isCurrentlyFollowing = button.classList.contains('followed');
    const action = isCurrentlyFollowing ? 'unfollow' : 'follow';
    
    button.disabled = true;
    
    try {
        const response = await fetch(`http://localhost:3000/users/${action}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: currentUserId, 
                targetUserId: userId 
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            if (isCurrentlyFollowing) {
                button.classList.remove('followed');
                button.textContent = 'Suivre';
                button.style.background = '#1da1f2';
                button.style.color = 'white';
            } else {
                button.classList.add('followed');
                button.textContent = 'Suivi';
                button.style.background = '#e2e8f0';
                button.style.color = '#475569';
            }
            
            const followersCount = document.getElementById('followers-count');
            if (followersCount && targetUserId == userId) {
                followersCount.textContent = result.followersCount || followersCount.textContent;
            }
        } else {
            if (result.message === 'Déjà suivi') {
                button.classList.add('followed');
                button.textContent = 'Suivi';
                button.style.background = '#e2e8f0';
                button.style.color = '#475569';
            } else if (result.message === 'Vous ne suivez pas cet utilisateur') {
                button.classList.remove('followed');
                button.textContent = 'Suivre';
                button.style.background = '#1da1f2';
                button.style.color = 'white';
            } else {
                alert(result.message || `Action ${action} échouée.`);
            }
        }
    } catch (error) {
        console.error('Erreur toggle follow:', error);
        alert('Erreur réseau dans le modal.');
    } finally {
        button.disabled = false;
    }
}

function goToUserProfile(userId) {
    if (!userId) return;
    if (userId === currentUserId) {
        window.location.href = './Profile.html';
    } else {
        window.location.href = `./UserProfile.html?id=${userId}`;
    }
}

function goToProfile(userId) {
    if (!userId) return;
    if (userId === currentUserId) {
        window.location.href = './Profile.html';
    } else {
        window.location.href = `./UserProfile.html?id=${userId}`;
    }
}


document.querySelector('.close-modal')?.addEventListener('click', () => {
    document.getElementById('commentModal').style.display = 'none';
});
const themeToggle=document.getElementById("theme-toggle");
if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        themeToggle.textContent = isDark ? "☀️" : "🌙";
    });
}
