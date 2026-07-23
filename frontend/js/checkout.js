// ==========================
// Checkout JavaScript
// ==========================

let cart = JSON.parse(localStorage.getItem("cart")) || [];

const orderItems = document.getElementById("orderItems");
const grandTotal = document.getElementById("grandTotal");
const checkoutForm = document.getElementById("checkoutForm");
const placeOrderButton = document.getElementById("placeOrderButton");

// ==========================
// Get Product Price
// ==========================

function getProductPrice(price) {
    if (typeof price === "number") {
        return price;
    }

    return Number(
        String(price)
            .replace("$", "")
            .replace(",", "")
            .trim()
    ) || 0;
}

// ==========================
// Calculate Cart Total
// ==========================

function calculateTotal() {
    return cart.reduce((total, item) => {
        const price = getProductPrice(item.price);
        const quantity = Number(item.quantity) || 1;

        return total + price * quantity;
    }, 0);
}

// ==========================
// Load Logged-In User
// ==========================

function getLoggedInUser() {
    const userData = localStorage.getItem("user");

    if (!userData) {
        return null;
    }

    try {
        return JSON.parse(userData);
    } catch (error) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");

        return null;
    }
}

// ==========================
// Fill User Information
// ==========================

function fillUserInformation() {
    const user = getLoggedInUser();

    if (!user || !checkoutForm) {
        return;
    }

    const nameInput = checkoutForm.querySelector('[name="name"]');
    const emailInput = checkoutForm.querySelector('[name="email"]');

    if (nameInput && !nameInput.value) {
        nameInput.value = user.name || "";
    }

    if (emailInput && !emailInput.value) {
        emailInput.value = user.email || "";
    }
}

// ==========================
// Load Order Summary
// ==========================

function loadOrder() {
    if (!orderItems || !grandTotal) {
        return;
    }

    orderItems.innerHTML = "";

    if (cart.length === 0) {
        orderItems.innerHTML = `
            <div class="empty-order">
                <p>Your cart is empty.</p>

                <a href="products.html" class="btn">
                    Continue Shopping
                </a>
            </div>
        `;

        grandTotal.innerText = "Grand Total: $0.00";

        if (placeOrderButton) {
            placeOrderButton.disabled = true;
        }

        return;
    }

    if (placeOrderButton) {
        placeOrderButton.disabled = false;
    }

    cart.forEach((item) => {
        const price = getProductPrice(item.price);
        const quantity = Number(item.quantity) || 1;
        const subtotal = price * quantity;

        const div = document.createElement("div");

        div.className = "order-item";

        div.innerHTML = `
            <div class="order-product-info">

                <img
                    src="${item.image || ""}"
                    alt="${item.name || "Product"}"
                    class="order-product-image"
                >

                <div>
                    <h4>${item.name || "Unnamed Product"}</h4>

                    <p>
                        $${price.toFixed(2)} × ${quantity}
                    </p>
                </div>

            </div>

            <span class="order-subtotal">
                $${subtotal.toFixed(2)}
            </span>
        `;

        orderItems.appendChild(div);
    });

    const total = calculateTotal();

    grandTotal.innerText = `Grand Total: $${total.toFixed(2)}`;
}

// ==========================
// Create Order Items
// ==========================

function createOrderItems() {
    return cart.map((item) => ({
        productId: item._id || item.id || null,
        name: item.name,
        image: item.image || "",
        price: getProductPrice(item.price),
        quantity: Number(item.quantity) || 1
    }));
}

// ==========================
// Place Order
// ==========================

if (checkoutForm) {
    checkoutForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login before placing an order.");

            window.location.href = "login.html";

            return;
        }

        if (cart.length === 0) {
            alert("Your cart is empty!");

            return;
        }

        const formData = new FormData(checkoutForm);

        const shippingInfo = {
            name: formData.get("name")?.trim(),
            email: formData.get("email")?.trim(),
            phone: formData.get("phone")?.trim(),
            country: formData.get("country")?.trim(),
            city: formData.get("city")?.trim(),
            zipCode: formData.get("zipCode")?.trim(),
            address: formData.get("address")?.trim()
        };

        const paymentMethod = formData.get("payment");

        const hasEmptyField = Object.values(shippingInfo).some(
            (value) => !value
        );

        if (hasEmptyField || !paymentMethod) {
            alert("Please fill in all required fields.");

            return;
        }

        const confirmOrder = confirm(
            "Are you sure you want to place this order?"
        );

        if (!confirmOrder) {
            return;
        }

        const orderData = {
            items: createOrderItems(),
            shippingInfo,
            paymentMethod,
            totalPrice: calculateTotal()
        };

        try {
            if (placeOrderButton) {
                placeOrderButton.disabled = true;
                placeOrderButton.innerText = "Placing Order...";
            }

            const response = await fetch(
                "https://u-shop-backend.onrender.com/api/orders",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify(orderData)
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
                    data.message || "Failed to place order"
                );
            }

            alert("🎉 Order Placed Successfully!");

            cart = [];

            localStorage.removeItem("cart");

            checkoutForm.reset();

            window.location.href = "index.html";

        } catch (error) {
            console.error("Place order error:", error);

            alert(
                error.message ||
                "Something went wrong while placing the order."
            );

        } finally {
            if (placeOrderButton) {
                placeOrderButton.disabled = false;
                placeOrderButton.innerText = "Place Order";
            }
        }
    });
}

// ==========================
// Start
// ==========================

fillUserInformation();
loadOrder();