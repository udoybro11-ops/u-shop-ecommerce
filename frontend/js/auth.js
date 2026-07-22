const authNavItem = document.getElementById("auth-nav-item");

function getLoggedInUser() {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
        return null;
    }

    try {
        return JSON.parse(userData);
    } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        return null;
    }
}

function updateAuthNavbar() {
    if (!authNavItem) {
        return;
    }

    const user = getLoggedInUser();

    if (!user) {
        authNavItem.innerHTML = `
            <a href="login.html">Login</a>
        `;

        return;
    }

    authNavItem.innerHTML = `
        <span class="user-name">
            Hi, ${user.name}
        </span>

        <button
            type="button"
            id="logout-btn"
            class="logout-btn"
        >
            Logout
        </button>
    `;

    const logoutButton = document.getElementById("logout-btn");

    logoutButton.addEventListener("click", logoutUser);
}

function logoutUser() {
    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );

    if (!confirmLogout) {
        return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    alert("Logout successful!");

    window.location.href = "login.html";
}

updateAuthNavbar();