document.addEventListener("DOMContentLoaded", () => {
     if (localStorage.getItem('contrast') === 'enabled') {
        document.body.classList.add('high-contrast-mode');
    }

    // --- Appliquer le mode réduction des animations ---
    if (localStorage.getItem('motion') === 'reduced') {
        document.body.classList.add('reduce-motion-mode');
    }

    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    const themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) {
        themeBtn.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
    }

    const savedFontSize = localStorage.getItem("fontSize");
    document.body.classList.remove("font-small", "font-medium", "font-large");
    if (savedFontSize === "petite") {
        document.body.classList.add("font-small");
    } else if (savedFontSize === "moyenne") {
        document.body.classList.add("font-medium");
    } else if (savedFontSize === "grande") {
        document.body.classList.add("font-large");
    }
});
document.addEventListener('DOMContentLoaded', () => {
    const contrastToggle = document.getElementById('contrast');
    const motionToggle = document.getElementById('reduce-motion');

    // 1. Gérer le Contraste (Seulement s'il existe sur la page)
    if (contrastToggle) {
        contrastToggle.addEventListener('change', () => {
            if (contrastToggle.checked) {
                document.body.classList.add('high-contrast-mode');
                localStorage.setItem('contrast', 'enabled');
            } else {
                document.body.classList.remove('high-contrast-mode');
                localStorage.setItem('contrast', 'disabled');
            }
        });

        // Charger l'état de la checkbox
        if (localStorage.getItem('contrast') === 'enabled') {
            contrastToggle.checked = true;
        }
    }

    // 2. Gérer les Animations (Seulement s'il existe sur la page)
    if (motionToggle) {
        motionToggle.addEventListener('change', () => {
            if (motionToggle.checked) {
                document.body.classList.add('reduce-motion-mode');
                localStorage.setItem('motion', 'reduced');
            } else {
                document.body.classList.remove('reduce-motion-mode');
                localStorage.setItem('motion', 'normal');
            }
        });

        // Charger l'état de la checkbox
        if (localStorage.getItem('motion') === 'reduced') {
            motionToggle.checked = true;
        }
    }
});