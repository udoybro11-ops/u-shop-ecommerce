function isUserLoggedIn() {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
        return false;
    }

    try {
        JSON.parse(userData);
        return true;
    } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        return false;
    }
}

// Protect checkout button on cart page
const proceedCheckoutButton =
    document.getElementById("proceed-checkout");

if (proceedCheckoutButton) {
    proceedCheckoutButton.addEventListener(
        "click",
        function (event) {

            if (!isUserLoggedIn()) {
                event.preventDefault();

                alert(
                    "Please login before proceeding to checkout."
                );

                window.location.href = "login.html";
            }
        }
    );
}

// Protect pages that require login
const isProtectedPage =
    document.body.dataset.protected === "true";

if (isProtectedPage && !isUserLoggedIn()) {
    alert("Please login to access the checkout page.");

    window.location.replace("login.html");
}