package mx.uabc.abyss.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Set;
import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.model.IcebergPoint;
import mx.uabc.abyss.storage.IcebergRepository;
import mx.uabc.abyss.model.Level;

public class IcebergManager { // almacena el contenido del iceberg en memoria mediante un hash map
    private final Map<UUID, Iceberg> icebergs = new ConcurrentHashMap<>();
    private final IcebergRepository repository;
    private final Set<UUID> dirtyIds = ConcurrentHashMap.newKeySet();

    public IcebergManager(IcebergRepository repository) { // asigna el repositorio al iceberg manager
        this.repository = repository;
    }

    public Iceberg create(String title, String description) { // crea un iceberg
        Iceberg iceberg = new Iceberg(title, description);
        icebergs.put(iceberg.getId(), iceberg);
        dirtyIds.add(iceberg.getId());
        return iceberg;
    }

    public Iceberg getById(UUID id) { // devuelve un iceberg por id
        if (icebergs.containsKey(id)) {
            return icebergs.get(id);
        }

        return null;
    }

    public List<Iceberg> getAll() { // devuelve todos los iceberg
        return new ArrayList<>(icebergs.values());
    }

    public void delete(UUID id) throws IOException { // lo elimina del hashmap y del disco con repository
        if (getById(id) != null) {
            icebergs.remove(id);
            dirtyIds.remove(id);
            repository.delete(id);
        }
    }

    public void loadAll() throws IOException { // carga todos los iceberg del disco al hashmap (memoria)
        List<Iceberg> lista = new ArrayList<>(repository.loadAll());

        for (Iceberg iceberg : lista) {
            icebergs.put(iceberg.getId(), iceberg);
        }
    }

    public void saveDirty() {
        for (UUID id : dirtyIds) {
            dirtyIds.remove(id);

            Iceberg iceberg = getById(id);

            if (iceberg != null) {
                try {
                    repository.save(iceberg);
                } catch (IOException e) {
                    dirtyIds.add(id); // falló: lo intentamos la próxima vez
                }
            }
        }
    }

    public Iceberg update(UUID id, Iceberg changed) {
        Iceberg old = getById(id);
        if (old == null) {
            return null;
        }

        changed.setId(id);
        changed.setCreatedAt(old.getCreatedAt()); // la fecha de creación no cambia
        assignMissingIds(changed);

        changed.touch();
        icebergs.put(changed.getId(), changed);
        dirtyIds.add(changed.getId());

        return changed;
    }

    private void assignMissingIds(Iceberg iceberg) {
        for (Level level : iceberg.getLevels()) {
            if (level.getId() == null) {
                level.setId(UUID.randomUUID());
            }

            for (IcebergPoint point : level.getPoints()) {
                if (point.getId() == null){
                    point.setId(UUID.randomUUID());
                }
            }
        }
    }
}
