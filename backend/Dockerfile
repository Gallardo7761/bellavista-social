FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /src
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests && cp target/bellavista-social-*.jar /app.jar

FROM eclipse-temurin:25-jre-alpine
RUN addgroup -S -g 10001 bellavista && adduser -S -u 10001 -G bellavista bellavista \
    && mkdir -p /data/uploads && chown bellavista:bellavista /data/uploads
WORKDIR /app
COPY --from=build /app.jar app.jar
USER bellavista
ENV STORAGE_PATH=/data/uploads \
    SPRING_DOCKER_COMPOSE_ENABLED=false \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
VOLUME /data/uploads
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
