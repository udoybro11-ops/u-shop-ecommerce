const express = require("express");
const router = express.Router();

const {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const upload = require("../middleware/upload");

// Get all products
router.get("/", getProducts);

// Upload product image
router.post(
    "/upload/image",
    protect,
    adminOnly,
    upload.single("image"),
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({
                message: "No image uploaded"
            });
        }

        res.status(200).json({
            success: true,
            message: "Image uploaded successfully",
            imageUrl: req.file.path,
            publicId: req.file.filename
        });
    }
);

// Create product
router.post(
    "/",
    protect,
    adminOnly,
    createProduct
);

// Update product
router.put(
    "/:id",
    protect,
    adminOnly,
    updateProduct
);

// Delete product
router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteProduct
);

module.exports = router;