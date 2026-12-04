package mx.uabc.abyss.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.io.IOException;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.model.IcebergPoint;
import mx.uabc.abyss.model.Level;
import mx.uabc.abyss.service.IcebergManager;
import mx.uabc.abyss.storage.IcebergRepository;
import tools.jackson.databind.ObjectMapper;

public class IcebergManagerTest {

    @TempDir
    Path tempDir;

    @Test
    public void createTest() {
        IcebergRepository repository = new IcebergRepository(tempDir, new ObjectMapper());
        IcebergManager icebergManager = new IcebergManager(repository);
        Iceberg created = icebergManager.create("Iceberg Software", "Iceberg de la carrera de software");
        assertEquals("Iceberg Software", icebergManager.getById(created.getId()).getTitle());
    }

    @Test
    public void deleteTest() throws IOException {
        IcebergRepository repository = new IcebergRepository(tempDir, new ObjectMapper());
        IcebergManager icebergManager = new IcebergManager(repository);
        Iceberg created = icebergManager.create("Iceberg Software", "Iceberg de la carrera de software");
        icebergManager.delete(created.getId());
        assertNull(icebergManager.getById(created.getId()));
    }

    @Test
    public void saveDirtyTest() throws IOException {
        IcebergRepository repository = new IcebergRepository(tempDir, new ObjectMapper());
        IcebergManager icebergManager = new IcebergManager(repository);
        icebergManager.create("Movies", "Film trivia");

        icebergManager.saveDirty();

        assertEquals(1, repository.loadAll().size());
    }
}
