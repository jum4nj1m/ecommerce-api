const Product = require('../models/Product');

// GET all products (Admin only)
module.exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET active products
module.exports.getActiveProducts = async (req, res) => {
    try {
        const products = await Product.find({ isActive: true });
        res.status(200).json(products);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET single product
module.exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(product);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ADD product
module.exports.addProduct = async (req, res) => {
    try {
        const { name, description, price } = req.body;

        const existingProduct = await Product.findOne({ name });

        if (existingProduct) {
            return res.status(400).json({
                error: "Product with this name already exists"
            });
        }

        const newProduct = new Product({
            name,
            description,
            price
        });

        await newProduct.save();

        res.status(201).json(newProduct);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// UPDATE product
module.exports.updateProduct = async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.productId,
            req.body,
            { new: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                error: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully"
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ARCHIVE product
module.exports.archiveProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.productId);

        if (!product) {
            return res.status(404).json({
                error: "Product not found"
            });
        }

        if (product.isActive === false) {
            return res.status(200).json({
                message: "Product already archived",
                archiveProduct: product
            });
        }

        product.isActive = false;
        const result = await product.save();

        res.status(200).json({
            success: true,
            message: "Product archived successfully",
            archiveProduct: result
        });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// ACTIVATE product
module.exports.activateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.productId);

        if (!product) {
            return res.status(404).json({
                error: "Product not found"
            });
        }

        if (product.isActive === true) {
            return res.status(200).json({
                message: "Product already active",
                activeProduct: product
            });
        }

        product.isActive = true;
        await product.save();

        res.status(200).json({
            success: true,
            message: "Product activated successfully"
        });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// SEARCH PRODUCT BY NAME
module.exports.searchByName = async (req, res) => {
    try {

        const { name } = req.body;

        const product = await Product.find({ 
            name: { $regex: name, $options: "i" }
        });

        res.status(200).json(product);

    } catch (err) {

        res.status(500).json({
            message: "Error finding product",
            error: err.message
        });

    }
};


// SEARCH PRODUCT BY PRICE RANGE
module.exports.searchByPrice = async (req, res) => {
    try {

        const { minPrice, maxPrice } = req.body;

        const products = await Product.find({
            price: { $gte: minPrice, $lte: maxPrice }
        });

        res.status(200).json(products);

    } catch (err) {

        res.status(500).json({
            message: "Error finding products",
            error: err.message
        });

    }
};