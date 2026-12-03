
package app.api;

import app.dao.RoutinesDAO;
import app.dto.RoutinesDTO;
import app.entities.Routines;
import io.javalin.Javalin;
import app.security.JwtMiddleware;
import java.util.Map;

public class RoutinesApi {

    private final RoutinesDAO routinesDAO;

    public RoutinesApi(RoutinesDAO routinesDAO) {
        this.routinesDAO = routinesDAO;
    }

    public void registerRoutes(Javalin app) {

        // GET all routines
        app.get("/api/routines", ctx -> {
            int storeId = ctx.attribute("storeId");
            var routines = routinesDAO.getAllByStoreId(storeId)
                    .stream()
                    .map(RoutinesDTO::new)
                    .toList();

            ctx.json(routines);
        });

        app.get("/api/routines/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");
            Long id = Long.parseLong(ctx.pathParam("id"));

            Routines routine = routinesDAO.getByIdAndStoreId(id, storeId);

            if (routine == null) {
                ctx.status(404);
                return;
            }

            ctx.json(new RoutinesDTO(routine));
        });

        app.post("/api/routines", ctx -> {
            int storeId = ctx.attribute("storeId");
            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(Map.of("error", "Administrator access required"));
                return;
            }
            Routines routine = ctx.bodyAsClass(Routines.class);
            routine.setStore_id(storeId);
            routine.setId(0);

            routinesDAO.save(routine);

            ctx.status(201);
            ctx.json(new RoutinesDTO(routine));
        });

        app.put("/api/routines/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");
            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(Map.of("error", "Administrator access required"));
                return;
            }
            Long id = Long.parseLong(ctx.pathParam("id"));

            Routines existingRoutine = routinesDAO.getByIdAndStoreId(id, storeId);

            if (existingRoutine == null) {
                ctx.status(404);
                return;
            }

            Routines updatedRoutine =
                    ctx.bodyAsClass(Routines.class);

            existingRoutine.setTitle(updatedRoutine.getTitle());
            existingRoutine.setDescription(
                    updatedRoutine.getDescription());

            Routines savedRoutine =
                    routinesDAO.update(existingRoutine);

            ctx.json(new RoutinesDTO(savedRoutine));
        });

        app.delete("/api/routines/{id}", ctx -> {
            int storeId = ctx.attribute("storeId");
            if (!JwtMiddleware.isAdmin(ctx)) {
                ctx.status(403).json(Map.of("error", "Administrator access required"));
                return;
            }
            Long id = Long.parseLong(ctx.pathParam("id"));

            Routines routine = routinesDAO.getByIdAndStoreId(id, storeId);

            if (routine == null) {
                ctx.status(404);
                return;
            }

            if (!routinesDAO.deleteByIdAndStoreId(id, storeId)) {
                ctx.status(404);
                return;
            }

            ctx.status(204);
        });
    }
}
