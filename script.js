/*
  ============================================================
  WEATHER CHANNEL · JAVASCRIPT
  ============================================================
  La idea general es simple:

  1. La persona escribe una ciudad.
  2. Pedimos el clima a OpenWeather con fetch().
  3. Convertimos la respuesta en una tarjeta.
  4. Mostramos la tarjeta en la página.

  No usamos jQuery: JavaScript moderno ya trae las herramientas
  que necesitamos y así el código es más fácil de seguir.
*/

/* ------------------------------------------------------------
   1. DATOS Y ELEMENTOS DE LA PÁGINA
------------------------------------------------------------ */

// Clave que identifica este proyecto ante OpenWeather.
// En una app real conviene restringirla desde la cuenta de la API,
// porque cualquier clave usada en el navegador puede verse.
const CLAVE_API = "95176c8edea30e33338e0eaddd53a916";

// Ciudades que pueden aparecer al abrir la página.
const CIUDADES_INICIALES = [
  "Buenos Aires",
  "Tokyo",
  "London",
  "New York",
  "Paris",
  "Sydney",
  "Berlin",
  "Rome",
  "Madrid",
  "Cairo",
  "Toronto",
  "Seoul",
];

// Guardamos los elementos HTML que vamos a usar varias veces.
const formulario = document.querySelector("#formulario-busqueda");
const inputCiudad = document.querySelector("#ciudad-input");
const grillaClima = document.querySelector("#grid-clima");
const mensaje = document.querySelector("#mensaje");
const cantidadCiudades = document.querySelector("#cantidad-ciudades");
const estadoVacio = document.querySelector("#estado-vacio");

// Un Set guarda valores sin repetir. Acá evita ciudades duplicadas.
const ciudadesEnPantalla = new Set();

/* ------------------------------------------------------------
   2. INICIO
------------------------------------------------------------ */

mostrarCiudadesIniciales();
actualizarResumen();

// Al enviar el formulario buscamos la ciudad escrita.
// Esto funciona igual con el botón y con la tecla Enter.
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); // Evita que la página se recargue.
  buscarCiudad(inputCiudad.value);
});

// Los botones rápidos tienen la ciudad guardada en data-ciudad.
document.querySelectorAll("[data-ciudad]").forEach((boton) => {
  boton.addEventListener("click", () => {
    buscarCiudad(boton.dataset.ciudad);
  });
});

/* ------------------------------------------------------------
   3. BUSCAR UNA CIUDAD
------------------------------------------------------------ */

async function buscarCiudad(textoEscrito) {
  const ciudad = textoEscrito.trim();

  // Primero revisamos que el texto tenga sentido.
  if (!esNombreValido(ciudad)) {
    mostrarMensaje(
      "Escribí el nombre de una ciudad usando solo letras, espacios o guiones.",
      true,
    );
    inputCiudad.focus();
    return;
  }

  // Mostramos una tarjeta temporal mientras llega la respuesta.
  const tarjetaCargando = crearTarjetaCargando(ciudad);
  grillaClima.prepend(tarjetaCargando);
  actualizarResumen();
  mostrarMensaje(`Buscando el clima de ${ciudad}…`);

  try {
    const datos = await pedirClima(ciudad);
    const claveCiudad = normalizarTexto(datos.name);

    // La API puede devolver el mismo lugar con otro nombre.
    // Por ejemplo: "Tokio" y "Tokyo" representan la misma ciudad.
    if (ciudadesEnPantalla.has(claveCiudad)) {
      tarjetaCargando.remove();
      mostrarMensaje(`${datos.name} ya está en pantalla. Probá con otra ciudad.`);
      return;
    }

    ciudadesEnPantalla.add(claveCiudad);
    tarjetaCargando.replaceWith(crearTarjetaClima(datos));
    inputCiudad.value = "";
    mostrarMensaje(`Listo: agregamos ${datos.name}.`);
  } catch (error) {
    tarjetaCargando.remove();
    mostrarMensaje(error.message, true);
  }

  actualizarResumen();
}

async function pedirClima(ciudad) {
  const parametros = new URLSearchParams({
    q: ciudad,
    appid: CLAVE_API,
    units: "metric", // Temperatura en grados Celsius.
    lang: "es", // Descripción en español.
  });

  const respuesta = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?${parametros}`,
  );

  // fetch no entra al catch cuando la ciudad no existe:
  // por eso revisamos respuesta.ok a mano.
  if (!respuesta.ok) {
    if (respuesta.status === 404) {
      throw new Error(`No encontramos “${ciudad}”. Revisá el nombre e intentá de nuevo.`);
    }

    throw new Error("No pudimos consultar el clima ahora. Intentá de nuevo en un momento.");
  }

  return respuesta.json();
}

/* ------------------------------------------------------------
   4. CREAR LAS TARJETAS
------------------------------------------------------------ */

function crearTarjetaClima(datos) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";
  tarjeta.dataset.clima = obtenerTipoDeClima(datos.weather[0].icon);

  const filaSuperior = document.createElement("div");
  filaSuperior.className = "fila-superior-tarjeta";

  const encabezado = document.createElement("div");
  encabezado.append(
    crearTexto("h3", datos.name, "ciudad"),
    crearTexto("p", `País: ${datos.sys.country}`, "pais"),
  );

  const botonEliminar = document.createElement("button");
  botonEliminar.className = "boton-eliminar";
  botonEliminar.type = "button";

  botonEliminar.append(crearIconoEliminar());
  botonEliminar.setAttribute("aria-label", `Quitar ${datos.name} de la pantalla`);
  botonEliminar.addEventListener("click", () => {
    ciudadesEnPantalla.delete(normalizarTexto(datos.name));
    tarjeta.remove();
    mostrarMensaje(`Quitamos ${datos.name}.`);
    actualizarResumen();
  });

  filaSuperior.append(encabezado, botonEliminar);

  const climaPrincipal = document.createElement("div");
  climaPrincipal.className = "clima-principal";

  const icono = document.createElement("img");
  icono.className = "icono-clima";
  icono.src = `https://openweathermap.org/img/wn/${datos.weather[0].icon}@2x.png`;
  icono.alt = ""; // La descripción escrita ya explica el clima.

  const temperaturaYDescripcion = document.createElement("div");
  temperaturaYDescripcion.append(
    crearTexto("p", `${Math.round(datos.main.temp)}°C`, "temperatura"),
    crearTexto("p", datos.weather[0].description, "descripcion"),
  );

  climaPrincipal.append(icono, temperaturaYDescripcion);

  // dl sirve para mostrar pares de nombre y valor:
  // por ejemplo, "Humedad" y "62%".
  const detalles = document.createElement("dl");
  detalles.className = "detalles";
  detalles.append(
    crearDetalle("Sensación", `${Math.round(datos.main.feels_like)}°C`),
    crearDetalle("Humedad", `${datos.main.humidity}%`),
    crearDetalle("Viento", `${Math.round(datos.wind.speed * 3.6)} km/h`),
  );

  tarjeta.append(filaSuperior, climaPrincipal, detalles);
  return tarjeta;
}

// La × no es una letra: es un dibujo SVG hecho con dos líneas.
// Así se ve igual en todos los dispositivos y queda bien centrada.
function crearIconoEliminar() {
  const espacioSvg = "http://www.w3.org/2000/svg";
  const icono = document.createElementNS(espacioSvg, "svg");
  icono.setAttribute("width", "16");
  icono.setAttribute("height", "16");
  icono.setAttribute("viewBox", "0 0 24 24");
  icono.setAttribute("fill", "none");
  icono.setAttribute("stroke", "currentColor");
  icono.setAttribute("stroke-width", "2");
  icono.setAttribute("stroke-linecap", "round");
  icono.setAttribute("aria-hidden", "true");

  // Cada path es una diagonal de la ×.
  const diagonalUno = document.createElementNS(espacioSvg, "path");
  diagonalUno.setAttribute("d", "M6 6l12 12");

  const diagonalDos = document.createElementNS(espacioSvg, "path");
  diagonalDos.setAttribute("d", "M18 6L6 18");

  icono.append(diagonalUno, diagonalDos);
  return icono;
}

function crearTarjetaCargando(ciudad) {
  // Un "esqueleto" es una tarjeta vacía con la misma forma que la final.
  // Así la página no salta cuando llegan los datos del clima.
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta tarjeta-cargando";
  tarjeta.setAttribute("aria-hidden", "true");
  tarjeta.title = `Cargando el clima de ${ciudad}`;

  const filaSuperior = document.createElement("div");
  filaSuperior.className = "fila-superior-tarjeta";
  filaSuperior.append(
    crearBloqueEsqueleto("esqueleto-ciudad"),
    crearBloqueEsqueleto("esqueleto-boton"),
  );

  const climaPrincipal = document.createElement("div");
  climaPrincipal.className = "clima-principal";

  const temperaturaYDescripcion = document.createElement("div");
  temperaturaYDescripcion.append(
    crearBloqueEsqueleto("esqueleto-temperatura"),
    crearBloqueEsqueleto("esqueleto-descripcion"),
  );

  climaPrincipal.append(
    crearBloqueEsqueleto("esqueleto-icono"),
    temperaturaYDescripcion,
  );

  const detalles = document.createElement("div");
  detalles.className = "detalles esqueleto-detalles";
  detalles.append(
    crearBloqueEsqueleto("esqueleto-detalle"),
    crearBloqueEsqueleto("esqueleto-detalle"),
    crearBloqueEsqueleto("esqueleto-detalle"),
  );

  tarjeta.append(filaSuperior, climaPrincipal, detalles);
  return tarjeta;
}

// Cada bloque gris del esqueleto se crea de la misma manera.
function crearBloqueEsqueleto(claseExtra) {
  const bloque = document.createElement("div");
  bloque.className = `esqueleto ${claseExtra}`;
  return bloque;
}

// Crea un elemento de texto sin usar innerHTML.
// textContent es más seguro porque trata el contenido como texto.
function crearTexto(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

function crearDetalle(nombre, valor) {
  const detalle = document.createElement("div");
  detalle.className = "detalle";
  detalle.append(crearTexto("dt", nombre, ""), crearTexto("dd", valor, ""));
  return detalle;
}

/* ------------------------------------------------------------
   5. FUNCIONES DE AYUDA
------------------------------------------------------------ */

function mostrarCiudadesIniciales() {
  // Mezclamos una copia para no modificar la lista original.
  const ciudadesMezcladas = [...CIUDADES_INICIALES].sort(() => Math.random() - 0.5);

  // Tomamos las primeras cuatro y reutilizamos la misma búsqueda.
  ciudadesMezcladas.slice(0, 4).forEach((ciudad) => {
    buscarCiudad(ciudad);
  });
}

function esNombreValido(texto) {
  // Permite letras con tildes, espacios, puntos, apóstrofos y guiones.
  return /^[\p{L}\s.'-]+$/u.test(texto);
}

function normalizarTexto(texto) {
  // "Córdoba" y "cordoba" quedan iguales para compararlas.
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function obtenerTipoDeClima(codigoIcono) {
  // OpenWeather usa códigos como "01d" para sol de día
  // y "10n" para lluvia de noche.
  const codigo = codigoIcono.slice(0, 2);
  const esDeDia = codigoIcono.endsWith("d");

  if (codigo === "01") return esDeDia ? "soleado" : "noche";
  if (["09", "10"].includes(codigo)) return "lluvia";
  if (codigo === "11") return "tormenta";
  if (codigo === "13") return "nieve";
  return "nublado";
}

function mostrarMensaje(texto, esError = false) {
  mensaje.textContent = texto;
  mensaje.classList.toggle("mensaje-error", esError);
}

function actualizarResumen() {
  const cantidad = ciudadesEnPantalla.size;
  const hayTarjetasCargando = grillaClima.querySelector(".tarjeta-cargando");

  cantidadCiudades.textContent = hayTarjetasCargando && cantidad === 0
    ? "Cargando…"
    : cantidad === 1
      ? "1 ciudad"
      : `${cantidad} ciudades`;

  // No mostramos el estado vacío mientras una ciudad está cargando.
  estadoVacio.hidden = cantidad !== 0 || Boolean(hayTarjetasCargando);
}
