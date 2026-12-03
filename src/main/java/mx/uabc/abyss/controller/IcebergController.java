package mx.uabc.abyss.controller;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.service.IcebergManager;

@RestController
@RequestMapping("/api/icebergs")
public class IcebergController {
    private final IcebergManager manager;

    public IcebergController(IcebergManager manager) {
        this.manager = manager;
    }

    @GetMapping
    public List<Iceberg> listIcebergs() {
        return manager.getAll();
    }

    @PostMapping
    public Iceberg createIceberg(@RequestBody Iceberg body) {
        return this.manager.create(body.getTitle(), body.getDescription());
    }

    @GetMapping("/{id}")
    public Iceberg getIceberg(@PathVariable UUID id) {
        return manager.getById(id);
    }

    @DeleteMapping("/{id}")
    public void deleteIceberg(@PathVariable UUID id) throws IOException {
        manager.delete(id);
    }
}