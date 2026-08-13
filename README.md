# Memorias de Cálculo Estructural — MVP (Parámetros NSR-10)

App web para agilizar la redacción de la sección de **parámetros sísmicos NSR-10**
(Aa, Av, Fa, Fv, grupo de uso, coeficiente de importancia, sistema estructural R₀,
φₐ, φₚ, φᵣ y R) dentro de las memorias de cálculo estructural, y exportar el
resultado a Word (.docx).

## ⚠️ Importante

Los valores de Fa/Fv (tablas A.2.4-3 y A.2.4-4) y R₀ (tabla A.3-3) incluidos en
`lib/nsr10.js` son valores de referencia para agilizar el diligenciamiento del
formulario. **El ingeniero responsable debe verificarlos contra el texto vigente
de la NSR-10 y el estudio de suelos del proyecto** antes de emitir la memoria
final. Todos los campos sugeridos son editables en el formulario.

## Estructura del proyecto

```
memorias-app/
├── server.js              # servidor Express + endpoints API
├── lib/
│   ├── nsr10.js            # tablas y catálogos NSR-10
│   ├── textGenerator.js    # generación de párrafos según tipo de estructura
│   └── docxBuilder.js      # construcción del archivo Word con la librería "docx"
└── public/
    ├── index.html          # formulario
    ├── app.js               # lógica de frontend (vanilla JS)
    └── styles.css
```

## Correr localmente

```bash
npm install
node server.js
```

Abre http://localhost:3000

## Desplegar con tu propio link (gratis)

**Opción recomendada: Railway o Render** (mejor que Vercel para apps Express con estado en servidor):

1. Crea un repositorio en GitHub y sube esta carpeta.
2. Entra a https://railway.app o https://render.com, conecta tu cuenta de GitHub.
3. Selecciona "New Project" → "Deploy from GitHub repo" → elige el repositorio.
4. El "Start command" es `node server.js` (Railway/Render lo detectan solo desde `package.json`).
5. En unos minutos te dan un link público tipo `https://tu-app.up.railway.app`.

**Alternativa: Vercel** (funciona pero requiere adaptar `server.js` a funciones
serverless — puedo ayudarte a convertirlo si prefieres esa ruta).

## Próximos pasos sugeridos (siguientes módulos del MVP)

1. Descripción del proyecto y geometría (portada, introducción) según tipo de estructura.
2. Cargas y combinaciones: tabla editable + redacción automática.
3. Subida de imágenes/pantallazos y tablas de Excel, insertadas en el punto exacto
   de cada sección del documento final.
4. Selector de "proyecto guardado" para reutilizar y editar memorias ya generadas
   (requiere base de datos simple, ej. SQLite o Postgres en Railway).
5. Ajustar el estilo del .docx exportado para calcar 1:1 tu plantilla (fuente,
   numeración de títulos, tabla de contenido automática, encabezado/pie de página).
