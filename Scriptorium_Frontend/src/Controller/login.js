const signinForm = document.querySelector(".signin");
const signupForm = document.querySelector(".signup");

const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");

// Sign Up
showRegister.addEventListener("click", () => {
  signinForm.style.display = "none";
  signupForm.style.display = "block";
  signupForm.classList.add("form-animate");

  showRegister.classList.add("bg-cyan-400", "text-white");
  showRegister.classList.remove("text-gray-500");

  showLogin.classList.remove("bg-cyan-400", "text-white");
  showLogin.classList.add("text-gray-500");
});

// Sign In
showLogin.addEventListener("click", () => {
  signupForm.style.display = "none";
  signinForm.style.display = "block";
  signinForm.classList.add("form-animate");

  showLogin.classList.add("bg-cyan-400", "text-white");
  showLogin.classList.remove("text-gray-500");

  showRegister.classList.remove("bg-cyan-400", "text-white");
  showRegister.classList.add("text-gray-500");
});

//Sign in connexion avec backend
const emailInput=document.getElementById("email");
const passInput=document.getElementById("password");
const logBtn=document.getElementById("logBtn");
const result=document.getElementById("result");

logBtn.addEventListener("click", async (event) => {
  event.preventDefault(); 
  await handleLog();
});

async function handleLog()
{
    const email=emailInput.value.trim();
    const password=passInput.value;
    result.textContent="Vérification...";
    result.style.color="black";
    try{
    const response=await fetch("http://localhost:3000/auth/login",
        {
            method:"POST",
            headers:{
                "Content-Type":"application/json",
            },
            body:JSON.stringify({email,password}),
        }
    );
    const data=await response.json();
    if(data.success===true)
    {
        sessionStorage.setItem("user", JSON.stringify(data.user));

        result.textContent = "Connexion réussie";
        result.style.color = "green";
        window.location.href = "../View/Home.html";
    }
    else
    {
        result.textContent = data.message;
        result.style.color = "red";

    }
}catch (error) {
        console.error(error);
        result.textContent = "Erreur de connexion";
        result.style.color = "red";
    }
}

//Sign Up connexion avec backend
const mail=document.getElementById("mail");
const pass=document.getElementById("pass");
const nameInput=document.getElementById("name");
const signUpBtn=document.getElementById("signUpBtn");
const resultMsg=document.getElementById("result2");
signUpBtn.addEventListener("click", async (event) => {
  event.preventDefault(); 
  await handleRegister();
});

async function handleRegister() {
  const email=mail.value.trim();
  const password=pass.value;
  const username=nameInput.value.trim();

  resultMsg.textContent = "";
    resultMsg.style.color = "red";

    
    if (!username || !email || !password) {
        resultMsg.textContent = "Tous les champs sont obligatoires";
        return;
    }

    resultMsg.textContent = "Création du compte...";

    try {
        const response = await fetch("http://localhost:3000/auth/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, email, password }),
        });

        const data = await response.json();
        
        if (response.ok && data.success === true) {
            resultMsg.textContent = "Compte créé avec succès";
            resultMsg.style.color = "green";
            
            setTimeout(() => {
                window.location.href = "../View/login.html";
            }, 1000);
        } else {
            resultMsg.textContent = data.message || "Erreur lors de la création du compte";
            resultMsg.style.color = "red";
        }
    } catch (error) {
        console.error(error);
        resultMsg.textContent = "Erreur serveur";
        resultMsg.style.color = "red";
    }
}