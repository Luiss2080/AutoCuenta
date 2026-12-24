# Imágenes para generar con Codex — AutoCuenta

> Objetivo: que AutoCuenta tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos, y un catálogo propio (tipos de vehículo y
> categorías de gasto).

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en vehículos, placas, llantas,
surtidores, bidones, carteles ni ropa: las placas van lisas, sin caracteres, y los vehículos son genéricos, sin
emblemas de fabricantes), sin rostros realistas identificables, sin marcas de agua. El verde no debe ser el color
dominante (es el de CrucePass). Alta definición, bordes limpios.
```

## 2. Concepto visual

Una **flota pequeña de trabajo en una ciudad boliviana** (Santa Cruz o Cochabamba): un taxi ámbar, un micro de
servicio urbano y una moto de reparto estacionados en un garaje o parada de barrio, con una **libreta de cuentas ámbar
con un check** y monedas, que representa la liquidación diaria del chofer. Luz de atardecer cálida, asfalto gris
grafito. Las personas, si aparecen, son pequeñas, de espaldas o de perfil, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#EAB308` | Ámbar taxi: carrocería, libreta, brillos |
| `secundario` | `#A16207` | Ámbar profundo: sombras, inicio del degradado |
| `claro` | `#FDE047` | Brillos y reflejos |
| `suave` | `#FEF9C3` | Cielo claro, fondos suaves |
| `oscuro` | `#1C1917` | Asfalto grafito: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F5F5F4` | Color al que se funden las curvas inferiores |
| acento | `#F97316` | Solo en luces de freno, conos y pequeños destellos |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en AutoCuenta |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: taxi ámbar 3D con una libreta con check y monedas, arco grafito |
| `cabecera_login.png` | 841×535 | `cabeceras/cabecera-login.png`: parada con taxi, micro y moto a la derecha |
| `pie_login.png` (ola petróleo con skyline) | 841×255 | `cabeceras/pie-login.png`: ola grafito con silueta de avenida |
| `cabecera_estudiante.png` | 841×375 | `cabeceras/cabecera-inicio.png`: garaje con vehículos a la derecha |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola ámbar) |
| Ilustraciones de bienvenida y vacíos | — | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `tipos/*` (4 tipos de vehículo) y `categorias/*` (10 categorías de gasto) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el
código, así no hay faltas de ortografía generadas por la IA.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** `app.json` (`icon`), logo del login, del Inicio y del comprobante PDF.

```
Ícono de aplicación móvil para "AutoCuenta", una app de cuentas para dueños de taxis, micros y motos. Estilo
ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano, de tres
cuartos, un taxi compacto ámbar #EAB308 con reflejos #FDE047, faros encendidos y una luz de techo lisa sin texto. Delante
del taxi, una libreta de cuentas ámbar profundo #A16207 entreabierta con un check blanco grueso en la tapa y dos
monedas doradas apiladas.

Fondo del cuadrado: degradado diagonal de ámbar profundo #A16207 (abajo a la izquierda) a ámbar #EAB308 (arriba a la
derecha), con un brillo suave arriba. Un arco grueso grafito #1C1917 con un filo brillante ámbar claro recorre el borde
inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave. Se tiene que entender a 48 px: el taxi y la libreta con check son lo principal.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage` con `backgroundColor: "#A16207"`.

```
El mismo símbolo del ícono de AutoCuenta: un taxi compacto ámbar #EAB308 de tres cuartos con una libreta ámbar
profundo con check blanco y dos monedas delante, estilo 3D semirrealista brillante. Fondo completamente transparente
(PNG con canal alfa): sin cuadrado ni degradado. El símbolo centrado ocupa como máximo el 60% central del lienzo.
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 · **Fondo:** opaco
- **Uso:** `app.json` → plugin `expo-splash-screen` (fondo `#A16207`).

```
Pantalla de carga vertical para la app móvil "AutoCuenta". Fondo en degradado vertical de ámbar profundo #A16207
(abajo) a ámbar #EAB308 (arriba), con ondas curvas sutiles y un brillo claro en el centro. En el centro exacto, el
ícono de la app (cuadrado redondeado con el taxi ámbar y la libreta con check) con un halo de luz #FEF9C3. En el
tercio inferior, la silueta muy tenue de una avenida con un micro, un taxi y una moto en ámbar oscuro, y una línea
curva fina grafito #1C1917 que cruza de lado a lado.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

### 5.5 Marca del comprobante (PDF) — `marca/recibo-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado del comprobante de liquidación y del reporte de ganancia.

```
Franja decorativa horizontal muy ancha para el encabezado de un comprobante impreso. Estilo vectorial limpio y sobrio.
A la izquierda, espacio libre. En la mitad derecha, ondas curvas suaves que entran desde el borde derecho: una ámbar
#EAB308, una ámbar profundo #A16207 con transparencia y una línea fina grafito #1C1917. Detrás, el contorno lineal muy
tenue de un taxi y una moneda en #FEF9C3. Fondo completamente transparente. Debe verse bien impreso en blanco y negro.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 · **Fondo:** opaco

```
Ilustración de cabecera horizontal para el inicio de sesión de una app de cuentas de taxis, micros y motos, estilo
fotografía semirrealista muy pulida, como un render publicitario.

Mitad derecha: una parada de barrio boliviana al atardecer: un taxi ámbar #EAB308 estacionado, detrás un micro urbano
blanco con franja ámbar y una moto de reparto con caja trasera lisa; una vereda con un árbol y una casa de dos pisos.
Todos los vehículos genéricos, placas lisas sin caracteres.

Mitad izquierda: casi vacía. Cielo en degradado de #FEF9C3 a blanco, con la silueta muy tenue de edificios. Esta zona
queda reservada para el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia blanca #FFFFFF que sube de izquierda a derecha y tapa la
base de la escena. Sobre el borde de la curva, una franja fina ámbar #EAB308 y otra ámbar profundo #A16207 con brillo.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 · **Fondo:** opaco

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo vectorial pulido con volumen suave. Arriba:
color #F5F5F4 liso. Desde la izquierda nace una ola amplia que llena la parte inferior con un degradado de grafito
#1C1917 (abajo a la izquierda) a marrón ámbar oscuro #713F12 (derecha). Sobre el borde superior corren dos líneas
curvas finas brillantes: una ámbar #EAB308 y otra ámbar claro #FDE047. Dentro de la ola, a la derecha, la silueta muy
tenue de una avenida con un micro y un taxi, al 20% de opacidad. Centro de la zona oscura liso y despejado.
Proporción final muy panorámica (aprox. 3,3:1).
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 · **Fondo:** opaco

```
Banner horizontal para la cabecera de la pantalla principal de una app de cuentas de flota, estilo fotografía
semirrealista muy pulida. Lado derecho (40%): el interior de un garaje pequeño con un taxi ámbar #EAB308 de frente,
una moto de reparto a su lado, una llanta apoyada en la pared y una mesa con una libreta abierta y monedas. Luz cálida.
Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de ámbar profundo #A16207 (arriba a la izquierda) a
ámbar #CA8A04 hacia la derecha, sin objetos, con contraste suficiente para texto blanco. Borde inferior: una curva
suave y amplia en #F5F5F4 que sube levemente hacia la derecha, con una línea fina ámbar claro #FDE047 encima.
```

### 6.4 Curva decorativa de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente

```
Elemento decorativo vectorial: una ola suave que entra desde la esquina inferior derecha y sube en curva hacia la
izquierda, ocupando el cuarto inferior derecho del lienzo. Degradado de ámbar #EAB308 a ámbar claro #FDE047, con un
borde superior brillante y una segunda ola más fina y transparente detrás. El resto del lienzo completamente
transparente. Estilo plano con volumen sutil, bordes nítidos.
```

---

## 7. Ilustraciones y bienvenida (800×500 y 800×800, fondo transparente)

```
Ilustración para una app de cuentas de taxis, micros y motos, estilo 3D suave de ícono (volumen redondeado, brillos
sutiles), fondo completamente transparente (PNG con alfa). Paleta estricta: ámbar #EAB308, ámbar profundo #A16207,
ámbar claro #FDE047, crema #FEF9C3, grafito #1C1917 para detalles oscuros y naranja #F97316 solo en pequeños detalles.
Composición centrada con margen del 10%.

Escena: {ESCENA}
```

| Archivo | Medida | Escena |
|---|---|---|
| `bienvenida/bienvenida-flota.png` | 800×800 | Un taxi ámbar, un micro y una moto de reparto en fila, con una ficha de chofer (silueta sin rostro) y una llave. Paso 1: tu flota y tus choferes. |
| `bienvenida/bienvenida-entrega.png` | 800×800 | Una mano entregando billetes lisos y monedas sobre una libreta ámbar abierta con un check y un calendario pequeño. Paso 2: la entrega del día. |
| `bienvenida/bienvenida-ganancia.png` | 800×800 | Un gráfico de barras ámbar que sube con una flecha, delante un taxi pequeño y una pila de monedas. Paso 3: ganancia real por vehículo. |
| `ilustraciones/bienvenida-flota.png` | 800×500 | Un garaje pequeño con un taxi ámbar y una libreta abierta con check. Uso: registro de flota nueva. |
| `ilustraciones/liquidacion.png` | 800×500 | Un comprobante de papel con renglones lisos, un sello circular con check y un teléfono al lado. Uso: comprobante de liquidación. |
| `ilustraciones/respaldo.png` | 800×500 | Una libreta ámbar entrando en una nube con una flecha y un escudo con check. Uso: respaldo. |
| `ilustraciones/ganancia.png` | 800×500 | Tres columnas de monedas de distinta altura, cada una con un vehículo pequeño delante (taxi, micro, moto) y un trofeo sobre la más alta. Uso: ranking de vehículos. |

## 8. Estados vacíos (600×600, fondo transparente)

```
Ilustración de estado vacío para una app móvil de cuentas de flota, estilo 3D suave de ícono, amigable y simple, que se
lea a 140 px. Fondo completamente transparente (PNG con alfa). Paleta estricta: ámbar #EAB308, ámbar profundo #A16207,
ámbar claro #FDE047, crema #FEF9C3 y grafito #1C1917. Composición centrada con 12% de margen.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `vacios/vacio-vehiculos.png` | Un espacio de estacionamiento vacío con líneas ámbar y un cono, y un signo «+» suave. |
| `vacios/vacio-choferes.png` | Una gorra de chofer y un volante con la silueta de una persona sin rostro y un signo «+». |
| `vacios/vacio-entregas.png` | Una libreta ámbar abierta con renglones vacíos, un lápiz y una moneda. |
| `vacios/vacio-gastos.png` | Un bidón de combustible liso y una llave inglesa sobre un recibo en blanco. |
| `vacios/vacio-saldos.png` | Una alcancía ámbar con un check pequeño y confeti: cuenta al día. |
| `vacios/vacio-liquidaciones.png` | Un comprobante en blanco con un sello sin tinta y un clip. |
| `vacios/vacio-busqueda.png` | Una lupa ámbar sobre una libreta con un signo de pregunta suave. |
| `vacios/vacio-reporte.png` | Un gráfico de barras vacío con un taxi pequeño de juguete y una hoja de calendario. |
| `vacios/vacio-avisos.png` | Una campanita ámbar tranquila con un check pequeño y estrellitas suaves. |
| `vacios/vacio-favoritos.png` | Una estrella ámbar grande sobre una llave de auto, con un signo «+» suave. |
| `vacios/vacio-ayuda.png` | Un globo de chat ámbar con un signo de pregunta suave y una llave de auto al lado. |
| `vacios/vacio-usuarios.png` | Un gafete ámbar con la silueta de una persona y un signo «+». |

## 9. Catálogo propio (400×400, fondo transparente)

```
Ícono de catálogo para una app de cuentas de flota, estilo 3D suave brillante, como una familia de íconos coherente:
objetos agrupados sobre un disco crema muy claro #FEF9C3 con sombra suave. Todo genérico, sin texto ni marcas. Fondo
completamente transparente fuera del disco. Composición centrada con 10% de margen.

Objeto: {OBJETO}
```

| Archivo | Objeto |
|---|---|
| `tipos/taxi.png` | Un taxi compacto ámbar de tres cuartos con luz de techo lisa. |
| `tipos/micro.png` | Un micro urbano blanco con franja ámbar, de tres cuartos. |
| `tipos/moto.png` | Una moto de reparto con caja trasera ámbar lisa. |
| `tipos/camioneta.png` | Una camioneta de carga pequeña ámbar con la carrocería abierta vacía. |
| `categorias/combustible.png` | Un surtidor de combustible genérico con la manguera y una gota ámbar. |
| `categorias/mantenimiento.png` | Una llave inglesa y un destornillador cruzados sobre un engranaje. |
| `categorias/repuestos.png` | Una batería de auto lisa, una bujía y un filtro. |
| `categorias/llantas.png` | Una llanta con su aro y una bomba de aire. |
| `categorias/lavado.png` | Un balde con espuma, una esponja y gotas de agua. |
| `categorias/seguro.png` | Un escudo ámbar con un check delante de un auto pequeño. |
| `categorias/impuestos.png` | Un documento con un sello circular y una placa lisa sin caracteres. |
| `categorias/multas.png` | Un silbato y una boleta lisa con un cono. |
| `categorias/parqueo.png` | Una señal de estacionamiento lisa (solo un rectángulo azul sin letras) con una barrera. |
| `categorias/otros.png` | Una caja de herramientas ámbar cerrada con una linterna. |

---

## Lista de control al recibir las imágenes

- [ ] Colores de la paleta (ámbar, ámbar profundo, crema y grafito), sin verde dominante.
- [ ] Sin texto, logos reales, emblemas de fabricantes ni caracteres en las placas.
- [ ] Zonas libres despejadas (izquierda de las cabeceras, centro del pie).
- [ ] Las curvas inferiores terminan en `#F5F5F4` o en blanco, según la imagen.
- [ ] Los PNG transparentes tienen alfa real (sin cuadriculado ni fondo blanco); esquinas negras redondeadas → se rellenan.
- [ ] Cada archivo pesa menos de 500 KB.
- [ ] Un commit por imagen («Imagen: <nombre>») y otro por cada cambio de código que la use.
