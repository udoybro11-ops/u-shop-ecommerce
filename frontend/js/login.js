const API_URL =
    "https://u-shop-backend.onrender.com/api/users/login";

const loginForm =
    document.getElementById("loginForm");

const loginButton =
    document.getElementById("loginButton");

const loginMessage =
    document.getElementById("loginMessage");

const cartCountElement =
    document.getElementById("cart-count");

// ==========================
// Update Cart Count
// ==========================

function updateCartCount() {
    const cart =
        JSON.parse(localStorage.getItem("cart")) || [];

    const totalQuantity = cart.reduce(
        (total, item) =>
            total + (Number(item.quantity) || 1),
        0
    );

    if (cartCountElement) {
        cartCountElement.textContent =
            totalQuantity;
    }
}

// ==========================
// Show Message
// ==========================

function showMessage(message, isError = false) {
    if (!loginMessage) {
        return;
    }

    loginMessage.textContent = message;
    loginMessage.style.color =
        isError ? "red" : "green";
}

// ==========================
// Login User
// ==========================

if (loginForm) {
    loginForm.addEventListener(
        "submit",
        async function (event) {
            event.preventDefault();

            const email =
                document
                    .getElementById("email")
                    .value
                    .trim();

            const password =
                document
                    .getElementById("password")
                    .value;

            if (!email || !password) {
                showMessage(
                    "Please enter email and password.",
                    true
                );
                return;
            }

            loginButton.disabled = true;
            loginButton.textContent =
                "Logging in...";

            showMessage("");

            try {
                const response = await fetch(
                    API_URL,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            email,
                            password
                        })
                    }
                );

                const data =
                    await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Login failed"
                    );
                }

                const token =
                    data.token ||
                    data.user?.token;

                const user =
                    data.user || {
                        _id: data._id,
                        name: data.name,
                        email: data.email,
                        role: data.role
                    };

                if (!token) {
                    throw new Error(
                        "Token not received from server"
                    );
                }

                localStorage.setItem(
                    "token",
                    token
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(user)
                );

                showMessage(
                    "Login successful!"
                );

                setTimeout(() => {
                    if (user.role === "admin") {
                        window.location.href =
                            "admin-dashboard.html";
                    } else {
                        window.location.href =
                            "index.html";
                    }
                }, 700);

            } catch (error) {
                console.error(
                    "Login error:",
                    error
                );

                showMessage(
                    error.message,
                    true
                );

            } finally {
                loginButton.disabled = false;
                loginButton.textContent =
                    "Login";
            }
        }
    );
}

updateCartCount();