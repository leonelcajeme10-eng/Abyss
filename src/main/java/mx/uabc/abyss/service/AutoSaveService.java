package mx.uabc.abyss.service;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

public class AutoSaveService {
    private final IcebergManager manager;
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();

    public AutoSaveService(IcebergManager manager){
        this.manager = manager;
    }

    public void start() {
        scheduler.scheduleAtFixedRate(this::saveChanges, 10, 30, TimeUnit.SECONDS); //guarda cada 30 segundos
    }

    public void stop() {
        scheduler.shutdown();   // detiene el hilo
        saveChanges();          // guarda una última vez
    }

    private void saveChanges() {
        try {
            this.manager.saveDirty(); //guarda los cambios el manager
            System.out.println("Autosave on " + Thread.currentThread().getName());
        } catch (RuntimeException e) {
            System.out.println("Autosave failed: " + e.getMessage());
        }
    }
}