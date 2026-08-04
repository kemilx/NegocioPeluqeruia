# Navaja & Nube

Este es el proyecto que utilicé para la tarea de pruebas automatizadas. Es una
página sencilla para manejar las citas de una peluquería. Tiene inicio de sesión,
registro de citas y búsqueda de clientes. Los datos se guardan en el navegador,
así que no hace falta configurar una base de datos.

## Cómo abrir la página

Se necesita Node.js. Desde la carpeta del proyecto se ejecuta:

```powershell
npm start
```

Después se abre `http://127.0.0.1:4173` en el navegador.

Para iniciar sesión:

- Usuario: `admin`
- Contraseña: `Navaja2026`

## Pruebas

Las pruebas están hechas en C# con Selenium WebDriver y NUnit. Para ejecutarlas
se necesita .NET 8 y Google Chrome:

```powershell
dotnet test .\SeleniumTests\SeleniumTests.csproj
```

En total son 15 pruebas, tres para cada historia de usuario: una prueba correcta,
una negativa y una de límites. Al terminar se guardan el reporte y las capturas en
la carpeta `SeleniumTests/artifacts`.

Las historias utilizadas en Jira también están copiadas en la carpeta
`documentacion` para tenerlas como referencia.
