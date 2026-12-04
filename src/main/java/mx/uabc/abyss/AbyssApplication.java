package mx.uabc.abyss;

import java.io.IOException;
import java.nio.file.Path;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import mx.uabc.abyss.model.Iceberg;
import mx.uabc.abyss.service.AutoSaveService;
import mx.uabc.abyss.service.IcebergManager;
import mx.uabc.abyss.storage.IcebergRepository;
import mx.uabc.abyss.storage.ImageStorage;
import tools.jackson.databind.ObjectMapper;

@SpringBootApplication
public class AbyssApplication {

	public static void main(String[] args) {
		SpringApplication.run(AbyssApplication.class, args);
	}

	@Bean
	IcebergManager icebergManager(ObjectMapper mapper) throws IOException {
		Path folder = Path.of("data", "icebergs");
		IcebergRepository repository = new IcebergRepository(folder, mapper);
		IcebergManager manager = new IcebergManager(repository);
		manager.loadAll();
		return manager;
	}

	@Bean
	ImageStorage imageStorage() {
		return new ImageStorage(Path.of("data", "images"));
	}

	@Bean(initMethod = "start", destroyMethod = "stop")
	AutoSaveService autoSaveService(IcebergManager manager) {
		return new AutoSaveService(manager);
	}
}
	