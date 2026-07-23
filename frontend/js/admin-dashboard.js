const API_URL =
    "https://u-shop-backend.onrender.com/api/dashboard/stats";

const user =
    JSON.parse(localStorage.getItem("user"));

const token =
    localStorage.getItem("token") ||
    user?.token;

const messageBox =
    document.getElementById("dashboard-message");

const recentOrdersTable =
    document.getElementById("recent-orders-table");

const recentOrdersBody =
    document.getElementById("recent-orders-body");

// Admin access check
if (!user || !token) {
    alert("Please login first.");
    window.location.href = "./login.html";
} else if (user.role !== "admin") {
    alert("Admin access required.");
    window.location.href = "./index.html";
}

// Show admin name
document.getElementById("welcome-text").textContent =
    `Welcome, ${user?.name || "Admin"}`;

// Logout
document
    .getElementById("logout-btn")
    .addEventListener("click", () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");

        window.location.href = "./login.html";
    });

// Format money
function formatMoney(amount) {
    return `৳${Number(amount || 0).toLocaleString()}`;
}

// Format date
function formatDate(dateValue) {
    if (!dateValue) {
        return "N/A";
    }

    return new Date(dateValue).toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}

// Load dashboard
async function loadDashboard() {
    try {
        const response = await fetch(API_URL, {
            method: "GET",

            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Failed to load dashboard"
            );
        }

        const stats = data.stats || {};

        document.getElementById(
            "total-users"
        ).textContent = stats.totalUsers || 0;

        document.getElementById(
            "total-products"
        ).textContent = stats.totalProducts || 0;

        document.getElementById(
            "total-orders"
        ).textContent = stats.totalOrders || 0;

        document.getElementById(
            "pending-orders"
        ).textContent = stats.pendingOrders || 0;

        document.getElementById(
            "total-revenue"
        ).textContent = formatMoney(
            stats.totalRevenue
        );

        displayRecentOrders(
            data.recentOrders || []
        );

    } catch (error) {
        console.error(error);

        messageBox.className = "error-message";
        messageBox.textContent = error.message;
    }
}

// Display recent orders
function displayRecentOrders(orders) {
    recentOrdersBody.innerHTML = "";

    if (!orders.length) {
        messageBox.style.display = "block";
        messageBox.className = "loading";
        messageBox.textContent =
            "No recent orders found.";

        recentOrdersTable.style.display = "none";
        return;
    }

    orders.forEach((order) => {
        const row = document.createElement("tr");

        const customerName =
            order.user?.name ||
            order.shippingInfo?.fullName ||
            "Unknown";

        const customerEmail =
            order.user?.email ||
            order.shippingInfo?.email ||
            "N/A";

        row.innerHTML = `
            <td>${customerName}</td>

            <td>${customerEmail}</td>

            <td>
                ${formatMoney(order.totalPrice)}
            </td>

            <td class="status">
                ${order.orderStatus || "Pending"}
            </td>

            <td>
                ${formatDate(order.createdAt)}
            </td>
        `;

        recentOrdersBody.appendChild(row);
    });

    messageBox.style.display = "none";
    recentOrdersTable.style.display = "table";
}

loadDashboard();