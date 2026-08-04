# Historias preparadas para Jira o Azure DevOps

Importante: este archivo sirve como borrador. Las cinco historias deben registrarse
individualmente en Jira o Azure DevOps con acceso público.

## HU-01 - Iniciar sesión como administrador

**Como** administrador del negocio, **quiero** iniciar sesión con mis credenciales
**para** acceder de forma controlada al panel de gestión.

### Criterios de aceptación

1. Con el usuario `admin` y la contraseña `Navaja2026`, el sistema muestra el panel.
2. El usuario admite un máximo de 30 caracteres y la contraseña un máximo de 50.
3. Al cerrar sesión, el sistema vuelve a mostrar la pantalla de acceso.

### Criterios de rechazo

1. Credenciales incorrectas no permiten entrar y muestran un mensaje claro.
2. Usuario o contraseña vacíos no permiten enviar el formulario.

### Pruebas relacionadas

- Camino feliz: `CredencialesValidas_PermitenIngresar`.
- Negativa: `ContrasenaIncorrecta_MuestraError`.
- Límite: `UsuarioMayorAlMaximo_SeLimitaATreintaCaracteres`.

## HU-02 - Crear una cita

**Como** administrador, **quiero** registrar una cita **para** reservar un servicio a
un cliente.

### Criterios de aceptación

1. Una cita válida guarda cliente, teléfono, barbero, fecha, hora y servicio.
2. Después de guardar, la cita aparece en la agenda de la fecha seleccionada.
3. El nombre admite entre 2 y 60 caracteres y las notas hasta 200.

### Criterios de rechazo

1. No se guarda una cita sin nombre, teléfono, fecha, hora o servicio.
2. El teléfono debe respetar el formato numérico con guiones y un máximo de 12 caracteres.

### Pruebas relacionadas

- Camino feliz: `DatosValidos_CreanUnaCita`.
- Negativa: `ClienteVacio_NoPermiteCrearLaCita`.
- Límite: `ClienteConSesentaCaracteres_SeAcepta`.

## HU-03 - Consultar clientes

**Como** administrador, **quiero** buscar clientes por nombre o teléfono **para**
consultar rápidamente su información.

### Criterios de aceptación

1. La sección Clientes muestra los clientes derivados de las citas registradas.
2. Una búsqueda parcial por nombre muestra las coincidencias.
3. Una búsqueda por el teléfono completo de 12 caracteres encuentra al cliente exacto.

### Criterios de rechazo

1. Si no existe coincidencia, el sistema muestra el estado `Sin resultados`.
2. La búsqueda no debe inventar ni mostrar clientes no relacionados.

### Pruebas relacionadas

- Camino feliz: `NombreExistente_MuestraElCliente`.
- Negativa: `NombreInexistente_MuestraSinResultados`.
- Límite: `TelefonoCompleto_DeDoceCaracteresEncuentraCoincidenciaExacta`.

## HU-04 - Actualizar una cita

**Como** administrador, **quiero** editar una cita **para** corregir o actualizar los
datos de la reserva.

### Criterios de aceptación

1. El formulario de edición carga los datos actuales de la cita.
2. Al guardar datos válidos, la agenda muestra la información actualizada.
3. Se aceptan notas de hasta exactamente 200 caracteres.

### Criterios de rechazo

1. No se permite guardar la edición dejando vacío un campo obligatorio.
2. Los cambios inválidos no deben reemplazar los datos existentes.

### Pruebas relacionadas

- Camino feliz: `CambioDeNombre_ActualizaLaCita`.
- Negativa: `NombreVacio_NoPermiteActualizar`.
- Límite: `NotasDeDoscientosCaracteres_SeGuardanCompletas`.

## HU-05 - Eliminar una cita

**Como** administrador, **quiero** eliminar una cita **para** retirar reservas que ya
no deben permanecer en la agenda.

### Criterios de aceptación

1. El sistema solicita confirmación antes de eliminar.
2. Al confirmar, la cita desaparece y las demás permanecen intactas.
3. Es posible eliminar la única cita que coincide con un cliente específico sin afectar otras.

### Criterios de rechazo

1. Al cancelar la confirmación, la cita debe conservarse sin cambios.
2. La eliminación no debe afectar citas diferentes a la seleccionada.

### Pruebas relacionadas

- Camino feliz: `ConfirmarEliminacion_QuitaLaCita`.
- Negativa: `CancelarConfirmacion_ConservaLaCita`.
- Límite: `EliminarUnicaCitaConNombreEspecifico_NoAfectaLasDemas`.
