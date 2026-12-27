import * as productService from "../services/product.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listProducts = asyncHandler(async (req, res) => {
  const result = await productService.listProducts(req.query);
  sendSuccess(
    res,
    { products: result.items, categories: result.categories },
    { meta: result.meta }
  );
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  sendSuccess(res, product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  sendSuccess(res, product, { statusCode: 201, message: "Product added to catalogue" });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  sendSuccess(res, product, { message: "Product updated" });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.deleteProduct(req.params.id);
  sendSuccess(res, result, { message: "Product removed from catalogue" });
});

export const bulkDeleteProducts = asyncHandler(async (req, res) => {
  const result = await productService.bulkDeleteProducts(req.body.ids);
  sendSuccess(res, result, {
    message: `${result.deletedCount} products removed from catalogue`,
  });
});
