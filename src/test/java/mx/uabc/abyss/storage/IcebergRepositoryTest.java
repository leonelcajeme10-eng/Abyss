package mx.uabc.abyss.storage;
import static org.junit.jupiter.api.Assertions.assertEquals;
import java.io.IOException;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.model.IcebergPoint;
import mx.uabc.abyss.model.Level;
import tools.jackson.databind.ObjectMapper;

public class IcebergRepositoryTest {

    @TempDir 
    Path tempDir;

    @Test 
    void savedIcebergCanBeLoadedBack() throws IOException   {
        //Arrange
        ObjectMapper mapper = new ObjectMapper();
        IcebergRepository repository = new IcebergRepository(tempDir, mapper);
        Iceberg icebergSoftware = new Iceberg("Iceberg Software", "Iceberg de la carrera de Software y tecnologias emergentes");
        Level level = new Level("Superficie", 0);
        IcebergPoint nepotismo = new IcebergPoint("Zombies", "Hay zombies en la carrera de software", 0.25, 0.25);
        icebergSoftware.addLevel(level);
        level.addPoint(nepotismo);

        //Act
        repository.save(icebergSoftware);
        Iceberg loaded = repository.load(icebergSoftware.getId());

        //Assert
        IcebergPoint loadedPoint = loaded.getLevels().get(0).getPoints().get(0);
        assertEquals("Iceberg Software", loaded.getTitle());
        assertEquals(1, loaded.getLevels().size());
        assertEquals("Zombies", loadedPoint.getTitle());
        assertEquals(0.25, loadedPoint.getX());
    }
}
