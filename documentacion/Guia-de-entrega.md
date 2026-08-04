# Guía de ejecución y entrega

## Ejecutar las pruebas

Desde la raíz del proyecto:

```powershell
dotnet test .\SeleniumTests\SeleniumTests.csproj
```

La aplicación se inicia y se detiene automáticamente. Selenium Manager administra el
controlador de Chrome; no se utiliza Selenium IDE.

## Evidencias generadas

Después de ejecutar, revisar:

- `SeleniumTests/artifacts/reporte.html`.
- `SeleniumTests/artifacts/screenshots/`.

## Guion sugerido para el video

1. Mostrar brevemente el repositorio y la estructura `SeleniumTests`.
2. Explicar las cinco historias registradas en Jira o Azure DevOps.
3. Ejecutar `dotnet test .\SeleniumTests\SeleniumTests.csproj`.
4. Mostrar que las 15 pruebas terminan correctamente.
5. Abrir el reporte HTML y algunas capturas automáticas.
6. Publicar el video en YouTube o OneDrive con acceso público.

## Texto en línea de la plataforma

Pegar únicamente los tres enlaces públicos:

1. Repositorio de GitHub.
2. Tablero de Jira o Azure DevOps.
3. Video de YouTube o OneDrive.

Comprobar los tres enlaces en una ventana privada antes de entregar. No modificar el
repositorio, el tablero ni el video después de la fecha límite.
