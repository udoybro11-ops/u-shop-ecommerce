// ==========================
// Admin Orders JavaScript
// ==========================

const ordersContainer = document.getElementById("ordersContainer");

// ==========================
// Admin Access Check
// ==========================

function getAdminUser() {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
        return null;
    }

    try {
        const user = JSON.parse(userData);

        if (user.role !== "admin") {
            return null;
        }

        return {
            token,
            user
        };
    } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        return null;
    }
}

// ==========================
// Format Date
// ==========================

function formatOrderDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

// ==========================
// Format Price
// ==========================

function formatPrice(price) {
    return Number(price || 0).toFixed(2);
}

// ==========================
// Total Product Quantity
// ==========================

function getTotalQuantity(items = []) {
    return items.reduce((total, item) => {
        return total + (Number(item.quantity) || 1);
    }, 0);
}

// ==========================
// Status Options
// ==========================

function createStatusOptions(currentStatus) {
    const statuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
    ];

    return statuses.map((status) => {
        const selected =
            status === currentStatus ? "selected" : "";

        return `
            <option value="${status}" ${selected}>
                ${status}
            </option>
        `;
    }).join("");
}

// ==========================
// Load All Orders
// ==========================

async function loadAdminOrders() {
    const adminData = getAdminUser();

    if (!adminData) {
        alert("Admin access required.");

        window.location.href = "login.html";

        return;
    }

    try {
        ordersContainer.innerHTML = `
            <p class="orders-message">
                Loading all orders...
            </p>
        `;

        const response = await fetch(
            "https://u-shop-backend.onrender.com/api/orders",
            {
                method: "GET",

                headers: {
                    Authorization: `Bearer ${adminData.token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            if (
                response.status === 401 ||
                response.status === 403
            ) {
                throw new Error(
                    data.message || "Admin access denied"
                );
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
                        Customers have not placed any orders yet.
                    </p>
                </div>
            `;

            return;
        }

        ordersContainer.innerHTML = "";

        orders.forEach((order) => {
            const orderCard = document.createElement("div");

            orderCard.className = "admin-order-card";

            const customerName =
                order.user?.name ||
                order.shippingInfo?.name ||
                "Unknown Customer";

            const customerEmail =
                order.user?.email ||
                order.shippingInfo?.email ||
                "No Email";

            const totalQuantity =
                getTotalQuantity(order.items);

            orderCard.innerHTML = `
                <div class="admin-order-header">

                    <div>
                        <p class="order-label">
                            Order ID
                        </p>

                        <h3>
                            #${order._id}
                        </h3>
                    </div>

                    <span class="admin-order-status">
                        ${order.orderStatus || "Pending"}
                    </span>

                </div>

                <div class="admin-order-grid">

                    <div class="order-info-box">
                        <span>Customer</span>

                        <strong>
                            ${customerName}
                        </strong>
                    </div>

                    <div class="order-info-box">
                        <span>Email</span>

                        <strong>
                            ${customerEmail}
                        </strong>
                    </div>

                    <div class="order-info-box">
                        <span>Order Date</span>

                        <strong>
                            ${formatOrderDate(order.createdAt)}
                        </strong>
                    </div>

                    <div class="order-info-box">
                        <span>Total Quantity</span>

                        <strong>
                            ${totalQuantity}
                        </strong>
                    </div>

                    <div class="order-info-box">
                        <span>Payment</span>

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

                <div class="admin-shipping-info">

                    <h4>Shipping Information</h4>

                    <p>
                        <strong>Phone:</strong>
                        ${order.shippingInfo?.phone || "N/A"}
                    </p>

                    <p>
                        <strong>Address:</strong>
                        ${order.shippingInfo?.address || "N/A"},
                        ${order.shippingInfo?.city || ""},
                        ${order.shippingInfo?.country || ""}
                        ${order.shippingInfo?.zipCode || ""}
                    </p>

                </div>

                <div class="order-products">

                    <h4>Products</h4>

                    ${(order.items || []).map((item) => `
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

                <div class="admin-order-actions">

                    <select
                        id="status-${order._id}"
                        class="order-status-select"
                    >
                        ${createStatusOptions(
                            order.orderStatus || "Pending"
                        )}
                    </select>

                    <button
                        type="button"
                        class="update-order-btn"
                        onclick="updateOrderStatus('${order._id}')"
                    >
                        Update Status
                    </button>

                    <button
                        type="button"
                        class="delete-order-btn"
                        onclick="deleteOrder('${order._id}')"
                    >
                        Delete Order
                    </button>

                </div>
            `;

            ordersContainer.appendChild(orderCard);
        });

    } catch (error) {
        console.error("Admin orders error:", error);

        ordersContainer.innerHTML = `
            <div class="orders-error">

                <h3>Failed To Load Orders</h3>

                <p>
                    ${error.message}
                </p>

                <button
                    type="button"
                    id="retryAdminOrders"
                    class="btn"
                >
                    Try Again
                </button>

            </div>
        `;

        const retryButton =
            document.getElementById("retryAdminOrders");

        if (retryButton) {
            retryButton.addEventListener(
                "click",
                loadAdminOrders
            );
        }
    }
}

// ==========================
// Update Order Status
// ==========================

async function updateOrderStatus(orderId) {
    const adminData = getAdminUser();

    if (!adminData) {
        alert("Admin access required.");
        return;
    }

    const statusSelect =
        document.getElementById(`status-${orderId}`);

    if (!statusSelect) {
        return;
    }

    const orderStatus = statusSelect.value;

    const confirmed = confirm(
        `Change order status to "${orderStatus}"?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `https://u-shop-backend.onrender.com/api/orders/${orderId}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminData.token}`
                },

                body: JSON.stringify({
                    orderStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to update status"
            );
        }

        alert("Order status updated successfully.");

        loadAdminOrders();

    } catch (error) {
        console.error("Update status error:", error);

        alert(error.message);
    }
}

// ==========================
// Delete Order
// ==========================

async function deleteOrder(orderId) {
    const adminData = getAdminUser();

    if (!adminData) {
        alert("Admin access required.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this order?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `https://u-shop-backend.onrender.com/api/orders/${orderId}`,
            {
                method: "DELETE",

                headers: {
                    Authorization: `Bearer ${adminData.token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Failed to delete order"
            );
        }

        alert("Order deleted successfully.");

        loadAdminOrders();

    } catch (error) {
        console.error("Delete order error:", error);

        alert(error.message);
    }
}

// ==========================
// Start
// ==========================

if (ordersContainer) {
    loadAdminOrders();
}