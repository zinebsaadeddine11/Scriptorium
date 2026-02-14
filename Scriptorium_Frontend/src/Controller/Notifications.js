document.addEventListener("DOMContentLoaded", async () => {
    const user = JSON.parse(sessionStorage.getItem("user"));
    const list = document.getElementById("notifications-list");
    const countLabel = document.getElementById("count-label");
    if (!user) return;

    const res = await fetch(`http://localhost:3000/notification/user/${user.id}`);
    const notifications = await res.json();

    if (countLabel) {
        countLabel.textContent = `${notifications.length} notification(s)`;
    }

    if (notifications.length === 0) {
        list.innerHTML = "<p style='text-align:center; color:gray;'>Aucune notification pour le moment.</p>";
    } else {
        list.innerHTML = notifications.map(n => {

            const icon =
                n.type === 'LIKE' ? '❤️' :
                    n.type === 'COMMENT' ? '💬' :
                        n.type === 'FOLLOW' ? '➕' :
                            '🔖';

            const actionText =
                n.type === 'LIKE' ? 'a aimé votre publication' :
                    n.type === 'COMMENT' ? 'a commenté votre publication' :
                        n.type === 'FOLLOW' ? 'a commencé à vous suivre' :
                            'a enregistré votre post';


            return `
    <div class="notification-card ${n.isRead ? '' : 'unread'}">
        <div class="notif-avatar">
            ${n.actor.username.charAt(0).toUpperCase()}
        </div>
        <div class="notif-details">
            <p><strong>${n.actor.username}</strong> ${actionText}</p>
            <span class="notif-time">${timeAgo(new Date(n.createdAt))}</span>
        </div>
        <div class="notif-action-icon">${icon}</div>
    </div>
    `;
        }).join('');

        function timeAgo(date) {
            const seconds = Math.floor((new Date() - date) / 1000);
            if (seconds < 60) return `il y a ${seconds}s`;
            const minutes = Math.floor(seconds / 60);
            if (minutes < 60) return `il y a ${minutes}m`;
            return date.toLocaleDateString();
        }
    }


    await fetch(`http://localhost:3000/notification/read-all/${user.id}`, { method: "POST" });
});
function redirectHome() {
    window.location.href = "./Home.html";
}