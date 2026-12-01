package mx.uabc.abyss.model;
import java.util.UUID;

public class IcebergPoint{
    private UUID id;
    private String title;
    private String description;
    private String imagePath;
    private double x;
    private double y;

    public IcebergPoint(){
    }

    public IcebergPoint(String title, String description, double x, double y){
        this.title = title;
        this.description = description;
        this.x = x;
        this.y = y;
        this.id = UUID.randomUUID();
    }

    public void moveTo(double x, double y){
        this.x = x;
        this.y = y;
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

    public String getImagePath() {
        return imagePath;
    }

    public void setImagePath(String imagePath) {
        this.imagePath = imagePath;
    }

    public double getX() {
        return x;
    }

    public void setX(double x) {
        this.x = x;
    }

    public double getY() {
        return y;
    }

    public void setY(double y) {
        this.y = y;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }
    
}