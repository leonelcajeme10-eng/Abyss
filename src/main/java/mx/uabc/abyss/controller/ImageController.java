package mx.uabc.abyss.controller;

import java.io.IOException;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import mx.uabc.abyss.service.IcebergManager;
import mx.uabc.abyss.storage.ImageStorage;

@RestController
public class ImageController {
    private final IcebergManager manager;
    private final ImageStorage storage;

    public ImageController(IcebergManager manager, ImageStorage storage) {
        this.manager = manager;
        this.storage = storage;
    }

    // Sube una imagen y responde { "path": "/api/images/..." }
    @PostMapping("/api/icebergs/{id}/images")
    public Map<String, String> uploadImage(@PathVariable UUID id, @RequestParam("file") MultipartFile file)
            throws IOException {
        if (manager.getById(id) == null) {
            throw new NoSuchElementException("Iceberg not found.");
        }
        if (file.isEmpty()) {
            throw new IllegalArgumentException("La imagen está vacía.");
        }

        return Map.of("path", storage.save(id, file.getBytes()));
    }

    // Entrega una imagen guardada
    @GetMapping("/api/images/{id}/{fileName}")
    public ResponseEntity<Resource> getImage(@PathVariable UUID id, @PathVariable String fileName) {
        Path file = storage.find(id, fileName);
        if (file == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(ImageStorage.contentType(fileName)))
                // El nombre nunca cambia, así que el navegador puede guardarla mucho tiempo
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .body(new FileSystemResource(file));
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
