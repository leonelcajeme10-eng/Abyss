package mx.uabc.abyss.service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.storage.IcebergRepository;

public class IcebergManager { //almacena el contenido del iceberg en memoria mediante un hash map
    private final Map<UUID, Iceberg> icebergs = new ConcurrentHashMap<>();
    private final IcebergRepository repository;

    public IcebergManager(IcebergRepository repository){ // asigna el repositorio al iceberg manager
        this.repository = repository;
    }

    public Iceberg create(String title, String description){ //crea un iceberg
        Iceberg iceberg = new Iceberg(title, description);
        icebergs.put(iceberg.getId(), iceberg);
        return iceberg;
    }

    public Iceberg getById(UUID id){ //devuelve un iceberg por id
        if (icebergs.containsKey(id)){
            return icebergs.get(id);
        }

        return null;
    }

    public List<Iceberg> getAll(){ //devuelve todos los iceberg
        return new ArrayList<>(icebergs.values());        
    }

    public void delete(UUID id) throws IOException{ //lo elimina del hashmap y del disco con repository
        if (getById(id) != null){
            icebergs.remove(id);
            repository.delete(id);
        }
    }

    public void loadAll() throws IOException{ //carga todos los iceberg del disco al hashmap (memoria)
        List<Iceberg> lista = new ArrayList<>(repository.loadAll());

        for (Iceberg iceberg : lista){
            icebergs.put(iceberg.getId(), iceberg);
        }
    }
}
