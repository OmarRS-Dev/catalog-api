# EvorEZ

EvorEZ es un marketplace monolítico: Spring Boot sirve tanto la API REST como la interfaz web responsive. Los visitantes pueden explorar productos y filtrar por categoría; los negocios pueden solicitar una cuenta y, tras su aprobación, iniciar sesión y administrar sus propios productos. Solo los negocios verificados aparecen en el catálogo.

Al registrar un negocio se solicita el enlace de inserción de Google Maps. En Google Maps se obtiene desde **Compartir → Insertar un mapa → Copiar HTML**; pega en EvorEZ el valor de `src` del iframe. Los negocios existentes pueden agregarlo desde su panel, en "Ubicación y contacto". Esa misma sección permite guardar un teléfono para llamadas y otro para WhatsApp con clave de país (por ejemplo, `526121234567`). Los detalles de cada producto muestran el mapa y habilitan los enlaces de contacto cuando están disponibles.

## Configuración

Copia `.env.example` a `.env` y completa tus valores. Define `ADMIN_USERNAME` y `ADMIN_PASSWORD` con credenciales privadas para el administrador; al ingresarlas en el mismo formulario de inicio de sesión se abrirá la revisión de solicitudes. Cambia también `JWT_SECRET` por una clave aleatoria de al menos 32 caracteres. No compartas ni subas `.env`.

Los negocios recién registrados quedan **pendientes** y no pueden iniciar sesión ni publicar productos hasta que el administrador los apruebe. El administrador puede aprobarlos o rechazarlos desde **Solicitudes de negocios**. Al actualizar una base existente, los negocios registrados previamente también quedan pendientes de revisión.

Para subir imágenes necesitas una cuenta de Cloudinary; en su consola encontrarás **Cloud name**, **API Key** y **API Secret**. Colócalos en:

```env
CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

La aplicación nunca envía las credenciales de Cloudinary al navegador. Cada negocio sube sus imágenes dentro de `EvorEZ/Negocios/{id}/logo` y `EvorEZ/Negocios/{id}/productos`. Las URLs de entrega usan `f_auto` y `q_auto:good`: Cloudinary sirve el formato moderno apropiado al navegador y ajusta la compresión automáticamente. Las fotos de producto se limitan a 1200 × 1200 px y los logos a 512 × 512 px. Las imágenes ya existentes de Cloudinary también reciben estas transformaciones al mostrarse en la web. El registro sube el logo junto con la solicitud. Se aceptan JPG, PNG, WEBP y GIF, con un tamaño máximo configurable mediante `IMAGE_MAX_FILE_SIZE` (5 MB por defecto).

`.env` está excluido de Git; no compartas ni subas ese archivo.

Para usar los PNG propios de la marca, colócalos en `src/main/resources/static/images/` con estos nombres:

- `evorez-icon.png` para el icono de pestaña (64 × 64 px recomendado).
- `evorez-logo.png` para el logo de la esquina superior izquierda (fondo transparente recomendado).

La app conserva el SVG de respaldo del logo si el PNG todavía no está en esa carpeta.

## Ejecutar

Requiere Java 21 y MySQL. Configura la conexión a MySQL y el resto de valores en `.env`; después inicia la aplicación:

```bash
bash mvnw spring-boot:run
```

Abre <http://localhost:9020/> para el marketplace. Las imágenes requieren credenciales válidas de Cloudinary; el resto del catálogo puede seguir consultándose sin configurarlas.
