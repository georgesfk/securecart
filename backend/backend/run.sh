#!/bin/bash

# Vérifie si le port 8080 est utilisé
# Si oui, tue le process qui l'occupe (SIGTERM)
# Puis lance Spring Boot
if lsof -ti :8080 >/dev/null; then                # Si lsof retourne un PID pour le port 8080
    echo "Port 8080 occupé, arrêt du process $(lsof -ti :8080) ..."
    kill $(lsof -ti :8080)                        # Tue proprement le process
    sleep 1                                       # Petite pause pour s'assurer que le port est libéré
fi
echo "Démarrage de Spring Boot sur le port 8080 ..."
mvn spring-boot:run                               # Lancement de l'application
