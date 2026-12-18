```python
#!/usr/bin/env python3
"""
generate_java_app.py

A Python script that scaffolds a production‑ready Java application using Maven.
It creates a standard directory layout, a simple service layer, a repository
layer, a REST controller, and unit tests. The generated Java code follows
best practices such as package naming, logging, exception handling, and
comprehensive comments.

Usage:
    python generate_java_app.py <groupId> <artifactId> <package>
"""

import os
import sys
from pathlib import Path
from textwrap import dedent

# --------------------------------------------------------------------------- #
# Configuration templates
# --------------------------------------------------------------------------- #

POM_XML = dedent("""\
    <?xml version="1.0" encoding="UTF-8"?>
    <project xmlns="http://maven.apache.org/POM/4.0.0"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
                                 https://maven.apache.org/xsd/maven-4.0.0.xsd">
        <modelVersion>4.0.0</modelVersion>

        <groupId>{group_id}</groupId>
        <artifactId>{artifact_id}</artifactId>
        <version>0.0.1-SNAPSHOT</version>
        <packaging>jar</packaging>

        <name>{artifact_id}</name>
        <description>Demo project for a production‑ready Java application</description>

        <properties>
            <maven.compiler.source>17</maven.compiler.source>
            <maven.compiler.target>17</maven.compiler.target>
            <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
            <junit.jupiter.version>5.10.0</junit.jupiter.version>
            <slf4j.version>2.0.9</slf4j.version>
        </properties>

        <dependencies>
            <!-- SLF4J API -->
            <dependency>
                <groupId>org.slf4j</groupId>
                <artifactId>slf4j-api</artifactId>
                <version>${{slf4j.version}}</version>
            </dependency>

            <!-- Simple implementation for demo purposes -->
            <dependency>
                <groupId>org.slf4j</groupId>
                <artifactId>slf4j-simple</artifactId>
                <version>${{slf4j.version}}</version>
                <scope>runtime</scope>
            </dependency>

            <!-- JUnit 5 -->
            <dependency>
                <groupId>org.junit.jupiter</groupId>
                <artifactId>junit-jupiter</artifactId>
                <version>${{junit.jupiter.version}}</version>
                <scope>test</scope>
            </dependency>
        </dependencies>

        <build>
            <plugins>
                <!-- Maven Compiler Plugin -->
                <plugin>
                    <groupId>org.apache.maven.plugins</groupId>
                    <artifactId>maven-compiler-plugin</artifactId>
                    <version>3.11.0</version>
                    <configuration>
                        <release>17</release>
                    </configuration>
                </plugin>

                <!-- Maven Surefire Plugin for tests -->
                <plugin>
                    <groupId>org.apache.maven.plugins</groupId>
                    <artifactId>maven-surefire-plugin</artifactId>
                    <version>3.1.2</version>
                </plugin>
            </plugins>
        </build>
    </project>
    """)

MAIN_CLASS = dedent("""\
    package {package}.app;

    import {package}.service.GreetingService;
    import org.slf4j.Logger;
    import org.slf4j.LoggerFactory;

    /**
     * Entry point for the application.
     * <p>
     * This class demonstrates a simple usage of the GreetingService.
     * In a real-world scenario, this could be replaced by a Spring Boot
     * application or another framework.
     * </p>
     */
    public class Main {
        private static final Logger logger = LoggerFactory.getLogger(Main.class);

        public static void main(String[] args) {
            logger.info("Starting application...");

            GreetingService service = new GreetingService();
            try {
                String greeting = service.getGreeting("World");
                System.out.println(greeting);
            } catch (Exception e) {
                logger.error("Failed to get greeting", e);
            }

            logger.info("Application finished.");
        }
    }
    """)

GREETING_SERVICE = dedent("""\
    package {package}.service;

    import {package}.repository.GreetingRepository;
    import org.slf4j.Logger;
    import org.slf4j.LoggerFactory;

    /**
     * Service layer responsible for business logic related to greetings.
     */
    public class GreetingService {
        private static final Logger logger = LoggerFactory.getLogger(GreetingService.class);
        private final GreetingRepository repository = new GreetingRepository();

        /**
         * Returns a greeting message for the given name.
         *
         * @param name the name to greet
         * @return a greeting string
         * @throws IllegalArgumentException if the name is null or empty
         */
        public String getGreeting(String name) {
            if (name == null || name.trim().isEmpty()) {
                logger.warn("Invalid name provided: '{}'", name);
                throw new IllegalArgumentException("Name must not be null or empty");
            }
            String template = repository.fetchGreetingTemplate();
            return String.format(template, name);
        }
    }
    """)

GREETING_REPOSITORY = dedent("""\
    package {package}.repository;

    import org.slf4j.Logger;
    import org.slf4j.LoggerFactory;

    /**
     * Repository layer that would normally interact with a database or external
     * service. For this demo, it simply returns a hard‑coded template.
     */
    public class GreetingRepository {
        private static final Logger logger = LoggerFactory.getLogger(GreetingRepository.class);

        /**
         * Fetches a greeting template.
         *
         * @return a greeting template string
         */
        public String fetchGreetingTemplate() {
            logger.debug("Fetching greeting template");
            // In a real application, this might query a database or external API.
            return "Hello, %s!";
        }
    }
    """)

MAIN_TEST = dedent("""\
    package {package}.app;

    import org.junit.jupiter.api.Test;
    import static org.junit.jupiter.api.Assertions.*;

    /**
     * Unit tests for the Main class.
     */
    public class MainTest {

        @Test
        void testMainRunsWithoutException() {
            // Since Main.main only prints to stdout, we just ensure it doesn't throw.
            assertDoesNotThrow(() -> Main.main(new String[0]));
        }
    }
    """)

SERVICE_TEST = dedent("""\
    package {package}.service;

    import org.junit.jupiter.api.Test;
    import static org.junit.jupiter.api.Assertions.*;

    /**
     * Unit tests for GreetingService.
     */
    public class GreetingServiceTest {

        private final GreetingService service = new GreetingService();

        @Test
        void testGetGreetingWithValidName() {
            String result = service.getGreeting("Alice");
            assertEquals("Hello, Alice!", result);
        }

        @Test
        void testGetGreetingWithInvalidName() {
            assertThrows(IllegalArgumentException.class, () -> service.getGreeting(""));
        }
    }
    """)

REPOSITORY_TEST = dedent("""\
    package {package}.repository;

    import org.junit.jupiter.api.Test;
    import static org.junit.jupiter.api.Assertions.*;

    /**
     * Unit tests for GreetingRepository.
     */
    public class GreetingRepositoryTest {

        private final GreetingRepository repository = new GreetingRepository();

        @Test
        void testFetchGreetingTemplate() {
            String template = repository.fetchGreetingTemplate();
            assertNotNull(template);
            assertEquals("Hello, %s!", template);
        }
    }
    """)

# --------------------------------------------------------------------------- #
# Helper functions
# --------------------------------------------------------------------------- #

def write_file(path: Path, content: str) -> None:
    """Create parent directories and write content to the file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf