// ==========================
// Cart Elements
// ==========================

const cartItemsContainer = document.getElementById("cart-items");
const totalElement = document.getElementById("total");
const clearCartButton = document.getElementById("clearCart");
const cartCountElement = document.getElementById("cart-count");

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ==========================
// Prepare Cart Data
// ==========================

cart = cart.map((item) => {

    return {
        ...item,
        quantity: item.quantity || 1
    };

});

saveCart();

// ==========================
// Save Cart
// ==========================

function saveCart() {

    localStorage.setItem("cart", JSON.stringify(cart));

}

// ==========================
// Update Cart Counter
// ==========================

function updateCartCount() {

    const totalQuantity = cart.reduce((sum, item) => {

        return sum + item.quantity;

    }, 0);

    if (cartCountElement) {

        cartCountElement.innerText = totalQuantity;

    }

}

// ==========================
// Get Product Price
// ==========================

function getProductPrice(price) {

    if (typeof price === "number") {

        return price;

    }

    return Number(String(price).replace("$", "")) || 0;

}

// ==========================
// Load Cart
// ==========================

function loadCart() {

    cartItemsContainer.innerHTML = "";

    if (cart.length === 0) {

        cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <h3>Your Cart Is Empty</h3>
                <p>Add some products before checkout.</p>
                <a href="products.html" class="btn">
                    Continue Shopping
                </a>
            </div>
        `;

        totalElement.innerText = "Total: $0";

        clearCartButton.disabled = true;

        updateCartCount();

        return;

    }

    clearCartButton.disabled = false;

    let total = 0;

    cart.forEach((item, index) => {

        const price = getProductPrice(item.price);
        const itemTotal = price * item.quantity;

        total += itemTotal;

        const card = document.createElement("div");

        card.className = "card cart-card";

        card.innerHTML = `
            <img
                src="${item.image}"
                alt="${item.name}"
                class="cart-product-image"
            >

            <div class="cart-product-info">

                <h3>${item.name}</h3>

                <p class="cart-price">
                    Price: $${price.toFixed(2)}
                </p>

                <div class="quantity-controls">

                    <button
                        type="button"
                        class="quantity-btn"
                        onclick="decreaseQuantity(${index})"
                    >
                        −
                    </button>

                    <span class="quantity-number">
                        ${item.quantity}
                    </span>

                    <button
                        type="button"
                        class="quantity-btn"
                        onclick="increaseQuantity(${index})"
                    >
                        +
                    </button>

                </div>

                <p class="item-total">
                    Subtotal: $${itemTotal.toFixed(2)}
                </p>

                <button
                    type="button"
                    class="remove-btn"
                    onclick="removeItem(${index})"
                >
                    Remove
                </button>

            </div>
        `;

        cartItemsContainer.appendChild(card);

    });

    totalElement.innerText = `Total: $${total.toFixed(2)}`;

    updateCartCount();

}

// ==========================
// Increase Quantity
// ==========================

function increaseQuantity(index) {

    cart[index].quantity += 1;

    saveCart();

    loadCart();

}

// ==========================
// Decrease Quantity
// ==========================

function decreaseQuantity(index) {

    if (cart[index].quantity > 1) {

        cart[index].quantity -= 1;

    } else {

        cart.splice(index, 1);

    }

    saveCart();

    loadCart();

}

// ==========================
// Remove Product
// ==========================

function removeItem(index) {

    cart.splice(index, 1);

    saveCart();

    loadCart();

}

// ==========================
// Clear Cart
// ==========================

clearCartButton.addEventListener("click", () => {

    const confirmClear = confirm(
        "Are you sure you want to clear the cart?"
    );

    if (!confirmClear) return;

    cart = [];

    saveCart();

    loadCart();

});

// ==========================
// Start
// ==========================

loadCart();