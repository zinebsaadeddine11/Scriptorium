const currentUserData = sessionStorage.getItem('user');
const currentUser = currentUserData ? JSON.parse(currentUserData) : null;
const currentUserId = currentUser?.id;

function redirectHome() {
    window.location.href = "./Home.html";
}

// ========== CHARGER PROFIL ==========
async function loadProfile() {
    try {
        const response = await fetch(`http://localhost:3000/users/profile/${currentUserId}`);
        const profile = await response.json();

        document.querySelector('.profile-info h2').textContent = profile.displayName || 'Utilisateur';
        document.querySelector('.username').textContent = `@${profile.username}`;
        document.querySelector('.bio').textContent = profile.bio || '';
        document.querySelector('.profile-photo img').src = `http://localhost:3000${profile.profilePhotoUrl}`;
        document.querySelector('.cover-photo img').src = `http://localhost:3000${profile.coverPhotoUrl}`;

        const followersEl = document.querySelector('.profile-stats span:nth-child(1)');
        const followingEl = document.querySelector('.profile-stats span:nth-child(2)');

        followersEl.querySelector('strong').textContent = profile.followersCount;
        followingEl.querySelector('strong').textContent = profile.followingCount;

        // Add click handlers
        followersEl.style.cursor = 'pointer';
        followingEl.style.cursor = 'pointer';

        followersEl.onclick = () => openFollowModal('followers');
        followingEl.onclick = () => openFollowModal('following');
    } catch (error) {
        console.error('Erreur chargement profil:', error);
    }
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
            ? `http://localhost:3000/users/${currentUserId}/followers?currentUserId=${currentUserId}`
            : `http://localhost:3000/users/${currentUserId}/following?currentUserId=${currentUserId}`;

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

            userDiv.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px; flex: 1;" onclick="goToProfile(${user.id})">
                    <img src="${avatarUrl}" 
                         onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || user.username)}'"
                         style="width: 45px; height: 45px; border-radius: 50%; object-fit: cover;">
                    <div>
                        <h4 style="margin: 0; font-size: 15px; font-weight: 600;">${user.displayName || user.username}</h4>
                        <p style="margin: 0; color: #666; font-size: 14px;">@${user.username.toLowerCase()}</p>
                    </div>
                </div>
                <button class="follow-modal-btn ${user.isFollowing ? 'followed' : ''}" 
                        onclick="handleFollowToggle(${user.id}, this); event.stopPropagation();"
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

async function handleFollowToggle(targetUserId, button) {
    if (!currentUserId) return;

    const isCurrentlyFollowing = button.classList.contains('followed');
    const url = isCurrentlyFollowing
        ? 'http://localhost:3000/users/unfollow'
        : 'http://localhost:3000/users/follow';

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUserId,
                targetUserId: targetUserId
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

            
            await loadProfile();
        }
    } catch (error) {
        console.error('Erreur toggle follow:', error);
    }
}

// ========== SUPPRIMER POST ==========
function deleteUsingElement(btn) {
    const post = btn.closest('.post-card');
    if (confirm("Voulez-vous vraiment supprimer cette publication ?")) {
        post.style.opacity = "0";
        setTimeout(() => post.remove(), 400);
    }
}

// ========== CHANGER TAB ==========
function showTab(event, tabName) {
    document.querySelectorAll('.tab').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        content.style.display = "none";
    });

    event.currentTarget.classList.add('active');

    const targetContent = document.getElementById(`${tabName}-container`);
    if (targetContent) {
        targetContent.classList.add('active');
        targetContent.style.display = (tabName === 'media') ? 'grid' : 'block';

        loadTabData(tabName);
    }
}

// ========== MODAL ==========
function openEditModal() {
    document.getElementById('edit-modal').style.display = 'flex';
    document.getElementById('edit-name').value = document.querySelector('.profile-info h2').textContent;
    document.getElementById('edit-bio').value = document.querySelector('.bio').textContent;
    document.getElementById('modal-preview').src = document.querySelector('.profile-photo img').src;
}

function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

window.onclick = function (event) {
    const modal = document.getElementById('edit-modal');
    if (event.target == modal) {
        closeEditModal();
    }
}

// ========== UPLOAD COUVERTURE ==========
const coverFileInput = document.getElementById('cover-file-input');
const coverImg = document.querySelector('.cover-photo img');

coverFileInput.addEventListener('change', async function () {
    const file = this.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(`http://localhost:3000/users/profile/${currentUserId}/cover`, {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        if (result.success) {
            coverImg.src = `http://localhost:3000${result.coverPhotoUrl}`;
            alert('Photo de couverture mise à jour !');
        }
    } catch (error) {
        console.error('Erreur upload couverture:', error);
        alert('Erreur lors du changement de couverture.');
    }
});

// ========== UPLOAD AVATAR ==========
const avatarWrapper = document.querySelector('.avatar-wrapper');
const fileInput = document.getElementById('file-input');
const modalPreview = document.getElementById('modal-preview');

avatarWrapper.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', async function () {
    const file = this.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch(`http://localhost:3000/users/profile/${currentUserId}/avatar`, {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        if (result.success) {
            modalPreview.src = `http://localhost:3000${result.profilePhotoUrl}`;
        }
    } catch (error) {
        console.error('Erreur upload:', error);
    }
});

// ========== SAUVEGARDER MODIFICATIONS ==========
document.getElementById('edit-profile-form').addEventListener('submit', async function (e) {
    e.preventDefault();

    const updates = {
        displayName: document.getElementById('edit-name').value,
        bio: document.getElementById('edit-bio').value
    };

    try {
        const response = await fetch(`http://localhost:3000/users/profile/${currentUserId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        });

        const result = await response.json();
        if (result.success) {
            await loadProfile();
            closeEditModal();
            alert('Profil mis à jour !');
        }
    } catch (error) {
        console.error('Erreur:', error);
    }
});

// ========== LOAD TAB DATA==========
async function loadTabData(type) {
    const container = document.getElementById(`${type}-container`);
    if (!container) return;

    let endpoint = (type === 'posts')
        ? `post/user/${currentUserId}?currentUserId=${currentUserId}`
        : `likes/user/${currentUserId}`;

    try {
        const response = await fetch(`http://localhost:3000/${endpoint}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        console.log('Response data:', data);

        container.innerHTML = '';

        let postsArray = [];

        if (Array.isArray(data)) {
            postsArray = data;
        } else if (data.posts && Array.isArray(data.posts)) {
            postsArray = data.posts;
        } else if (data.data && Array.isArray(data.data)) {
            postsArray = data.data;
        } else {
            console.error('Unexpected data structure:', data);
            container.innerHTML = `<div class="empty-state"><p>Format de données invalide.</p></div>`;
            return;
        }

        if (!postsArray || postsArray.length === 0) {
            container.innerHTML = `<div class="empty-state"><p>Aucun(e) ${type} pour le moment.</p></div>`;
            return;
        }

        
        if (type === 'likes') {
            postsArray = await Promise.all(postsArray.map(async (post) => {
                try {
                  
                    const [likesRes, commentsRes] = await Promise.all([
                        fetch(`http://localhost:3000/likes/count/${post.id}`),
                        fetch(`http://localhost:3000/comments/post/${post.id}`)
                    ]);

                    const likesData = await likesRes.json();
                    const commentsData = await commentsRes.json();

                   
                    return {
                        ...post,
                        likesCount: likesData.count || 0,
                        commentsCount: Array.isArray(commentsData) ? commentsData.length : 0
                    };
                } catch (error) {
                    console.error(`Erreur rechargement compteurs pour post ${post.id}:`, error);
                    return post; 
                }
            }));
        }

        postsArray.forEach(post => {
            const isMyPostsTab = (type === 'posts');
            const postElement = createPostElement(post, isMyPostsTab);
            container.appendChild(postElement);
        });
    } catch (error) {
        console.error(`Erreur loadTabData (${type}):`, error);
        container.innerHTML = `<p style="color:red; text-align:center;">Erreur de chargement: ${error.message}</p>`;
    }
}

// ========== MODAL COMMENTAIRES ==========
function ouvrirModalCommentaire(postId) {
    document.getElementById('comment-modal').style.display = 'flex';
    loadComments(postId);
    document.getElementById('submit-comment-btn').onclick = () => submitComment(postId);
}

function fermerModalCommentaire() {
    document.getElementById('comment-modal').style.display = 'none';
}

async function submitComment(postId) {
    const textarea = document.getElementById('new-comment-text');
    const content = textarea.value.trim();
    if (!content) return;

    try {
        const response = await fetch(`http://localhost:3000/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content, userId: currentUserId, postId })
        });

        if (response.ok) {
            textarea.value = '';
            await loadComments(postId);

            
            const postElement = document.getElementById(`post-${postId}`);
            if (postElement) {
                const span = postElement.querySelector('.comment-count');
                span.textContent = (parseInt(span.textContent) || 0) + 1;
            }
        }
    } catch (e) {
        console.error(e);
    }
}

async function loadComments(postId) {
    const list = document.getElementById('comments-list');
    list.innerHTML = 'Chargement...';

    try {
        const response = await fetch(`http://localhost:3000/comments/post/${postId}`);
        const comments = await response.json();
        list.innerHTML = '';

        if (!comments.length) {
            list.innerHTML = 'Aucun commentaire.';
            return;
        }

        comments.forEach(c => {
            const author = c.user?.username || c.authorName || 'User';
            const div = document.createElement('div');
            div.className = 'comment-item';
            div.innerHTML = `<strong>@${author}</strong>: ${c.content}`;
            list.appendChild(div);
        });

        list.scrollTop = list.scrollHeight;
    } catch (e) {
        list.innerHTML = 'Erreur.';
    }
}

// ========== LIKE ==========
async function handleLike(postId, element) {
    try {
       
        const response = await fetch(`http://localhost:3000/likes/toggle`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: currentUserId,
                postId: postId 
            })
        });

        const result = await response.json();

        if (result.success) {
            const activeTabBtn = document.querySelector('.tab.active');
            const isLikesTab = activeTabBtn && activeTabBtn.textContent.includes('Likes');

            if (isLikesTab && !result.isLiked) {
                document.getElementById(`post-${postId}`)?.remove();
            } else {
                const heartIcon = element.querySelector('.heart-icon');
                heartIcon.textContent = result.isLiked ? '❤️' : '🤍';

                const countResponse = await fetch(`http://localhost:3000/likes/count/${postId}`);
                const countData = await countResponse.json();

                element.querySelector('.like-count').textContent = countData.count || 0;
            }
        }
    } catch (e) {
        console.error('Error in handleLike:', e);
    }
}

// ========== DELETE POST ==========
async function deletePost(postId) {
    if (!confirm("Supprimer ce post ? (Tous les reposts seront également supprimés)")) return;

    try {
        const res = await fetch(`http://localhost:3000/post/${postId}`, { method: "DELETE" });

        if (res.ok) {
            const result = await res.json();

            
            const element = document.getElementById(`post-${postId}`);
            if (element) element.remove();

            
            if (result.repostsDeleted > 0) {
                alert(`✅ Post supprimé avec succès\n${result.repostsDeleted} repost(s) ont également été supprimés`);
            } else {
                alert('✅ Post supprimé avec succès');
            }

            
            await loadProfile();

           
            const activeTab = document.querySelector('.tab.active');
            if (activeTab) {
                const tabName = activeTab.textContent.toLowerCase().includes('posts') ? 'posts' : 'likes';
                await loadTabData(tabName);
            }
        } else {
            const error = await res.json();
            alert(`❌ Erreur: ${error.message || 'Impossible de supprimer le post'}`);
        }
    } catch (e) {
        console.error('❌ Erreur lors de la suppression:', e);
        alert('❌ Erreur lors de la suppression');
    }
}

// ========== CREATE POST ELEMENT ==========
function createPostElement(post, forceShowDelete = false) {
    const postDate = post.createdAt ? new Date(post.createdAt) : new Date();
    const isToday = postDate.toDateString() === new Date().toDateString();

    const timeOptions = { hour: '2-digit', minute: '2-digit' };
    const dateOptions = { day: 'numeric', month: 'short' };

    const displayTime = isToday
        ? postDate.toLocaleTimeString('fr-FR', timeOptions)
        : `${postDate.toLocaleDateString('fr-FR', dateOptions)} • ${postDate.toLocaleTimeString('fr-FR', timeOptions)}`;

    const heartIcon = post.isLikedByUser ? '❤️' : '🤍';

    const postUserId = post.userId || post.user?.id;
    const isActuallyMine = currentUserId && (Number(postUserId) === Number(currentUserId));

    const showDelete = forceShowDelete || isActuallyMine;

    // ========== HANDLE REPOSTS ==========
    let repostHeader = "";
    let displayAuthor = post.authorName;
    let displayContent = post.content;
    let displayUsername = (post.authorName || 'user').toLowerCase();
    let displayName = post.user?.displayName || post.authorName;
    let authorId = postUserId;
    let reposterId = postUserId;

   
    let avatarUrl = post.user?.profilePhotoUrl
        ? `http://localhost:3000${post.user.profilePhotoUrl}`
        : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayAuthor)}`;

    if (post.isRepost && post.parentPost) {
       
        repostHeader = `
            <div class="repost-header" style="color: #657786; font-size: 0.85rem; margin-bottom: 8px; padding-left: 10px; display: flex; align-items: center; gap: 6px;">
                <span style="font-size: 1rem;">🔄</span>
                <span onclick="goToProfile(${reposterId}); event.stopPropagation();" style="cursor:pointer; font-weight: 600; color: #1da1f2;">${post.user?.displayName || post.authorName}</span>
                <span>a republié</span>
            </div>`;

       
        displayAuthor = post.parentPost.authorName;
        displayContent = post.parentPost.content;
        displayUsername = (post.parentPost.authorName || 'user').toLowerCase();
        displayName = post.parentPost.user?.displayName || post.parentPost.authorName;
        authorId = post.parentPost.userId || post.parentPost.user?.id;

        
        avatarUrl = post.parentPost.user?.profilePhotoUrl
            ? `http://localhost:3000${post.parentPost.user.profilePhotoUrl}`
            : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayAuthor)}`;
    }

    
    const tagsHTML = (post.tags || []).map((tag, index) => {
        const colors = ['', 'green', 'purple'];
        const colorClass = colors[index % colors.length];
        return `<span class="tag ${colorClass}">#${tag}</span>`;
    }).join('');

    
    const postDiv = document.createElement('div');
    postDiv.className = 'post-card card';
    postDiv.id = `post-${post.id}`;

    postDiv.innerHTML = `
        ${repostHeader}
        <div class="post-header" style="display: flex; gap: 12px; align-items: flex-start;">
            <img src="${avatarUrl}" 
                 onclick="goToProfile(${authorId})" 
                 onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(displayAuthor)}'"
                 style="width: 45px; height: 45px; border-radius: 50%; object-fit: cover; cursor: pointer;">
            
            <div class="post-info" style="flex: 1;">
                <h3 onclick="goToProfile(${authorId}); event.stopPropagation();" style="cursor:pointer; display: inline-block; margin: 0;">
                    ${displayName} 
                    <span style="font-weight: normal; color: gray; font-size: 0.9rem;">@${displayUsername} • ${displayTime}</span>
                </h3>
                <p style="margin: 8px 0;">${displayContent}</p>
                ${post.tags && post.tags.length > 0 ? `<div class="post-tags">${tagsHTML}</div>` : ''}
            </div>
        </div>
        <div class="post-actions" style="display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; gap: 20px;">
                <div class="action-btn" onclick="handleLike(${post.id}, this)" style="cursor:pointer;">
                    <span class="heart-icon">${heartIcon}</span> 
                    <span class="like-count">${post.likesCount || 0}</span>
                </div>
                <div class="action-btn" onclick="ouvrirModalCommentaire(${post.id})" style="cursor:pointer;">
                    <span>💬</span> 
                    <span class="comment-count">${post.commentsCount || 0}</span>
                </div>
                <div class="action-btn" onclick="handleRepost(${post.id}, this)" style="cursor:pointer;">
                    <span title="Republier" style="color: ${post.isRepost ? '#17bf63' : 'inherit'}">🔄</span> 
                    <span class="repost-count">${post.repostsCount || 0}</span>
                </div>
                <div class="action-btn" onclick="ajouterAuxSignets(${post.id})" style="cursor:pointer;">
                    <span title="Save post">🔖</span>
                </div>
            </div>
            ${showDelete ? `<button class="delete-btn" onclick="deletePost(${post.id})" style="background:none; border:none; cursor:pointer; font-size:1.2rem;">🗑️</button>` : ''}
        </div>
    `;
    return postDiv;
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

           
            const activeTab = document.querySelector('.tab.active');
            if (activeTab && activeTab.textContent.includes('Posts')) {
                loadTabData('posts');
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

// ========== GO TO PROFILE ==========
function goToProfile(userId) {
    if (!userId) {
        console.error("ID utilisateur manquant!");
        return;
    }
    if (currentUserId && userId === currentUserId) {
       
        window.location.reload();
    } else {
        window.location.href = `./UserProfile.html?id=${userId}`;
    }
}

const themeToggle = document.getElementById("theme-toggle");
if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        themeToggle.textContent = isDark ? "☀️" : "🌙";
    });
}

// ========== INITIALISATION ==========
if (currentUserId) {
    loadProfile();
    loadTabData('posts');
} else {
    console.error('Utilisateur non connecté');
    window.location.href = './login.html';
}