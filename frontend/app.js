const BASE_URL = "https://aoz-command-center.onrender.com";

// REGISTER
async function register() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(`${BASE_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();
        alert(data.message || "User registered");
    } catch (error) {
        console.error(error);
        alert("Error connecting to backend");
    }
}

// LOGIN
async function login() {
    const username = document.getElementById("login-username").value;
    const password = document.getElementById("login-password").value;

    try {
        const response = await fetch(`${BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (data.token) {
            localStorage.setItem("token", data.token);
            alert("Login successful");
        } else {
            alert(data.message || "Login failed");
        }
    } catch (error) {
        console.error(error);
        alert("Error connecting to backend");
    }
}