# Premios GONTY · Votaciones

Formulario web para votar en los Premios GONTY de Games Online del Norte. El HTML vive en GitHub Pages y los votos se guardan en un Google Sheet a través de Google Apps Script (gratis, sin servidor).

## 1. Conectar el Google Sheet (5 min)

1. Crea un Google Sheet nuevo (ej. «GONTY Votos»).
2. Menú **Extensiones → Apps Script**. Borra lo que haya y pega el contenido de `apps-script/Code.gs`. Guarda.
3. **Implementar → Nueva implementación** → tipo **Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
4. Autoriza los permisos y copia la **URL de la aplicación web** (termina en `/exec`).
5. Abre `index.html` y pega la URL en:
   ```js
   const SCRIPT_URL = "https://script.google.com/macros/s/XXXX/exec";
   ```

Los votos llegan a la hoja **Votos** (una fila por persona) y el conteo se recalcula solo en la hoja **Resultados**, con porcentajes listos para la tarjeta de ganador.

> Si cambias el código de Apps Script, vuelve a implementar con **Gestionar implementaciones → Editar → Nueva versión**, o la URL seguirá usando el código viejo.

## 2. Publicar en GitHub Pages

1. Sube la carpeta completa (`index.html`, `img/`) a un repositorio.
2. **Settings → Pages → Deploy from a branch → main / root**.
3. Comparte el link `https://<usuario>.github.io/<repo>/`.

`apps-script/` y este README pueden quedarse en el repo; no exponen nada privado (la hoja solo es editable por ti).

## Reglas del voto

- Hay que votar en las **7 categorías** y poner nombre o gamertag.
- **Un voto por nombre**: el script rechaza nombres repetidos (sin importar mayúsculas ni acentos). El navegador también recuerda que ya votaste.
- Es un candado de confianza para una comunidad cerrada, no un sistema antitrampa: si alguien vota con un nombre falso, se ve en la hoja y se borra la fila.

## Editar nominados

Las categorías y nominados están en el arreglo `CATS` dentro de `index.html`. Cada nominado es `['Nombre', 'archivo_de_imagen']`, y la imagen va en `img/nom/`. Si renombras un nominado después de que haya votos, el conteo los tomará como distintos.
