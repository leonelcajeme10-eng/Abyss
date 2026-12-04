package mx.uabc.abyss.service;

import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.model.IcebergPoint;
import mx.uabc.abyss.model.Level;

@Component
public class IcebergValidator {
    // Solo imágenes de nuestro servidor, nada de links a otros sitios
    private static final Pattern IMAGE_PATH =
            Pattern.compile("/api/images/[0-9a-fA-F-]{36}/[0-9a-f-]{36}\\.(png|jpg|gif|webp)");

    public void validateImagePath(String path) {
        if (path != null && !IMAGE_PATH.matcher(path).matches()) {
            throw new IllegalArgumentException("Invalid image path.");
        }
    }

    public void validateTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Title is required.");
        }
    }

    public void validatePoint(IcebergPoint point) {
        validateTitle(point.getTitle());
        validateImagePath(point.getImagePath());
        if (point.getX() < 0 || point.getX() > 1) {
            throw new IllegalArgumentException("X must be between 0 and 1.");
        }
        
        if (point.getY() < 0 || point.getY() > 1) {
            throw new IllegalArgumentException("Y must be between 0 and 1.");
        }
    }

    public void validateIceberg(Iceberg iceberg) {
        validateTitle(iceberg.getTitle());
        for (Level level : iceberg.getLevels()){
            validateTitle(level.getName());
            validateImagePath(level.getImagePath());
            for (IcebergPoint point : level.getPoints()){
                validatePoint(point);
            }
        }
    }
}