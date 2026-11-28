# AMIRA · Boutique de moda

Sistema web para administrar una boutique de ropa. Permite ver el catálogo de prendas, registrar pedidos, revisar su historial y cancelarlos o marcarlos como entregados.

Proyecto del **Examen Final** de la materia **Tecnologías de Internet** (válido para el segundo y tercer parcial).

**Estudiante:** Amalia Rocha Coria

---

## ¿Qué se puede hacer en AMIRA?

- **Ver el catálogo** de prendas con foto, precio y unidades disponibles.
- **Buscar** prendas escribiendo y **filtrarlas** por categoría. Las dos cosas funcionan al mismo tiempo.
- **Ordenar** las prendas por nombre o por precio, y marcar las que más te gustan como **favoritas** ♥.
- **Armar un pedido** eligiendo la talla y la cantidad de cada prenda.
- **Registrar el pedido** con los datos del cliente. El sistema revisa que haya stock suficiente y lo descuenta.
- **Revisar el historial** de pedidos y filtrarlos por estado.
- **Ver el detalle** de cada pedido y **cancelarlo** (las unidades vuelven al stock) o **marcarlo como entregado**.
- **Agregar prendas nuevas** al catálogo, con su foto.

## Pantallas

| Pantalla | Dirección | Para qué sirve |
|---|---|---|
| Catálogo (inicio) | `/catalogo` | Ver, buscar, filtrar y elegir prendas |
| Agregar prenda | `/agregar-prenda` | Registrar una prenda nueva |
| Nuevo pedido | `/nuevo-pedido` | Revisar lo elegido y registrar el pedido |
| Historial | `/pedidos` | Ver todos los pedidos y filtrarlos por estado |
| Detalle del pedido | `/pedidos/1` | Ver un pedido y cambiar su estado (el número es el del pedido) |

## Reglas del sistema

- No se puede pedir más unidades de las que hay en stock.
- Al registrar un pedido, el stock baja. Al cancelarlo, el stock se recupera.
- Todo pedido nuevo empieza en estado **Pendiente**.
- Un pedido pendiente se puede **cancelar** o **marcar como entregado**. Una vez hecho, ya no se puede cambiar.
- El celular del cliente debe tener 8 dígitos y empezar con 6 o 7.

---

## Antes de instalar

Necesitas tener instalado:

1. **Node.js** (versión LTS, la recomendada). Se descarga en https://nodejs.org
2. **Git**. Se descarga en https://git-scm.com
3. Un navegador, de preferencia **Google Chrome**.

Para comprobar que están instalados, abre una terminal y escribe:

```bash
node -v
git --version
```

Si ambos muestran un número de versión, todo está listo.

> **Si usas Windows** y la terminal dice que la ejecución de scripts está deshabilitada, escribe esto una vez y vuelve a intentar:
> ```bash
> Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
> ```

## Instalación paso a paso

**1. Descarga el proyecto**

```bash
git clone https://github.com/amalia25rc/amira.git
```

**2. Entra a la carpeta del proyecto**

```bash
cd amira
```

**3. Instala lo necesario** (tarda uno o dos minutos)

```bash
npm install
```

**4. Inicia la aplicación**

```bash
npm start
```

**5. Ábrela en el navegador**

Entra a http://localhost:4200

Si el puerto 4200 estuviera ocupado, la terminal preguntará si quieres usar otro. Responde que sí y abre la dirección que te muestre.

**6. Para detenerla**, vuelve a la terminal y presiona `Ctrl + C`.

---

## Cómo probarla rápido

1. En el **Catálogo**, agrega una o dos prendas al pedido.
2. Entra a **Nuevo pedido**, escribe el nombre y un celular (por ejemplo `71234567`) y confirma.
3. Ve a **Pedidos**, abre el pedido con **Ver detalle** y pruébalo con **Marcar como entregado** o **Cancelar pedido**.
4. Vuelve al **Catálogo** y mira cómo cambió el stock.

## ¿Dónde se guardan los datos?

Los datos se guardan en el propio navegador, usando **IndexedDB**. No hace falta internet para guardarlos, ni servidor, ni una base de datos aparte.

- La primera vez que se abre la página se cargan **12 prendas de ejemplo**. Esto ocurre una sola vez.
- Los pedidos, el stock y los favoritos **se conservan** aunque cierres y abras el navegador.
- Cada navegador guarda sus propios datos.
- **Para empezar de cero:** presiona `F12` → pestaña **Application** (Aplicación) → **IndexedDB** → clic derecho en `amira-db` → **Delete database**, y recarga la página.

Las tipografías se descargan de Google Fonts. Sin internet, la página funciona igual pero con letras de respaldo.

---

## Tecnologías usadas

- **Angular 22**: para construir la página y sus pantallas.
- **Bootstrap 5**: para el diseño y para que se vea bien también en el celular.
- **IndexedDB**: para guardar los datos dentro del navegador.
- **TypeScript**: el lenguaje con el que está escrito el código.

## Cómo está organizado el proyecto

```
src/app/
├── pages/        Las pantallas (catálogo, nuevo pedido, historial, detalle...)
├── components/   Piezas reutilizables (tarjeta de prenda, etiqueta de estado)
├── services/     Guardado de datos (tienda) y pedido en armado (carrito)
└── models/       Cómo es una prenda y cómo es un pedido
public/prendas/   Fotos de las prendas
```

## Colores de la marca

| Color | Código |
|---|---|
| Guindo | `#450809` |
| Dorado | `#D6A21E` |
| Camel | `#DCC7AC` |