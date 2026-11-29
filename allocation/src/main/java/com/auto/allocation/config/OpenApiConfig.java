package com.auto.allocation.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "AutoLoc API - Allocation de Véhicules",
                version = "1.0.0",
                description = "API REST pour la gestion des comptes utilisateurs, du catalogue de véhicules (CRUD admin) et des demandes d'allocation (utilisateur & admin).",
                contact = @Contact(name = "Équipe AutoLoc", email = "contact@autoloc.tn")
        ),
        servers = {
                @Server(url = "/api", description = "Serveur principal de l'API")
        },
        security = {
                @SecurityRequirement(name = "bearerAuth")
        }
)
@SecurityScheme(
        name = "bearerAuth",
        description = "Authentification par token JWT (format : Bearer <token>)",
        scheme = "bearer",
        type = SecuritySchemeType.HTTP,
        bearerFormat = "JWT",
        in = SecuritySchemeIn.HEADER
)
public class OpenApiConfig {
}