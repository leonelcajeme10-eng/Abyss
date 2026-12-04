package mx.uabc.abyss.storage;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Stream;

// Guarda las imágenes en data/images/<id del iceberg>/<id de la imagen>.<tipo>
public class ImageStorage {
    // Solo nombres que nosotros mismos generamos: así nadie puede pedir ../../otro-archivo
    private static final Pattern FILE_NAME = Pattern.compile("[0-9a-f-]{36}\\.(png|jpg|gif|webp)");

    private final Path root;

    public ImageStorage(Path root) {
        this.root = root;
    }

    // Guarda la imagen y devuelve la ruta para usarla en imagePath
    public String save(UUID icebergId, byte[] bytes) throws IOException {
        String extension = detectExtension(bytes);
        if (extension == null) {
            throw new IllegalArgumentException("Solo se aceptan imágenes PNG, JPG, GIF o WEBP.");
        }

        Path folder = root.resolve(icebergId.toString());
        Files.createDirectories(folder);

        String fileName = UUID.randomUUID() + "." + extension;
        Files.write(folder.resolve(fileName), bytes);

        return "/api/images/" + icebergId + "/" + fileName;
    }

    // Busca una imagen. Devuelve null si el nombre es raro o no existe
    public Path find(UUID icebergId, String fileName) {
        if (!FILE_NAME.matcher(fileName).matches()) {
            return null;
        }

        Path file = root.resolve(icebergId.toString()).resolve(fileName);
        return Files.isRegularFile(file) ? file : null;
    }

    // Borra todas las imágenes de un iceberg
    public void deleteAll(UUID icebergId) throws IOException {
        Path folder = root.resolve(icebergId.toString());
        if (!Files.exists(folder)) {
            return;
        }

        try (Stream<Path> files = Files.walk(folder)) {
            for (Path file : files.sorted(Comparator.reverseOrder()).toList()) {
                Files.delete(file);
            }
        }
    }

    // Revisa los primeros bytes del archivo: no confiamos en el nombre que manda el navegador
    static String detectExtension(byte[] b) {
        if (startsWith(b, 0x89, 0x50, 0x4E, 0x47)) {
            return "png";
        }
        if (startsWith(b, 0xFF, 0xD8, 0xFF)) {
            return "jpg";
        }
        if (startsWith(b, 0x47, 0x49, 0x46, 0x38)) {
            return "gif";
        }
        if (b.length >= 12 && startsWith(b, 0x52, 0x49, 0x46, 0x46)
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "webp";
        }
        return null;
    }

    public static String contentType(String fileName) {
        if (fileName.endsWith(".png")) {
            return "image/png";
        }
        if (fileName.endsWith(".gif")) {
            return "image/gif";
        }
        if (fileName.endsWith(".webp")) {
            return "image/webp";
        }
        return "image/jpeg";
    }

    private static boolean startsWith(byte[] bytes, int... expected) {
        if (bytes.length < expected.length) {
            return false;
        }
        for (int i = 0; i < expected.length; i++) {
            if ((bytes[i] & 0xFF) != expected[i]) {
                return false;
            }
        }
        return true;
    }
}
