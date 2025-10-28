@echo off
echo ╔════════════════════════════════════════════════════════╗
echo ║   🚀 SISTEMA DE PROCEDIMIENTOS REMOTOS                ║
echo ╚════════════════════════════════════════════════════════╝
echo.
echo 📡 SERVIDORES:
echo   1. Iniciar servidor gRPC (puerto 50051)
echo   2. Iniciar servidor RMI (puerto 1099) ⭐ NUEVO
echo   3. Iniciar servidor .NET Remoting (puerto 8080) ⭐ NUEVO
echo   4. Iniciar TODOS los servidores simultáneamente ⭐ NUEVO
echo.
echo 🖥️  CLIENTES:
echo   5. Iniciar INTERFAZ GRÁFICA (GUI) [Recomendado]
echo   6. Iniciar cliente gRPC (consola interactiva)
echo   7. Iniciar cliente unificado (consola)
echo.
echo 📝 OTROS:
echo   8. Ejecutar EJEMPLOS programáticos
echo   9. Ejecutar PRUEBAS automatizadas
echo   0. Salir
echo.
set /p option="👉 Opción: "

if "%option%"=="1" (
    echo.
    echo 🚀 Iniciando servidor gRPC (puerto 50051)...
    echo.
    npm run server:grpc
) else if "%option%"=="2" (
    echo.
    echo � Iniciando servidor RMI (puerto 1099)...
    echo.
    npm run server:rmi
) else if "%option%"=="3" (
    echo.
    echo 🚀 Iniciando servidor .NET Remoting (puerto 8080)...
    echo.
    npm run server:dotnet
) else if "%option%"=="4" (
    echo.
    echo 🚀 Iniciando TODOS los servidores...
    echo.
    npm run server:all
) else if "%option%"=="5" (
    echo.
    echo � Iniciando interfaz gráfica...
    echo.
    npm run gui
) else if "%option%"=="6" (
    echo.
    echo 🖥️  Iniciando cliente gRPC...
    echo.
    npm run client:grpc
) else if "%option%"=="7" (
    echo.
    echo � Iniciando cliente unificado...
    echo.
    npm run client:unified
) else if "%option%"=="8" (
    echo.
    echo 📝 Ejecutando ejemplos...
    echo.
    npm run example
) else if "%option%"=="9" (
    echo.
    echo 🧪 Ejecutando pruebas...
    echo.
    npm test
) else if "%option%"=="0" (
    echo.
    echo 👋 Saliendo...
    exit
) else (
    echo.
    echo ❌ Opción no válida
    pause
)
