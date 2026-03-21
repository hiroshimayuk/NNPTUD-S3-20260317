const express = require('express');
const router = express.Router();
const inventorySchema = require('../schemas/inventories');

// - get all
router.get('/', async (req, res) => {
    try {
        const inventories = await inventorySchema.find().populate('product');
        res.send(inventories);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// - get inventory by ID (có join với product)
router.get('/:id', async (req, res) => {
    try {
        const inventory = await inventorySchema.findById(req.params.id).populate('product');
        if (!inventory) {
            return res.status(404).send({ message: "Inventory not found" });
        }
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// - Add_stock ( {product, quantity} - POST tăng stock tương ứng với quantity)
router.post('/add_stock', async (req, res) => {
    try {
        const { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }
        
        const inventory = await inventorySchema.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory for this product not found" });
        }

        inventory.stock += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// - Remove_stock ( {product, quantity} - POST giảm stock tương ứng với quantity)
router.post('/remove_stock', async (req, res) => {
    try {
        const { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        const inventory = await inventorySchema.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory for this product not found" });
        }

        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "Not enough stock" });
        }

        inventory.stock -= quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// - reservation : post (  {product, quantity} - POST giảm stock và tăng reserved tương ứng với quantity)
router.post('/reservation', async (req, res) => {
    try {
        const { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        const inventory = await inventorySchema.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory for this product not found" });
        }

        if (inventory.stock < quantity) {
            return res.status(400).send({ message: "Not enough stock for reservation" });
        }

        inventory.stock -= quantity;
        inventory.reserved += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// - sold : post (  {product, quantity} - POST giảm reservation và tăng soldCount tương ứng với quantity)
router.post('/sold', async (req, res) => {
    try {
        const { product, quantity } = req.body;
        if (!product || quantity == null || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        const inventory = await inventorySchema.findOne({ product: product });
        if (!inventory) {
            return res.status(404).send({ message: "Inventory for this product not found" });
        }

        if (inventory.reserved < quantity) {
            return res.status(400).send({ message: "Not enough reserved stock to sell" });
        }

        inventory.reserved -= quantity;
        inventory.soldCount += quantity;
        await inventory.save();
        res.send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;
