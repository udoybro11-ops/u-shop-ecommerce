const API_URL = "https://u-shop-backend.onrender.com/api/users/register";

const registerForm = document.getElementById("registerForm");
const registerButton = document.getElementById("registerButton");
const registerMessage = document.getElementById("registerMessage");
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
    if (!registerMessage) {
        return;
    }

    registerMessage.textContent = message;
    registerMessage.style.color = isError ? "red" : "green";
}

// Register user
registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (!name || !email || !password || !confirmPassword) {
        showMessage("Please fill in all fields.", true);
        return;
    }

    if (password.length < 6) {
        showMessage(
            "Password must be at least 6 characters.",
            true
        );
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", true);
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Registering...";
    showMessage("");

    try {
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Registration failed"
            );
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        showMessage("Registration successful!");

        registerForm.reset();

        setTimeout(() => {
            window.location.href = "index.html";
        }, 700);

    } catch (error) {
        showMessage(error.message, true);

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Register";
    }
});

updateCartCount();