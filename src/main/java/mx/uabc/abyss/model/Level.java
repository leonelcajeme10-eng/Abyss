package mx.uabc.abyss.model;
import java.util.UUID;
import java.util.ArrayList;
import java.util.List;

public class Level {
    private UUID id;
    private String name;
    private int depth;
    private String imagePath;
    private List<IcebergPoint> points = new ArrayList<>();

    public Level(){
    }

    public Level(String name, int depth){
        this.id = UUID.randomUUID();
        this.name = name;
        this.depth = depth;
    }

    public void addPoint(IcebergPoint point){
        points.add(point);
    }

    public IcebergPoint findPoint(UUID pointId){
        for (IcebergPoint p : points){
            if (pointId.equals(p.getId())){
                return p;
            }
        }
        return null;
    }

    public boolean removePoint(UUID pointId){
        IcebergPoint point = findPoint(pointId);
        if (point != null){
            points.remove(point);
            return true;
        }
        else{
            return false;
        }
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getDepth() {
        return depth;
    }

    public void setDepth(int depth) {
        this.depth = depth;
    }

    public String getImagePath() {
        return imagePath;
    }

    public void setImagePath(String imagePath) {
        this.imagePath = imagePath;
    }

    public List<IcebergPoint> getPoints() {
        return points;
    }

    public void setPoints(List<IcebergPoint> points) {
        this.points = points;
    }

    
}
