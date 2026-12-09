
package app.security;

import app.dao.EmployeeDAO;
import app.dao.StoreDAO;
import java.nio.charset.StandardCharsets;
import app.entities.Employee;
import io.javalin.http.Context;
import java.util.Map;

public class AuthController {

    private final EmployeeDAO employeeDAO;
    private final JwtService jwtService;

    public AuthController(
            EmployeeDAO employeeDAO,
            JwtService jwtService) {
        this.employeeDAO = employeeDAO;
        this.jwtService = jwtService;
    }

    public void login(Context ctx) {
        LoginRequest request;

        try {
            request = ctx.bodyAsClass(LoginRequest.class);
        } catch (Exception e) {
            ctx.status(400).json(
                    Map.of("error", "Invalid login request")
            );
            return;
        }

        if (request.username() == null ||
                request.password() == null) {
            ctx.status(400).json(
                    Map.of("error", "Username and password are required")
            );
            return;
        }

        Employee employee =
                employeeDAO.findByUsername(request.username());

        if (employee == null ||
                !employee.verifyPassword(request.password())) {
            ctx.status(401).json(
                    Map.of("error", "Invalid username or password")
            );
            return;
        }

        String token = jwtService.generateToken(employee);

        ctx.json(Map.of(
                "token", token,
                "tokenType", "Bearer",
                "expiresIn", 900
        ));
    }

    public void register(Context ctx) {
        RegisterRequest request;
        try {
            request = ctx.bodyAsClass(RegisterRequest.class);
        } catch (Exception e) {
            ctx.status(400).json(Map.of("error", "Invalid registration request"));
            return;
        }
        if (request == null || request.username() == null || request.username().isBlank()
                || request.username().trim().length() > 100 || request.password() == null
                || request.password().length() < 8
                || request.password().getBytes(StandardCharsets.UTF_8).length > 72
                || request.store_id() == null || request.store_id() <= 0) {
            ctx.status(400).json(Map.of("error", "Enter a valid username, password (8 characters minimum, 72 bytes maximum) and store ID"));
            return;
        }
        if (!new StoreDAO().existsById(request.store_id())) {
            ctx.status(400).json(Map.of("error", "Store ID does not exist"));
            return;
        }
        String username = request.username().trim();
        if (employeeDAO.findByUsername(username) != null) {
            ctx.status(409).json(Map.of("error", "Username already exists"));
            return;
        }
        Employee employee = new Employee();
        employee.setUsername(username);
        employee.setPassword(request.password());
        employee.setStore_id(request.store_id());
        employee.setIs_admin(false);
        employeeDAO.save(employee);
        ctx.status(201).json(Map.of("message", "Account created"));
    }

    public record RegisterRequest(String username, String password, Integer store_id) {}

    public record LoginRequest(
            String username,
            String password
    ) {}
}
