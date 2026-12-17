
package app.api;

import app.dao.BulletinDAO;
import app.dto.BulletinDTO;
import app.entities.Bulletin;
import io.javalin.Javalin;
import app.security.JwtMiddleware;
import java.util.Map;

public class BulletinApi {

    private final BulletinDAO bulletinDAO;

    public BulletinApi(BulletinDAO bulletinDAO) {
        this.bulletinDAO = bulletinDAO;
    }

    public void registerRoutes(Javalin app) {

        // GET all bulletins
        app.get("/api/bulletins", ctx -> {
            int storeId = ctx.attribute("storeId");
            var bulletins = bulletinDAO.getAllByStoreId(storeId)
                    .stream()
                    .map(BulletinDTO::new)
                    .toList();

            ctx.json(bulletins);
        });

        // GET bulletin by ID
        app.get("/api/bulletins/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");
            Long id = Long.parseLong(ctx.pathParam("id"));

            Bulletin bulletin = bulletinDAO.getByIdAndStoreId(id, storeId);

            if (bulletin == null) {
                ctx.status(404);
                return;
            }

            ctx.json(new BulletinDTO(bulletin));
        });

        // CREATE a new bulletin
        app.post("/api/bulletins", ctx -> {
            int storeId = ctx.attribute("storeId");
            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(Map.of("error", "Administrator access required"));
                return;
            }
            Bulletin bulletin = ctx.bodyAsClass(Bulletin.class);
            bulletin.setStore_id(storeId);
            bulletin.setId(0);

            bulletinDAO.save(bulletin);

            ctx.status(201);
            ctx.json(new BulletinDTO(bulletin));
        });

        // UPDATE an existing bulletin
        app.put("/api/bulletins/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");
            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(Map.of("error", "Administrator access required"));
                return;
            }
            Long id = Long.parseLong(ctx.pathParam("id"));

            Bulletin existingBulletin = bulletinDAO.getByIdAndStoreId(id, storeId);

            if (existingBulletin == null) {
                ctx.status(404);
                return;
            }

            Bulletin updatedBulletin =
                    ctx.bodyAsClass(Bulletin.class);

            existingBulletin.setTitle(updatedBulletin.getTitle());
            existingBulletin.setPicture(updatedBulletin.getPicture());
            existingBulletin.setDescription(
                    updatedBulletin.getDescription());

            Bulletin savedBulletin =
                    bulletinDAO.update(existingBulletin);

            ctx.json(new BulletinDTO(savedBulletin));
        });

        // DELETE a bulletin
        app.delete("/api/bulletins/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");
            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(Map.of("error", "Administrator access required"));
                return;
            }
            Long id = Long.parseLong(ctx.pathParam("id"));

            Bulletin bulletin = bulletinDAO.getByIdAndStoreId(id, storeId);

            if (bulletin == null) {
                ctx.status(404);
                return;
            }

            if (!bulletinDAO.deleteByIdAndStoreId(id, storeId)) {
                ctx.status(404);
                return;
            }

            ctx.status(204);
        });
    }
}
