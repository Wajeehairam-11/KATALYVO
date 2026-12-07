const Product = require("../models/Product");
const mongoose = require("mongoose");

// 1. Create Product
const createProduct = async (req, res) => {
  try {
    console.log("Backend Request Body:", req.body);
    const product = await Product.create({
  ...req.body,
  user: req.user._id,
});

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Get All Products with Search, Filter, Sort and Pagination
const getAllProducts = async (req, res) => {
  try {
    // Search
    const { keyword, category, minPrice, maxPrice, sortBy, order, page, limit } =
      req.query;

    let query = { user: req.user._id };

    // Search by product name or category
    if (keyword) {
      query.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { category: { $regex: keyword, $options: "i" } },
      ];
    }

    // Filter by category
    if (category) {
      query.category = { $regex: `^${category}$`, $options: "i" };
    }

    // Filter by price range
if (minPrice !== undefined || maxPrice !== undefined) {
  const min = Number(minPrice);
  const max = Number(maxPrice);

  if (
    (minPrice !== undefined && (!Number.isFinite(min) || min < 0)) ||
    (maxPrice !== undefined && (!Number.isFinite(max) || max < 0))
  ) {
    return res.status(400).json({
      success: false,
      message: "Price must be a valid non-negative number.",
    });
  }

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    min > max
  ) {
    return res.status(400).json({
      success: false,
      message: "Minimum price cannot be greater than maximum price.",
    });
  }

  query.price = {};

  if (minPrice !== undefined) query.price.$gte = min;
  if (maxPrice !== undefined) query.price.$lte = max;
}

    // Filter by stock availability
const { inStock } = req.query;

if (inStock !== undefined) {
  if (!["true", "false"].includes(inStock)) {
    return res.status(400).json({
      success: false,
      message: "Invalid stock filter. Use 'true' or 'false'.",
    });
  }

  if (inStock === "true") {
    query.stock = { $gt: 0 };
  } else {
    query.stock = 0;
  }
}

// Sorting
const allowedSortFields = ["name", "price", "stock", "createdAt"];

const sortField = allowedSortFields.includes(sortBy)
  ? sortBy
  : "createdAt";

const sortOrder = order === "desc" ? -1 : 1;

if (order && !["asc", "desc"].includes(order)) {
  return res.status(400).json({
    success: false,
    message: "Invalid sort order. Use 'asc' or 'desc'.",
  });
}
   
     // Pagination
const currentPage = page === undefined ? 1 : Number(page);
const itemsPerPage = limit === undefined ? 10 : Number(limit);

if (
  !Number.isInteger(currentPage) ||
  !Number.isInteger(itemsPerPage) ||
  currentPage < 1 ||
  itemsPerPage < 1 ||
  itemsPerPage > 100
) {
  return res.status(400).json({
    success: false,
    message:
      "Invalid pagination. Page must be positive and limit must be between 1 and 100.",
  });
}

const skip = (currentPage - 1) * itemsPerPage;
    // Get Products from Database
    const products = await Product.find(query)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(itemsPerPage);

    const totalProducts = await Product.countDocuments(query);

    // Send Response
    res.status(200).json({
      success: true,
      totalProducts,
      currentPage,
      totalPages: Math.ceil(totalProducts / itemsPerPage),
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 3. Get Single Product
const getProductById = async (req, res) => {
  try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }
    const product = await Product.findOne({
  _id: req.params.id,
  user: req.user._id,
});

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 4. Update Product
const updateProduct = async (req, res) => {
  try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }
    // Allow only approved product fields to be updated
const allowedFields = [
  "name",
  "description",
  "price",
  "category",
  "brand",
  "stock",
  "imageUrl",
];

const updateData = {};

allowedFields.forEach((field) => {
  if (req.body[field] !== undefined) {
    updateData[field] = req.body[field];
  }
});
    const product = await Product.findOneAndUpdate(
  {
    _id: req.params.id,
    user: req.user._id,
  },
  updateData,
  {
    new: true,
    runValidators: true,
  }
);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. Delete Product
const deleteProduct = async (req, res) => {
  try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }
   const product = await Product.findOneAndDelete({
  _id: req.params.id,
  user: req.user._id,
});

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};