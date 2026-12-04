package mx.uabc.abyss.storage;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import mx.uabc.abyss.model.Iceberg;
import tools.jackson.databind.ObjectMapper;

public class IcebergRepository {
    private final Path dataDir;
    private final ObjectMapper mapper;

    public IcebergRepository(Path dataDir, ObjectMapper mapper) {
        this.dataDir = dataDir;
        this.mapper = mapper;
    }

    private Path fileFor(UUID id) { // nos dice la ruta del archivo json del iceberg
        return dataDir.resolve(id + ".json");
    }

    public void save(Iceberg iceberg) throws IOException {
        Path file = fileFor(iceberg.getId());
        Files.createDirectories(dataDir);

        try (BufferedWriter writer = Files.newBufferedWriter(file, StandardCharsets.UTF_8)) {
            mapper.writerWithDefaultPrettyPrinter().writeValue(writer, iceberg); // objeto → JSON en el archivo
        } // aquí se cierra automáticamente
    }

    public Iceberg load(UUID id) throws IOException {
        Path file = fileFor(id);
        Iceberg loaded;
        try (BufferedReader reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
            loaded = mapper.readValue(reader, Iceberg.class);
        }

        return loaded;
    }

    public void delete(UUID id) throws IOException {
        Path file = fileFor(id);
        Files.deleteIfExists(file);
    }

    public List<Iceberg> loadAll() throws IOException {
        List<Iceberg> icebergs = new ArrayList<>();

        if (!Files.exists(dataDir)) {
            return icebergs;
        }

        Iceberg loaded;

        try (DirectoryStream<Path> files = Files.newDirectoryStream(dataDir, "*.json")) { // recorre la carpeta data dir
                                                                                         // que es donde esta la info de
                                                                                         // los icebergs
            for (Path file : files) {
                try (BufferedReader reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) { //lee el contenido del iceberg en json
                    loaded = mapper.readValue(reader, Iceberg.class);
                }
                icebergs.add(loaded); // lo agrega a la lista
            }
        }

        return icebergs;
    }
}