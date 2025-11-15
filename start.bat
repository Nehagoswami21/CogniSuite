@echo off
echo Starting CogniSuite...

echo.
echo Checking if .env file exists...
if not exist .env (
    echo Creating .env file from template...
    copy .env.example .env
    echo Please edit .env file with your API keys before continuing.
    pause
)

echo.
echo Starting services with Docker Compose...
docker-compose up --build

pause