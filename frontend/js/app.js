const API_URL = "https://u-shop-backend.onrender.com";

// ==========================
// Cart Counter
// ==========================

function updateCartCount() {
    const savedCart =
        JSON.parse(localStorage.getItem("cart")) || [];

    const count =
        document.getElementById("cart-count");

    if (count) {
        const totalQuantity = savedCart.reduce(
            (total, item) =>
                total + (Number(item.quantity) || 1),
            0
        );

        count.innerText = totalQuantity;
    }
}

updateCartCount();

// ==========================
// Notification
// ==========================

function showNotification(message) {
    const notification =
        document.createElement("div");

    notification.className = "notification";
    notification.innerText = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add("show");
    }, 100);

    setTimeout(() => {
        notification.classList.remove("show");

        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 2000);
}

// ==========================
// Hero Button
// ==========================

const shopBtn =
    document.querySelector(".hero .btn");

if (shopBtn) {
    shopBtn.addEventListener("click", () => {
        console.log("Opening Products Page...");
    });
}

// ==========================
// Product Search
// ==========================

const search =
    document.getElementById("search");

if (search) {
    search.addEventListener("keyup", () => {
        const value =
            search.value.toLowerCase().trim();

        const cards =
            document.querySelectorAll(".card");

        cards.forEach((card) => {
            const titleElement =
                card.querySelector("h3");

            if (!titleElement) {
                return;
            }

            const title =
                titleElement.innerText.toLowerCase();

            card.style.display =
                title.includes(value)
                    ? "block"
                    : "none";
        });
    });
}

// ==========================
// Add To Cart
// ==========================

async function addToCart(id) {
    try {
        const response = await fetch(
            `${API_URL}/api/products`
        );

        if (!response.ok) {
            throw new Error(
                "Failed to load product"
            );
        }

        const products =
            await response.json();

        const product = products.find(
            (item) => item._id === id
        );

        if (!product) {
            showNotification(
                "Product not found"
            );
            return;
        }

        const savedCart =
            JSON.parse(
                localStorage.getItem("cart")
            ) || [];

        const existingProduct =
            savedCart.find(
                (item) =>
                    item._id === product._id
            );

        if (existingProduct) {
            existingProduct.quantity =
                (Number(
                    existingProduct.quantity
                ) || 1) + 1;
        } else {
            savedCart.push({
                ...product,
                quantity: 1
            });
        }

        localStorage.setItem(
            "cart",
            JSON.stringify(savedCart)
        );

        updateCartCount();

        showNotification(
            `${product.name} Added To Cart`
        );

    } catch (error) {
        console.error(
            "Add to cart error:",
            error
        );

        showNotification(
            "Failed to add product"
        );
    }
}

// ==========================
// Load Products From Backend
// ==========================

async function loadProducts() {
    const container =
        document.getElementById(
            "product-container"
        );

    if (!container) {
        return;
    }

    try {
        container.innerHTML =
            "<p>Loading products...</p>";

        const response = await fetch(
            `${API_URL}/api/products`
        );

        if (!response.ok) {
            throw new Error(
                "Failed to load products"
            );
        }

        const products =
            await response.json();

        container.innerHTML = "";

        if (!products.length) {
            container.innerHTML =
                "<p>No products found.</p>";
            return;
        }

        products.forEach((product) => {
            container.innerHTML += `
                <div class="card">
                    <img
                        src="${product.image}"
                        alt="${product.name}"
                    >

                    <h3>${product.name}</h3>

                    <p>৳${product.price}</p>

                    <button
                        type="button"
                        onclick="addToCart('${product._id}')"
                    >
                        Add To Cart
                    </button>
                </div>
            `;
        });

    } catch (error) {
        console.error(
            "Load products error:",
            error
        );

        container.innerHTML = `
            <p>
                Failed to load products.
            </p>
        `;
    }
}

loadProducts();