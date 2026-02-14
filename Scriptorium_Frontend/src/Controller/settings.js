// Navigation entre les sections
        const navLinks = document.querySelectorAll('nav a');
        const sections = document.querySelectorAll('section');

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Retirer la classe active
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // Afficher la section
                sections.forEach(s => s.classList.remove('active'));
                const targetId = link.getAttribute('data-target');
                document.getElementById(targetId).classList.add('active');
            });
        });
//gestion bouton de retour
const rtrBtn=document.querySelector('.Rtrbtn');
rtrBtn.addEventListener("click",()=>
{
    window.location.href="./Home.html";
});
//gestion apparence
const themeSelect = document.querySelector('select.custom-input');

themeSelect.addEventListener("change", () => {
    const value = themeSelect.value;
    if (value === "dark") {
        document.body.classList.add("dark-mode");
    } else if (value === "light") {
        document.body.classList.remove("dark-mode");
    } else if (value === "auto") {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.body.classList.toggle("dark-mode", prefersDark);
    }
    localStorage.setItem("theme", value);
});

//mémorise value choisie dans select
const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
    themeSelect.value = savedTheme;
    themeSelect.dispatchEvent(new Event("change"));
}


const fontSelect=document.querySelector("#font-select");
fontSelect.addEventListener("change", () => {
    document.body.classList.remove("font-small", "font-medium", "font-large");
    const size = fontSelect.value;
    if (size === "petite") {
        document.body.classList.add("font-small");
    } else if (size === "moyenne") {
        document.body.classList.add("font-medium");
    } else if (size === "grande") {
        document.body.classList.add("font-large");
    }
    
    localStorage.setItem("fontSize", size);
});

const savedFontSize = localStorage.getItem("fontSize");
if (savedFontSize) {
    fontSelect.value = savedFontSize;
    fontSelect.dispatchEvent(new Event("change")); 
}

//gestion compte
const userString = sessionStorage.getItem('user');
const user = JSON.parse(userString);
const oldPassInput=document.getElementById("oldPass");
const newPassInput=document.getElementById("newPass");
const savePassBtn=document.getElementById("MdpBtn");
const resultMsg=document.getElementById("result");
savePassBtn.addEventListener("click",handlePass);

async function handlePass(event) {
    event.preventDefault();

    const oldPassword = oldPassInput.value;
    const newPassword = newPassInput.value;
    const id = user.id;
    
    if(!oldPassword || !newPassword)
    {
        resultMsg.textContent="Veuillez remplir tous les champs ";
        resultMsg.style.color="red";
        return;
    }

    if (newPassword.length < 6) {
        resultMsg.textContent = "Le nouveau mot de passe doit contenir au moins 6 caractères";
        resultMsg.style.color = "red";
        return;
    }
    try
    {
        const response = await fetch(`http://localhost:3000/users/password/${id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        oldPassword: oldPassword,
                        newPassword: newPassword
                    })
                });   
                
        const data = await response.json();

        if (response.ok && data.success===true) {
            resultMsg.textContent = "Mot de passe modifié avec succès !";
            resultMsg.style.color = "green";
            
            oldPassInput.value = "";
            newPassInput.value = "";

            setTimeout(() => {
                resultMsg.textContent = "";
                resultMsg.style.color = "";
            }, 2000);

    } else {
            resultMsg.textContent = data.message || "Erreur lors de la modification";
            resultMsg.style.color = "red";
        }

    } catch (error) {
        console.error('Erreur:', error);
        resultMsg.textContent = "Erreur de connexion au serveur";
        resultMsg.style.color = "red";
    }
    
}

const emailInput=document.getElementById("email");
const userNameInput=document.getElementById("username");
const saveChangesBtn=document.getElementById("saveChangesBtn");
const result=document.getElementById("resultMsg");
saveChangesBtn.addEventListener("click",handleCredentials);

async function handleCredentials(event) {
    event.preventDefault();

    const id=user.id;
    const newEmail=emailInput.value;
    const newUserName=userNameInput.value;

    if(!newEmail || !newUserName)
    {
        result.textContent="Veuillez remplir tous les champs ";
        result.style.color="red";
        return;
    }
    if (newUserName.length < 3) {
    result.textContent = "Le nom d'utilisateur doit contenir au moins 3 caractères";
    result.style.color = "red";
    return;
}
     try
    {
        const response = await fetch(`http://localhost:3000/users/credentials/${id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        newEmail: newEmail,
                        newUserName: newUserName
                    })
                });   
                
        const data = await response.json();

        if (response.ok && data.success===true) {
            result.textContent = "Modifications effectuées avec succès !";
            result.style.color = "green";
            
            emailInput.value = "";
            userNameInput.value = "";

            setTimeout(() => {
                result.textContent = "";
                result.style.color = "";
            }, 2000);

    } else {
            result.textContent = data.message || "Erreur lors de la modification";
            result.style.color = "red";
        }

    } catch (error) {
        console.error('Erreur:', error);
        result.textContent = "Erreur de connexion au serveur";
        result.style.color = "red";
    }
    
}
//gestion accessibilité
document.addEventListener('DOMContentLoaded', () => {
    const contrastToggle = document.getElementById('contrast');
    const motionToggle = document.getElementById('reduce-motion');

    // 1. Gérer le Contraste
    contrastToggle.addEventListener('change', () => {
        if (contrastToggle.checked) {
            document.body.classList.add('high-contrast-mode');
            localStorage.setItem('contrast', 'enabled');
        } else {
            document.body.classList.remove('high-contrast-mode');
            localStorage.setItem('contrast', 'disabled');
        }
    });

    // 2. Gérer les Animations
    motionToggle.addEventListener('change', () => {
        if (motionToggle.checked) {
            document.body.classList.add('reduce-motion-mode');
            localStorage.setItem('motion', 'reduced');
        } else {
            document.body.classList.remove('reduce-motion-mode');
            localStorage.setItem('motion', 'normal');
        }
    });

    // 3. Charger les préférences au démarrage
    if (localStorage.getItem('contrast') === 'enabled') {
        contrastToggle.checked = true;
        document.body.classList.add('high-contrast-mode');
    }
    
    if (localStorage.getItem('motion') === 'reduced') {
        motionToggle.checked = true;
        document.body.classList.add('reduce-motion-mode');
    }
});