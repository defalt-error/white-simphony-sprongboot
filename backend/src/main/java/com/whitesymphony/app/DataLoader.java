package com.whitesymphony.app;

import com.whitesymphony.app.product.Product;
import com.whitesymphony.app.product.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataLoader {
    @Bean
    CommandLineRunner init(ProductRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.save(new Product("Demon Days", "Gorillaz", "CD", "Alternative", 12, 10990));
                repo.save(new Product("Vespertine", "Björk", "Vinilo", "Electronic", 5, 24990));
                repo.save(new Product("The Colour and the Shape", "Foo Fighters", "CD", "Rock", 8, 9990));
                repo.save(new Product("Selected Ambient Works 85-92", "Aphex Twin", "Vinilo", "Ambient", 3, 27990));
            }
        };
    }
}
