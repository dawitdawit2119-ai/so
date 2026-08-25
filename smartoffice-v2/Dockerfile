# Pre-built JAR Stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S smartoffice && adduser -S smartoffice -G smartoffice
USER smartoffice:smartoffice

COPY target/smartoffice-v2-2.0.0-SNAPSHOT.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseG1GC", "-Dspring.threads.virtual.enabled=true", "-jar", "app.jar"]
