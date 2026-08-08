import productModel from "../models/product.model.js";
import { uploadFile } from "../services/storage.service.js";


export async function createProduct(req, res) {
    try {
        const { title, description, priceAmount, priceCurrency } = req.body;
        const seller = req.user;

        const files = req.files || [];
        let images = [];

        if (files.length > 0) {
            images = await Promise.all(files.map(async (file) => {
                return await uploadFile({
                    buffer: file.buffer,
                    fileName: file.originalname
                });
            }));
        } else {
            images = [{
                url: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800",
                fileId: "placeholder_1"
            }];
        }

        const product = await productModel.create({
            title,
            description,
            price: {
                amount: Number(priceAmount),
                currency: priceCurrency || "INR"
            },
            images,
            seller: seller._id
        });

        return res.status(201).json({
            message: "Product created successfully",
            success: true,
            product
        });
    } catch (error) {
        console.error("Create Product Error:", error);
        return res.status(500).json({
            message: error.message || "Failed to create product",
            success: false
        });
    }
}

export async function getSellerProducts(req, res) {
    const seller = req.user;

    const products = await productModel.find({ seller: seller._id });


    res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })
}

export async function getAllProducts(req, res) {
    const products = await productModel.find()

    return res.status(200).json({
        message: "Products fetched successfully",
        success: true,
        products
    })
}

export async function getProductDetails(req, res) {
    const { id } = req.params;

    const product = await productModel.findById(id)

    if (!product) {
        return res.status(404).json({
            message: "Product not found",
            success: false
        })
    }

    return res.status(200).json({
        message: "Product details fetched successfully",
        success: true,
        product
    })
}


export async function addProductVariant(req, res) {
    try {
        const productId = req.params.productId;

        const product = await productModel.findOne({
            _id: productId,
            seller: req.user._id
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
                success: false
            });
        }

        const files = req.files || [];
        const images = [];
        if (files.length > 0) {
            const uploadedImages = await Promise.all(files.map(async (file) => {
                return await uploadFile({
                    buffer: file.buffer,
                    fileName: file.originalname
                });
            }));
            images.push(...uploadedImages);
        }

        const price = req.body.priceAmount;
        const stock = req.body.stock;
        const attributes = JSON.parse(req.body.attributes || "{}");

        product.variants.push({
            images,
            price: {
                amount: Number(price) || product.price.amount,
                currency: req.body.priceCurrency || product.price.currency
            },
            stock,
            attributes
        });

        await product.save();

        return res.status(200).json({
            message: "Product variant added successfully",
            success: true,
            product
        });
    } catch (error) {
        console.error("Add Product Variant Error:", error);
        return res.status(500).json({
            message: error.message || "Failed to add product variant",
            success: false
        });
    }
}