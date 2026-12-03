package app.api;

import io.javalin.Javalin;
import io.javalin.http.UploadedFile;
import service.AllergyChecker;

import java.util.Map;
import java.util.Set;

public class AllergyApi {

    private final AllergyChecker allergyChecker;

    public AllergyApi(AllergyChecker allergyChecker) {
        this.allergyChecker = allergyChecker;
    }

    public void registerRoutes(Javalin app) {

        app.post("/api/allergy/check", ctx -> {

            UploadedFile image = ctx.uploadedFile("image");

            if (image == null) {
                ctx.status(400).json(
                        Map.of("error", "No image uploaded")
                );
                return;
            }

            Set<String> allowedTypes = Set.of(
                    "image/jpeg",
                    "image/png",
                    "image/webp"
            );

            String mimeType = image.contentType();

            if (mimeType == null || !allowedTypes.contains(mimeType)) {
                ctx.status(400).json(
                        Map.of("error", "Unsupported image format")
                );
                return;
            }

            try {
                byte[] imageBytes =
                        image.content().readNBytes(5 * 1024 * 1024 + 1);

                if (imageBytes.length > 5 * 1024 * 1024) {
                    ctx.status(413).json(
                            Map.of("error", "Image is too large")
                    );
                    return;
                }

                String result = allergyChecker.checkImage(
                        imageBytes,
                        mimeType
                );

                ctx.contentType("application/json");
                ctx.result(result);

            } catch (Exception e) {
                e.printStackTrace();

                ctx.status(500).json(
                        Map.of("error", "Failed to analyze image")
                );
            }
        });
    }
}