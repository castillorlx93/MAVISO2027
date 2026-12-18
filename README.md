# Carga Lancha

App web liviana para la logística de carga por lancha: los marineros registran las guías (con fotos de la mercancía y de la remisión), el administrador las revisa, aprueba y envía al cliente, y los marineros registran la entrega en destino.

Esta versión guarda los datos en **Firebase** (Firestore + Authentication) y se publica gratis con **GitHub Pages**. Funciona con el plan gratuito de Firebase (Spark): las fotos se guardan comprimidas dentro de Firestore, así que no necesita Firebase Storage.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La aplicación completa (pantallas y lógica). |
| `firebase-config.js` | **Aquí pegas los datos de tu proyecto de Firebase.** |
| `adapter.js` | Conecta la app con Firebase. No hace falta tocarlo. |
| `firestore.rules` | Reglas de seguridad de la base de datos. **Cambia el correo del administrador.** |
| `lib/` | Librerías de Firebase (versión 13.5.1), incluidas para no depender de otro servidor. |

---

## Paso 1. Crear el proyecto en Firebase

1. Entra a <https://console.firebase.google.com> con tu cuenta de Google y pulsa **Crear un proyecto** (por ejemplo `carga-lancha`). Google Analytics no es necesario.
2. En el menú, **Compilación › Firestore Database › Crear base de datos**. Elige la ubicación más cercana (por ejemplo `southamerica-east1` o `us-east1`) y empieza en **modo de producción**.
3. En **Compilación › Authentication › Comenzar**, pestaña **Método de acceso**, activa:
   - **Correo electrónico/contraseña** (para el administrador).
   - **Anónimo** (para que los marineros entren con su clave de la app).
4. En **Authentication › Usuarios › Agregar usuario**, crea el usuario del administrador con tu correo y una contraseña (mínimo 6 caracteres). Con ese correo y esa contraseña entrarás como administrador.

## Paso 2. Copiar la configuración a la app

1. En Firebase: **⚙ Configuración del proyecto › General › Tus apps** y pulsa el ícono **`</>`** (App web). Ponle un nombre y regístrala (no marques Firebase Hosting).
2. Copia el bloque `firebaseConfig` que aparece (apiKey, authDomain, projectId, …).
3. Abre `firebase-config.js` y reemplaza los valores de ejemplo por los tuyos.

> Estos datos no son secretos; es normal que estén en el código. La seguridad la dan las reglas del paso 3.

## Paso 3. Publicar las reglas de seguridad

1. Abre `firestore.rules` y cambia `CORREO_DEL_ADMIN@ejemplo.com` por el correo del administrador del paso 1.4.
2. En Firebase: **Firestore Database › Reglas**, borra lo que hay, pega todo el contenido de `firestore.rules` y pulsa **Publicar**.

Qué permiten las reglas:
- **Administrador** (entra con correo y contraseña): puede crear, cambiar y borrar lanchas, clientes, marineros, tipos de carga y guías.
- **Marineros** (sesión anónima + su clave en la app): pueden registrar guías, subir fotos, registrar entregas y avanzar el consecutivo, pero no pueden cambiar catálogos ni borrar guías.

## Paso 4. Subir a GitHub y publicar con GitHub Pages

1. En <https://github.com/new> crea un repositorio (por ejemplo `carga-lancha`).
2. En el repositorio, **Add file › Upload files** y arrastra **todo el contenido** de esta carpeta (incluida la carpeta `lib`). Pulsa **Commit changes**.
3. Ve a **Settings › Pages**. En *Build and deployment*, elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**. Guarda.
4. En uno o dos minutos la app queda en `https://TU-USUARIO.github.io/carga-lancha/`.
5. En Firebase: **Authentication › Configuración › Dominios autorizados › Agregar dominio** y agrega `TU-USUARIO.github.io`.

> Si el repositorio es privado, GitHub Pages solo funciona con un plan de pago de GitHub. Con un repositorio público el código se puede ver, pero los datos siguen protegidos por las reglas de Firebase.

## Paso 5. Primer uso

1. Abre la app, pestaña **Administrador**, y entra con el correo y la contraseña del paso 1.4.
2. Crea las lanchas, los clientes, los marineros (con su clave) y los tipos de carga.
3. En **Ajustes** revisa el consecutivo de guías (número con el que empieza).
4. Comparte el enlace con los marineros: entran en la pestaña **Marinero** eligiendo su nombre y escribiendo su clave.

## Notas

- **Cambiar la contraseña del administrador:** en la app, **Ajustes › Cambiar contraseña** (si lo pide, sal y vuelve a entrar). Para cambiar el correo, hazlo en Firebase › Authentication y también en `firestore.rules`.
- **Capacidad del plan gratuito:** 1 GB en Firestore, unas 3.000 a 8.000 fotos según su tamaño, y 50.000 lecturas por día. Si se queda corto, Firebase avisa y se puede pasar al plan Blaze (pago por uso).
- **Copias de seguridad:** desde Firebase se pueden exportar los datos (Firestore › Importar/Exportar, requiere plan Blaze), o usar el botón **Exportar CSV** de la pestaña Guías.
- Las claves de los marineros son claves sencillas para identificar quién registra; no las uses como contraseñas importantes.
