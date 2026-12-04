package mx.uabc.abyss.controller;

import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.Map;
import java.util.NoSuchElementException;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import mx.uabc.abyss.service.IcebergValidator;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.service.IcebergManager;
import mx.uabc.abyss.storage.ImageStorage;

@RestController
@RequestMapping("/api/icebergs")
public class IcebergController {
    private final IcebergManager manager;
    private final IcebergValidator validator;
    private final ImageStorage images;

    public IcebergController(IcebergManager manager, IcebergValidator validator, ImageStorage images) {
        this.manager = manager;
        this.validator = validator;
        this.images = images;
    }

    @GetMapping
    public List<Iceberg> listIcebergs() {
        return manager.getAll();
    }

    @PostMapping
    public Iceberg createIceberg(@RequestBody Iceberg body) {
        validator.validateTitle(body.getTitle());
        return this.manager.create(body.getTitle(), body.getDescription());
    }

    @GetMapping("/{id}")
    public Iceberg getIceberg(@PathVariable UUID id) {
        Iceberg iceberg = manager.getById(id);
        if (iceberg == null) {
            throw new NoSuchElementException("Iceberg not found.");
        }
        return iceberg;
    }

    @DeleteMapping("/{id}")
    public void deleteIceberg(@PathVariable UUID id) throws IOException {
        manager.delete(id);
        images.deleteAll(id); // también borra sus imágenes
    }

    @PutMapping("/{id}")
    public Iceberg updateIceberg(@PathVariable UUID id, @RequestBody Iceberg body) {
        validator.validateIceberg(body);
        Iceberg updated = manager.update(id, body);
        if (updated == null) {
            throw new NoSuchElementException("Iceberg not found.");
        }
        return updated;
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NoSuchElementException e) {
        return ResponseEntity.status(404).body(Map.of("error", e.getMessage()));
    }
}