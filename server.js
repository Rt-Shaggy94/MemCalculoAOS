const express = require("express");
const path = require("path");
const {
  GRUPOS_USO,
  SISTEMAS_R0,
  PHI_A_OPCIONES,
  PHI_P_OPCIONES,
  PHI_R_OPCIONES,
  TIPOS_ESTRUCTURA,
  PERFILES_SUELO,
  calcularFa,
  calcularFv,
} = require("./lib/nsr10");
const { metodoAnalisisTexto, coeficienteRTexto, calcularR } = require("./lib/textGenerator");
const { camposPara } = require("./lib/geometryFields");
const { descripcionProyectoTexto, geometriaTexto } = require("./lib/geometryText");
const { buildDocx } = require("./lib/docxBuilder");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Catálogo de opciones para poblar los <select> del formulario
app.get("/api/catalogo", (req, res) => {
  res.json({
    tiposEstructura: TIPOS_ESTRUCTURA,
    gruposUso: Object.entries(GRUPOS_USO).map(([id, v]) => ({ id, ...v })),
    sistemasR0: SISTEMAS_R0,
    phiA: PHI_A_OPCIONES,
    phiP: PHI_P_OPCIONES,
    phiR: PHI_R_OPCIONES,
    perfilesSuelo: PERFILES_SUELO,
  });
});

// Calcula Fa/Fv sugeridos y R, y devuelve los párrafos generados (para vista previa en vivo)
app.post("/api/generar", (req, res) => {
  const body = req.body;

  const sistema = SISTEMAS_R0.find((s) => s.id === body.sistemaId);
  const r0 = body.sistemaId === "otro" ? Number(body.r0Manual) : sistema?.r0;

  const phiA = Number(body.phiA);
  const phiP = Number(body.phiP);
  const phiR = Number(body.phiR);
  const r = calcularR({ r0, phiA, phiP, phiR });

  const grupo = GRUPOS_USO[body.grupoUso];
  const coefI = grupo ? grupo.coefI : Number(body.coefIManual || 1.0);

  const faSugerido = calcularFa(body.perfilSuelo, Number(body.aa));
  const fvSugerido = calcularFv(body.perfilSuelo, Number(body.av));

  const textoMetodo = metodoAnalisisTexto({
    tipoEstructura: body.tipoEstructura,
    metodoAnalisis: body.metodoAnalisis,
    perfilSuelo: body.perfilSuelo,
    coefI,
    numPisos: body.numPisos,
    ciudad: body.ciudad,
  });

  const textoR = coeficienteRTexto({
    sistemaId: body.sistemaId,
    sistemaLabelManual: body.sistemaLabelManual,
    r0,
    phiA,
    phiP,
    phiR,
    r,
  });

  res.json({
    faSugerido,
    fvSugerido,
    coefI,
    r0,
    r,
    textoMetodo,
    textoR,
  });
});

// Devuelve los campos de geometría correspondientes al tipo de estructura elegido
app.get("/api/campos-geometria/:tipoEstructura", (req, res) => {
  res.json({ campos: camposPara(req.params.tipoEstructura) });
});

// Genera los párrafos de "Descripción del proyecto" y "Geometría"
app.post("/api/generar-geometria", (req, res) => {
  const { tipoEstructura, proyecto, ciudad, uso, descripcionBreve, campos } = req.body;

  const textoDescripcion = descripcionProyectoTexto({ proyecto, ciudad, tipoEstructura, uso, descripcionBreve });
  const textoGeometria = geometriaTexto({ tipoEstructura, campos: campos || {} });

  res.json({ textoDescripcion, textoGeometria });
});

// Genera y descarga el .docx con las secciones generadas
app.post("/api/exportar-docx", async (req, res) => {
  try {
    const { meta, sections } = req.body;
    const buffer = await buildDocx({ meta, sections });
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    res.setHeader("Content-Disposition", 'attachment; filename="memoria_calculo.docx"');
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "No se pudo generar el documento", detail: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Memorias de cálculo app escuchando en puerto ${PORT}`));
