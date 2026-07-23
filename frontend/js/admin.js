const form = document.getElementById("product-form");
const submitBtn = document.getElementById("submit-btn");
const messageBox = document.getElementById("form-message");
const imageInput = document.getElementById("image");
const imagePreview = document.getElementById("image-preview");

const API_URL = "https://u-shop-backend.onrender.com/api/products";

const user = JSON.parse(localStorage.getItem("user"));
const token = localStorage.getItem("token") || user?.token;

let editId = null;
let currentImageUrl = "";

// ==========================
// Admin Access Check
// ==========================

if (!user || !token) {
    alert("Please login first.");
    window.location.href = "./login.html";
} else if (user.role !== "admin") {
    alert("Admin access required.");
    window.location.href = "./index.html";
}

// ==========================
// Show Message
// ==========================

function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.style.color =
        type === "error" ? "#dc2626" : "#16a34a";
}

// ==========================
// Image Preview
// ==========================

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];

    if (!file) {
        return;
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Only JPG, PNG and WEBP images are allowed.");
        imageInput.value = "";
        imagePreview.style.display = "none";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        alert("Image size must be less than 5MB.");
        imageInput.value = "";
        imagePreview.style.display = "none";
        return;
    }

    imagePreview.src = URL.createObjectURL(file);
    imagePreview.style.display = "block";
});

// ==========================
// Upload Image
// ==========================

async function uploadImage(file) {
    const formData = new FormData();

    formData.append("image", file);

    const response = await fetch(
        `${API_URL}/upload/image`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Image upload failed"
        );
    }

    return data.imageUrl;
}

// ==========================
// Add / Update Product
// ==========================

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    submitBtn.disabled = true;
    submitBtn.textContent =
        editId ? "Updating..." : "Uploading...";

    showMessage(
        editId
            ? "Updating product..."
            : "Uploading image..."
    );

    try {
        const selectedFile = imageInput.files[0];

        let imageUrl = currentImageUrl;

        if (selectedFile) {
            imageUrl = await uploadImage(selectedFile);
        }

        if (!imageUrl) {
            throw new Error(
                "Please select a product image"
            );
        }

        const product = {
            name: document
                .getElementById("name")
                .value.trim(),

            price: Number(
                document.getElementById("price").value
            ),

            image: imageUrl,

            description: document
                .getElementById("description")
                .value.trim()
        };

        const url = editId
            ? `${API_URL}/${editId}`
            : API_URL;

        const method = editId ? "PUT" : "POST";

        const response = await fetch(url, {
            method,

            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify(product)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Product save failed"
            );
        }

        showMessage(
            editId
                ? "✅ Product updated successfully"
                : "✅ Product added successfully"
        );

        resetForm();
        await loadProducts();

    } catch (error) {
        console.error(error);
        showMessage(error.message, "error");

    } finally {
        submitBtn.disabled = false;

        submitBtn.textContent =
            editId ? "Update Product" : "Add Product";
    }
});

// ==========================
// Load Products
// ==========================

async function loadProducts() {
    const list =
        document.getElementById("product-list");

    if (!list) {
        return;
    }

    list.innerHTML = "<p>Loading products...</p>";

    try {
        const response = await fetch(API_URL);
        const products = await response.json();

        if (!response.ok) {
            throw new Error(
                products.message ||
                "Failed to load products"
            );
        }

        list.innerHTML = "";

        if (!products.length) {
            list.innerHTML =
                "<p>No products found.</p>";
            return;
        }

        products.forEach((product) => {
            const card =
                document.createElement("div");

            card.className = "card";

            card.innerHTML = `
                <img
                    src="${product.image}"
                    alt="${escapeHtml(product.name)}"
                    width="150"
                    height="150"
                    style="object-fit: cover;"
                >

                <h3>
                    ${escapeHtml(product.name)}
                </h3>

                <p>
                    ৳${Number(product.price).toLocaleString()}
                </p>

                <p>
                    ${escapeHtml(product.description || "")}
                </p>

                <button class="edit-btn">
                    Edit
                </button>

                <button class="delete-btn">
                    Delete
                </button>
            `;

            card
                .querySelector(".edit-btn")
                .addEventListener("click", () => {
                    editProduct(product);
                });

            card
                .querySelector(".delete-btn")
                .addEventListener("click", () => {
                    deleteProduct(product._id);
                });

            list.appendChild(card);
        });

    } catch (error) {
        console.error(error);

        list.innerHTML = `
            <p style="color:red;">
                ${escapeHtml(error.message)}
            </p>
        `;
    }
}

// ==========================
// Edit Product
// ==========================

function editProduct(product) {
    editId = product._id;
    currentImageUrl = product.image || "";

    document.getElementById("name").value =
        product.name || "";

    document.getElementById("price").value =
        product.price || "";

    document.getElementById("description").value =
        product.description || "";

    imageInput.required = false;
    imageInput.value = "";

    if (currentImageUrl) {
        imagePreview.src = currentImageUrl;
        imagePreview.style.display = "block";
    }

    submitBtn.textContent = "Update Product";

    showMessage(
        "Edit mode: নতুন ছবি না দিলে আগের ছবিই থাকবে।"
    );

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ==========================
// Delete Product
// ==========================

async function deleteProduct(id) {
    const confirmed =
        confirm("Delete this product?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(
            `${API_URL}/${id}`,
            {
                method: "DELETE",

                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message ||
                "Product delete failed"
            );
        }

        alert("✅ Product deleted successfully");

        if (editId === id) {
            resetForm();
        }

        await loadProducts();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
}

// ==========================
// Reset Form
// ==========================

function resetForm() {
    form.reset();

    editId = null;
    currentImageUrl = "";

    imageInput.required = true;

    imagePreview.src = "";
    imagePreview.style.display = "none";

    submitBtn.textContent = "Add Product";
}

// ==========================
// Basic HTML Safety
// ==========================

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

// ==========================
// Start
// ==========================

loadProducts();