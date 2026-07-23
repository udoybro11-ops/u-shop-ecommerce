// ==========================
// My Orders JavaScript
// ==========================

const ordersContainer = document.getElementById("ordersContainer");

// ==========================
// Format Date
// ==========================

function formatOrderDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

// ==========================
// Format Price
// ==========================

function formatPrice(price) {
    return Number(price || 0).toFixed(2);
}

// ==========================
// Get Total Quantity
// ==========================

function getTotalQuantity(items = []) {
    return items.reduce((total, item) => {
        return total + (Number(item.quantity) || 1);
    }, 0);
}

// ==========================
// Get Status Class
// ==========================

function getStatusClass(status) {
    const normalizedStatus = String(status || "")
        .toLowerCase()
        .replace(/\s+/g, "-");

    return `status-${normalizedStatus}`;
}

// ==========================
// Load My Orders
// ==========================

async function loadMyOrders() {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login to view your orders.");

        window.location.href = "login.html";

        return;
    }

    try {
        ordersContainer.innerHTML = `
            <p class="orders-message">
                Loading orders...
            </p>
        `;

        const response = await fetch(
            "https://u-shop-backend.onrender.com/api/orders/myorders",
            {
                method: "GET",

                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                alert(
                    data.message ||
                    "Your session has expired. Please login again."
                );

                window.location.href = "login.html";

                return;
            }

            throw new Error(
                data.message || "Failed to load orders"
            );
        }

        const orders = data.orders || [];

        if (orders.length === 0) {
            ordersContainer.innerHTML = `
                <div class="empty-orders">
                    <h3>No Orders Found</h3>

                    <p>
                        You have not placed any orders yet.
                    </p>

                    <a href="products.html" class="btn">
                        Start Shopping
                    </a>
                </div>
            `;

            return;
        }

        ordersContainer.innerHTML = "";

        orders.forEach((order) => {
            const orderCard = document.createElement("div");

            orderCard.className = "order-card";

            const itemCount = getTotalQuantity(order.items);

            orderCard.innerHTML = `
                <div class="order-card-header">

                    <div>
                        <p class="order-label">
                            Order ID
                        </p>

                        <h3>
                            #${order._id}
                        </h3>
                    </div>

                    <span
                        class="order-status ${getStatusClass(
                            order.orderStatus
                        )}"
                    >
                        ${order.orderStatus || "Pending"}
                    </span>

                </div>

                <div class="order-card-body">

                    <div class="order-info-box">
                        <span>Order Date</span>

                        <strong>
                            ${formatOrderDate(order.createdAt)}
                        </strong>
                    </div>

                    <div class="order-info-box">
                        <span>Total Products</span>

                        <strong>
                            ${itemCount}
                        </strong>
                    </div>

                    <div class="order-info-box">
                        <span>Payment Method</span>

                        <strong>
                            ${order.paymentMethod || "Not available"}
                        </strong>
                    </div>

                    <div class="order-info-box">
                        <span>Total Price</span>

                        <strong>
                            $${formatPrice(order.totalPrice)}
                        </strong>
                    </div>

                </div>

                <div class="order-products">

                    <h4>Products</h4>

                    ${order.items.map((item) => `
                        <div class="my-order-product">

                            <img
                                src="${item.image || ""}"
                                alt="${item.name || "Product"}"
                            >

                            <div class="my-order-product-details">
                                <h5>
                                    ${item.name || "Unnamed Product"}
                                </h5>

                                <p>
                                    $${formatPrice(item.price)}
                                    ×
                                    ${item.quantity || 1}
                                </p>
                            </div>

                            <strong>
                                $${formatPrice(
                                    Number(item.price || 0) *
                                    Number(item.quantity || 1)
                                )}
                            </strong>

                        </div>
                    `).join("")}

                </div>
            `;

            ordersContainer.appendChild(orderCard);
        });

    } catch (error) {
        console.error("Load orders error:", error);

        ordersContainer.innerHTML = `
            <div class="orders-error">
                <h3>Failed To Load Orders</h3>

                <p>
                    ${error.message}
                </p>

                <button
                    type="button"
                    class="btn"
                    id="retryOrders"
                >
                    Try Again
                </button>
            </div>
        `;

        const retryButton =
            document.getElementById("retryOrders");

        if (retryButton) {
            retryButton.addEventListener(
                "click",
                loadMyOrders
            );
        }
    }
}

// ==========================
// Start
// ==========================

if (ordersContainer) {
    loadMyOrders();
}