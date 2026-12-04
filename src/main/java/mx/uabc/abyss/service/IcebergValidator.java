package mx.uabc.abyss.service;

import org.springframework.stereotype.Component;

import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.model.IcebergPoint;
import mx.uabc.abyss.model.Level;

@Component
public class IcebergValidator {

    public void validateTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Title is required.");
        }
    }

    public void validatePoint(IcebergPoint point) {
        validateTitle(point.getTitle());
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
            for (IcebergPoint point : level.getPoints()){
                validatePoint(point);
            }
        }
    }
}