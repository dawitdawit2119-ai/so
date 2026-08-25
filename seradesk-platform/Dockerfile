# Build stage — compiles the platform inside the image, no local Maven needed.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package -DskipTests

# Runtime stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S seradesk && adduser -S seradesk -G seradesk
USER seradesk:seradesk

COPY --from=build /build/target/seradesk-platform-2.0.0-SNAPSHOT.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseG1GC", "-Dspring.threads.virtual.enabled=true", "-jar", "app.jar"]
