# SmartOffice Platform Kernel Makefile

.PHONY: help dev build test docker-up docker-down clean

help:
	@echo "SmartOffice Platform Kernel Developer Commands:"
	@echo "  make dev         - Run Spring Boot app locally"
	@echo "  make build       - Build JAR artifact via Maven"
	@echo "  make test        - Run unit and modulith verification tests"
	@echo "  make docker-up   - Start PostgreSQL, Redis, RabbitMQ, and MinIO containers"
	@echo "  make docker-down - Stop Docker containers"
	@echo "  make clean       - Clean Maven target directory"

dev:
	mvn spring-boot:run

build:
	mvn clean package -DskipTests

test:
	mvn test

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

clean:
	mvn clean
