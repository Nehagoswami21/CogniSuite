#!/bin/bash

echo "Starting CogniSuite..."

echo ""
echo "Checking if .env file exists..."
if [ ! -f .env ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo "Please edit .env file with your API keys before continuing."
    read -p "Press enter to continue..."
fi

echo ""
echo "Starting services with Docker Compose..."
docker-compose up --build