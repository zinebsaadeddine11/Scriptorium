
const container = document.getElementById('bookmarks-container');
const zoneCompteur = document.getElementById('bookmark-count');
const themeToggle = document.getElementById('theme-toggle');


const currentUserData = sessionStorage.getItem('user');
const currentUser = currentUserData ? JSON.parse(currentUserData) : null;


async function loadBookmarks() {
    
    if (!currentUser || !currentUser.id) {
        container.innerHTML = `
            <div style="text-align:center; margin-top:50px;">
                <p>Veuillez vous connecter pour voir vos signets.</p>
                <a href="login.html" style="color:#1da1f2;">Se connecter</a>
            </div>`;
        return;
    }

    try {
        console.log("Chargement des signets pour l'id:", currentUser.id);
        
        const response = await fetch(`http://localhost:3000/bookmarks/user/${currentUser.id}`);
        
        if (!response.ok) {
            throw new Error(`Erreur serveur: ${response.status}`);
        }

        const bookmarks = await response.json();
        console.log("Signets reçus :", bookmarks);
        
        renderBookmarks(bookmarks);

    } catch (error) {
        console.error("Erreur détaillée:", error);
        container.innerHTML = `
            <p style="text-align:center; color:red; font-weight:bold;">
                ⚠️ Impossible de charger les signets.<br>
                <span style="font-size:0.8em; font-weight:normal;">Vérifiez que NestJS est bien lancé sur le port 3000.</span>
            </p>`;
    }
}

function renderBookmarks(bookmarks) {
   
    if (zoneCompteur) {
        zoneCompteur.innerText = `${bookmarks.length} posts enregistrés`;
    }

    if (bookmarks.length === 0) {
        container.innerHTML = "<p style='text-align:center; color:gray; margin-top:50px;'>Vous n'avez pas encore de posts enregistrés.</p>";
        return;
    }

    container.innerHTML = bookmarks.map(b => {
       
        if (!b.post) return ''; 

        const post = b.post;
        
        const dateStr = b.createdAt ? new Date(b.createdAt).toLocaleDateString('fr-FR') : 'écemment';

        return `
        <div class="card" style="margin-bottom: 20px; animation: fadeIn 0.5s ease;">
            <div class="post-header">
                <div class="post-info">
                    <h3>${post.authorName || 'Utilisateur'} 
                        <span style="color:gray; font-weight:normal;">
                            @${(post.authorName || 'user').toLowerCase()} • ${dateStr}
                        </span>
                    </h3>
                    <p style="margin: 10px 0;">${post.content}</p>
                </div>
            </div>
            <div class="post-actions" style="border-top: 1px solid rgba(0,0,0,0.1); padding-top: 10px; margin-top: 10px;">
                <button class="action-btn" onclick="removeBookmark(${b.id})" style="color:#e74c3c; border:none; background:none; cursor:pointer; display:flex; align-items:center; gap:5px;">
                    🗑️ <span>Retirer des signets</span>
                </button>
            </div>
        </div>
        `;
    }).join('');
}

async function removeBookmark(bookmarkId) {
    if (!confirm("Voulez-vous vraiment retirer ce post de vos signets ?")) return;

    try {
        const response = await fetch(`http://localhost:3000/bookmarks/${bookmarkId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
           
            loadBookmarks();
        } else {
            alert("Erreur lors de la suppression.");
        }
    } catch (error) {
        console.error("Erreur suppression:", error);
    }
}


document.addEventListener('DOMContentLoaded', loadBookmarks);

// Gestion du thème (si présent sur la page)
if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        themeToggle.textContent = isDark ? "☀️" : "🌙";
    });
}
function redirectHome() {
    window.location.href = "Home.html";
}