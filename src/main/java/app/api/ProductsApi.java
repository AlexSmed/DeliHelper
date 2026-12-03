
package app.api;

import app.dao.ProductsDAO;
import app.entities.Products;
import app.exceptions.ExceptionConfig;
import app.security.JwtMiddleware;
import app.dto.ProductDTO;
import io.javalin.Javalin;

import java.util.Map;

public class ProductsApi {

    private final ProductsDAO productsDAO;

    public ProductsApi(ProductsDAO productsDAO) {
        this.productsDAO = productsDAO;
    }

    public void registerRoutes(Javalin app) {

        System.out.println("Registering Products API");

        // GET all products belonging to the user's store
        app.get("/api/products", ctx -> {
            int storeId = ctx.attribute("storeId");

            System.out.println("Products endpoint called");

            var products = productsDAO.getAllByStoreId(storeId)
                    .stream()
                    .map(ProductDTO::new)
                    .toList();

            ctx.json(products);
        });

        // GET a specific product belonging to the user's store
        app.get("/api/products/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");
            Long id = Long.parseLong(ctx.pathParam("id"));

            Products product = productsDAO.getByIdAndStoreId(id, storeId);

            if (product == null) {
                ctx.status(404);
                ctx.json(new ExceptionConfig.ErrorResponse(
                        "Product not found"
                ));
                return;
            }

            ctx.json(new ProductDTO(product));
        });

        // POST a new product (admin only)
        app.post("/api/products", ctx -> {
            int storeId = ctx.attribute("storeId");

            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(
                        Map.of("error", "Administrator access required")
                );
                return;
            }

            Products product = ctx.bodyAsClass(Products.class);

            product.setStore_id(storeId);
            product.setId(0);

            productsDAO.save(product);

            ctx.status(201);
            ctx.json(new ProductDTO(product));
        });

        // PUT an existing product (admin only)
        app.put("/api/products/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");

            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(
                        Map.of("error", "Administrator access required")
                );
                return;
            }

            Long id = Long.parseLong(ctx.pathParam("id"));

            Products existingProduct =
                    productsDAO.getByIdAndStoreId(id, storeId);

            if (existingProduct == null) {
                ctx.status(404);
                ctx.json(new ExceptionConfig.ErrorResponse(
                        "Product not found"
                ));
                return;
            }

            Products updatedProduct =
                    ctx.bodyAsClass(Products.class);

            existingProduct.setName(updatedProduct.getName());
            existingProduct.setRecipe(updatedProduct.getRecipe());
            existingProduct.setIngredients(updatedProduct.getIngredients());
            existingProduct.setPicture(updatedProduct.getPicture());
            existingProduct.setPrice(updatedProduct.getPrice());
            existingProduct.setAllergies(updatedProduct.getAllergies());
            existingProduct.setCategory(updatedProduct.getCategory());
            existingProduct.setLastUse(updatedProduct.getLastUse());
            existingProduct.setPlu(updatedProduct.getPlu());

            Products savedProduct =
                    productsDAO.update(existingProduct);

            ctx.json(new ProductDTO(savedProduct));
        });

        // DELETE an existing product (admin only)
        app.delete("/api/products/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");

            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(
                        Map.of("error", "Administrator access required")
                );
                return;
            }

            Long id = Long.parseLong(ctx.pathParam("id"));

            Products product =
                    productsDAO.getByIdAndStoreId(id, storeId);

            if (product == null) {
                ctx.status(404);
                ctx.json(new ExceptionConfig.ErrorResponse(
                        "Product not found"
                ));
                return;
            }

            if (!productsDAO.deleteByIdAndStoreId(id, storeId)) {
                ctx.status(404);
                return;
            }

            ctx.status(204);
        });
    }
}
