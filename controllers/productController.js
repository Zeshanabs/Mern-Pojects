import Product from '../models/productModel.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinary.js';

/**
 * Fetch products matching search and/or category filters.
 * Route: GET /api/products
 */
export const getProducts = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? {
          $or: [
            { name: { $regex: req.query.keyword, $options: 'i' } },
            { category: { $regex: req.query.keyword, $options: 'i' } },
          ],
        }
      : {};

    const category = req.query.category ? { category: req.query.category } : {};

    const products = await Product.find({ ...keyword, ...category }).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    console.error(`Error fetching products: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Fetch a single product by ID.
 * Route: GET /api/products/:id
 */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.status(200).json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error(`Error fetching product by ID: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Create a new product with image uploads to Cloudinary (Admin only).
 * Route: POST /api/products
 */
export const createProduct = async (req, res) => {
  const { name, description, price, category, stock } = req.body;

  if (!name || !description || !price || !category || !stock) {
    return res.status(400).json({ message: 'All text details (name, description, price, category, stock) are required' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'A product image file is required' });
  }

  try {
    // Upload local temp file from multer to Cloudinary
    const cloudinaryData = await uploadToCloudinary(req.file.path);

    const product = new Product({
      name,
      description,
      price: Number(price),
      category,
      stock: Number(stock),
      imageUrl: cloudinaryData.secure_url,
      cloudinaryId: cloudinaryData.public_id,
      createdBy: req.user._id,
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error(`Error creating product: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update an existing product (Admin only).
 * Route: PUT /api/products/:id
 */
export const updateProduct = async (req, res) => {
  const { name, description, price, category, stock } = req.body;

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.name = name || product.name;
      product.description = description || product.description;
      product.price = price !== undefined ? Number(price) : product.price;
      product.category = category || product.category;
      product.stock = stock !== undefined ? Number(stock) : product.stock;

      // Handle optional new image upload
      if (req.file) {
        // Delete old asset from Cloudinary
        if (product.cloudinaryId) {
          try {
            await deleteFromCloudinary(product.cloudinaryId);
          } catch (delErr) {
            console.warn(`Failed to delete old image ${product.cloudinaryId} from Cloudinary: ${delErr.message}`);
          }
        }
        
        // Upload new image
        const cloudinaryData = await uploadToCloudinary(req.file.path);
        product.imageUrl = cloudinaryData.secure_url;
        product.cloudinaryId = cloudinaryData.public_id;
      }

      const updatedProduct = await product.save();
      res.status(200).json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error(`Error updating product: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Delete a product and its associated Cloudinary asset (Admin only).
 * Route: DELETE /api/products/:id
 */
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      // Delete image asset from Cloudinary
      if (product.cloudinaryId) {
        try {
          await deleteFromCloudinary(product.cloudinaryId);
        } catch (delErr) {
          console.warn(`Failed to delete Cloudinary asset ${product.cloudinaryId} for deleted product: ${delErr.message}`);
        }
      }
      
      await Product.deleteOne({ _id: product._id });
      res.status(200).json({ message: 'Product and associated Cloudinary assets removed successfully' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error(`Error deleting product: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};
