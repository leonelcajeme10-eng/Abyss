package mx.uabc.abyss.model;
import java.util.UUID;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class Iceberg {
    private UUID id;
    private String title;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<Level> levels = new ArrayList<>();

    public Iceberg(){
    }

    public Iceberg(String title, String description){
        this.id = UUID.randomUUID();
        this.title = title;
        this.description = description;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = createdAt;
    }

    public void touch(){
        this.updatedAt = LocalDateTime.now();
    }

    public void addLevel(Level level){
        levels.add(level);
    }

    public Level findLevel(UUID levelId){
        for (Level l : levels){
            if (levelId.equals(l.getId())){
                return l;
            }
        }
        return null;
    }

    public boolean removeLevel(UUID levelId){
        Level level = findLevel(levelId);
        if (level != null)
        {
            levels.remove(level);
            return true;
        }
        else{
            return false;
        }
    }

    public IcebergPoint findPoint(UUID pointId){
        for (Level l : levels){
            if (l.findPoint(pointId) != null){
                return l.findPoint(pointId);
            }
        }

        return null;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<Level> getLevels() {
        return levels;
    }

    public void setLevels(List<Level> levels) {
        this.levels = levels;
    }

    
}
