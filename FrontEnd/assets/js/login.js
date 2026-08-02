const loginForm = document.getElementById("login-form");
const loginError = document.getElementById("login-error");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    loginError.textContent = "";

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        loginError.textContent =
            "Veuillez renseigner votre e-mail et votre mot de passe.";
        return;
    }

    fetch("http://localhost:5678/api/users/login", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            email: email,
            password: password
        })
    })

        .then((response) => {
            if (!response.ok) {
                throw new Error(
                    "E-mail ou mot de passe incorrect."
                );
            }

            return response.json();
        })

        .then((data) => {
            if (!data.token) {
                throw new Error(
                    "Le serveur n'a pas renvoyé de jeton d'authentification."
                );
            }

            localStorage.setItem("token", data.token);
            window.location.href = "index.html";
        })

        .catch((error) => {
            loginError.textContent = error.message;
        });
});