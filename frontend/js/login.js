const API_URL = "http://localhost:5000/api/users/login";

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");
const cartCountElement = document.getElementById("cart-count");

// Update cart count
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];

    const totalQuantity = cart.reduce((total, item) => {
        return total + (item.quantity || 1);
    }, 0);

    if (cartCountElement) {
        cartCountElement.textContent = totalQuantity;
    }
}

// Show message
function showMessage(message, isError = false) {
    if (!loginMessage) {
        return;
    }

    loginMessage.textContent = message;
    loginMessage.style.color = isError ? "red" : "green";
}

// Login user
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showMessage("Please enter email and password.", true);
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
    showMessage("");

    try {
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        showMessage("Login successful!");

        setTimeout(() => {
            window.location.href = "index.html";
        }, 700);

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});

updateCartCount();