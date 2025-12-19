package com.securecart.config;

import com.securecart.entity.Product;
import com.securecart.entity.User;
import com.securecart.repository.ProductRepository;
import com.securecart.repository.UserRepository;
import com.securecart.util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Override
    public void run(String... args) throws Exception {
        // Create admin user
        if (userRepository.findByUsername("admin").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@example.com");
            admin.setPassword(PasswordUtil.hashPassword("admin123")); // Vulnerable: weak hashing
            admin.setRole("ADMIN");
            userRepository.save(admin);
        }

        // Create regular user
        if (userRepository.findByUsername("user").isEmpty()) {
            User user = new User();
            user.setUsername("user");
            user.setEmail("user@example.com");
            user.setPassword(PasswordUtil.hashPassword("user123")); // Vulnerable: weak hashing
            user.setRole("CLIENT");
            userRepository.save(user);
        }

        // Create products
        if (productRepository.count() == 0) {
            Product product1 = new Product();
            product1.setName("Laptop");
            product1.setDescription("A powerful laptop");
            product1.setPrice(999.99);
            product1.setStock(10);
            productRepository.save(product1);

            Product product2 = new Product();
            product2.setName("Mouse");
            product2.setName("Wireless mouse");
            product2.setPrice(29.99);
            product2.setStock(50);
            productRepository.save(product2);
        }
    }
}
