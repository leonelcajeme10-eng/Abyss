package mx.uabc.abyss.storage;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

public class ImageStorageTest {
    private static final byte[] PNG = { (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A };

    @TempDir
    Path tempDir;

    @Test
    void savedImageCanBeFoundByItsPath() throws IOException {
        ImageStorage storage = new ImageStorage(tempDir);
        UUID icebergId = UUID.randomUUID();

        String path = storage.save(icebergId, PNG);
        String fileName = path.substring(path.lastIndexOf('/') + 1);

        assertTrue(path.startsWith("/api/images/" + icebergId + "/"));
        assertTrue(fileName.endsWith(".png"));
        assertNotNull(storage.find(icebergId, fileName));
    }

    @Test
    void rejectsFilesThatAreNotImages() {
        ImageStorage storage = new ImageStorage(tempDir);
        byte[] html = "<script>alert(1)</script>".getBytes();

        assertThrows(IllegalArgumentException.class, () -> storage.save(UUID.randomUUID(), html));
    }

    @Test
    void ignoresStrangeFileNames() {
        ImageStorage storage = new ImageStorage(tempDir);

        assertNull(storage.find(UUID.randomUUID(), "../../secreto.txt"));
    }

    @Test
    void detectsEachImageType() {
        assertEquals("png", ImageStorage.detectExtension(PNG));
        assertEquals("jpg", ImageStorage.detectExtension(new byte[] { (byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0 }));
        assertEquals("gif", ImageStorage.detectExtension("GIF89a".getBytes()));
        assertEquals("webp", ImageStorage.detectExtension("RIFF0000WEBPVP8 ".getBytes()));
    }

    @Test
    void deleteAllRemovesTheIcebergFolder() throws IOException {
        ImageStorage storage = new ImageStorage(tempDir);
        UUID icebergId = UUID.randomUUID();
        storage.save(icebergId, PNG);

        storage.deleteAll(icebergId);

        assertFalse(Files.exists(tempDir.resolve(icebergId.toString())));
    }
}
