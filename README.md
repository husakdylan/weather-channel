# Weather Channel

Aplicación web para consultar el clima actual de distintas ciudades y compararlas en tarjetas.

## Qué hace

- Muestra cuatro ciudades al abrir la página.
- Permite buscar una ciudad con el botón **Ver clima** o con la tecla Enter.
- Ofrece atajos para Buenos Aires, Madrid, Tokio y Nueva York.
- Muestra temperatura, descripción, sensación térmica, humedad y viento.
- Evita agregar dos veces la misma ciudad.
- Permite quitar cada tarjeta.
- Explica con mensajes claros qué pasó si una ciudad no existe o si falla la consulta.
- Se adapta a celular, tablet y computadora.

## Tecnologías

- HTML para el contenido.
- CSS para el diseño responsive.
- JavaScript moderno, sin jQuery, para pedir y mostrar los datos.
- API de OpenWeather para obtener el clima.

## Cómo está organizado

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Título, buscador, botones rápidos y espacio para las tarjetas. |
| `style.css` | Colores, tarjetas, buscador y diseño para cada tamaño de pantalla. |
| `script.js` | Búsqueda, llamada a la API, creación de tarjetas y mensajes. |

El código tiene comentarios en español y está dividido en secciones para que sea más fácil seguirlo si estás empezando.

## Cómo probarlo

Podés abrir `index.html` en el navegador. Para trabajar como en un proyecto real, también podés levantar un servidor local desde esta carpeta:

```bash
python3 -m http.server 8000
```

Después abrí <http://localhost:8000>.

## Idea para seguir aprendiendo

En `script.js`, seguí el recorrido de `buscarCiudad()`: valida el texto, llama a `pedirClima()` y después crea la tarjeta con `crearTarjetaClima()`. Esas tres funciones muestran el flujo principal de la aplicación.
