let catalogo = null;
let camposGeometriaActuales = [];

// Secciones generadas, en el orden final del documento. Cada módulo escribe
// en su propia llave para poder regenerarse sin duplicar ni desordenar.
const secciones = {
  descripcion: null, // { title, text }
  geometria: null,
  metodo: null,
  r: null,
};
const ORDEN_SECCIONES = ["descripcion", "geometria", "metodo", "r"];

const $ = (id) => document.getElementById(id);

function fillSelect(select, items, { valueKey = "id", labelKey = "label" } = {}) {
  select.innerHTML = items
    .map((it) => `<option value="${it[valueKey]}">${it[labelKey]}</option>`)
    .join("");
}

async function init() {
  const res = await fetch("/api/catalogo");
  catalogo = await res.json();

  fillSelect($("tipoEstructura"), catalogo.tiposEstructura);
  fillSelect($("grupoUso"), catalogo.gruposUso);
  fillSelect($("perfilSuelo"), catalogo.perfilesSuelo.map((p) => ({ id: p, label: `Tipo ${p}` })));
  fillSelect($("sistemaId"), catalogo.sistemasR0);
  fillSelect($("phiA"), catalogo.phiA.map((o) => ({ id: o.value, label: `${o.label} (${o.value})` })));
  fillSelect($("phiP"), catalogo.phiP.map((o) => ({ id: o.value, label: `${o.label} (${o.value})` })));
  fillSelect($("phiR"), catalogo.phiR.map((o) => ({ id: o.value, label: `${o.label} (${o.value})` })));

  updateCoefI();
  toggleSistemaManual();
  await cargarCamposGeometria();

  $("grupoUso").addEventListener("change", updateCoefI);
  $("sistemaId").addEventListener("change", toggleSistemaManual);
  $("tipoEstructura").addEventListener("change", cargarCamposGeometria);
  $("aa").addEventListener("change", sugerirFaFv);
  $("av").addEventListener("change", sugerirFaFv);
  $("perfilSuelo").addEventListener("change", sugerirFaFv);
  $("btnGenerarGeometria").addEventListener("click", generarGeometria);
  $("btnGenerar").addEventListener("click", generarSismico);
  $("btnExportar").addEventListener("click", exportarDocx);
}

// ---------- Módulo 2: descripción y geometría ----------

async function cargarCamposGeometria() {
  const tipo = $("tipoEstructura").value;
  const res = await fetch(`/api/campos-geometria/${tipo}`);
  const data = await res.json();
  camposGeometriaActuales = data.campos.filter((c) => !["uso", "descripcionBreve"].includes(c.id));
  renderCamposGeometria();
}

function renderCamposGeometria() {
  const cont = $("camposGeometria");
  cont.innerHTML = camposGeometriaActuales
    .map((c) => {
      const id = `geo_${c.id}`;
      if (c.type === "select") {
        const opts = c.options.map((o) => `<option value="${o}">${o}</option>`).join("");
        return `<label>${c.label}<select id="${id}">${opts}</select></label>`;
      }
      const type = c.type === "number" ? "number" : "text";
      return `<label>${c.label}<input id="${id}" type="${type}" placeholder="${c.placeholder || ""}" /></label>`;
    })
    .join("");
}

function leerCamposGeometria() {
  const valores = {};
  camposGeometriaActuales.forEach((c) => {
    const el = $(`geo_${c.id}`);
    if (el) valores[c.id] = el.value;
  });
  return valores;
}

async function generarGeometria() {
  const body = {
    tipoEstructura: $("tipoEstructura").value,
    proyecto: $("proyecto").value,
    ciudad: $("ciudad").value,
    uso: $("uso").value,
    descripcionBreve: $("descripcionBreve").value,
    campos: leerCamposGeometria(),
  };

  const res = await fetch("/api/generar-geometria", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    alert("No se pudo generar la descripción/geometría.");
    return;
  }

  const result = await res.json();
  secciones.descripcion = { title: "Descripción general del proyecto", text: result.textoDescripcion };
  secciones.geometria = { title: "Geometría de la estructura", text: result.textoGeometria };

  renderPreview();
}

// ---------- Módulo 3-4: parámetros sísmicos NSR-10 y coeficiente R ----------

function updateCoefI() {
  const grupo = catalogo.gruposUso.find((g) => g.id === $("grupoUso").value);
  $("coefI").value = grupo ? grupo.coefI.toFixed(2) : "";
}

function toggleSistemaManual() {
  const esManual = $("sistemaId").value === "otro";
  $("sistemaManualWrap").classList.toggle("hidden", !esManual);
  $("r0ManualWrap").classList.toggle("hidden", !esManual);
}

function sugerirFaFv() {
  const perfil = $("perfilSuelo").value;
  const aa = Number($("aa").value);
  const av = Number($("av").value);
  if (!perfil || Number.isNaN(aa) || Number.isNaN(av)) return;

  const breakpoints = [0.1, 0.2, 0.3, 0.4, 0.5];
  const tablaFa = { A: [0.8,0.8,0.8,0.8,0.8], B:[1,1,1,1,1], C:[1.2,1.2,1.1,1.0,1.0], D:[1.6,1.4,1.2,1.1,1.0], E:[2.5,1.7,1.2,0.9,0.9] };
  const tablaFv = { A: [0.8,0.8,0.8,0.8,0.8], B:[1,1,1,1,1], C:[1.7,1.6,1.5,1.4,1.3], D:[2.4,2.0,1.8,1.6,1.5], E:[3.5,3.2,2.8,2.4,2.4] };

  const idxOf = (v) => { let i = breakpoints.findIndex((bp) => v <= bp); return i === -1 ? breakpoints.length - 1 : i; };

  if (tablaFa[perfil]) $("fa").value = tablaFa[perfil][idxOf(aa)];
  if (tablaFv[perfil]) $("fv").value = tablaFv[perfil][idxOf(av)];
}

function readForm() {
  return {
    proyecto: $("proyecto").value,
    ciudad: $("ciudad").value,
    tipoEstructura: $("tipoEstructura").value,
    numPisos: $("numPisos").value,
    autor: $("autor").value,
    cargo: $("cargo").value,
    grupoUso: $("grupoUso").value,
    coefIManual: $("coefI").value,
    perfilSuelo: $("perfilSuelo").value,
    metodoAnalisis: $("metodoAnalisis").value,
    aa: $("aa").value,
    av: $("av").value,
    fa: $("fa").value,
    fv: $("fv").value,
    sistemaId: $("sistemaId").value,
    sistemaLabelManual: $("sistemaLabelManual").value,
    r0Manual: $("r0Manual").value,
    phiA: $("phiA").value,
    phiP: $("phiP").value,
    phiR: $("phiR").value,
  };
}

async function generarSismico() {
  const data = readForm();
  const res = await fetch("/api/generar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    alert("No se pudo generar la vista previa. Revisa que los campos numéricos estén completos.");
    return;
  }

  const result = await res.json();
  $("rCalculado").value = Number.isFinite(result.r) ? result.r.toFixed(3) : "";

  secciones.metodo = { title: "Método de análisis sísmico empleado", text: result.textoMetodo };
  secciones.r = { title: "Coeficiente de capacidad de disipación de energía", text: result.textoR };

  renderPreview();
}

// ---------- Vista previa + export ----------

function renderPreview() {
  const preview = $("preview");
  const listas = ORDEN_SECCIONES.map((k) => secciones[k]).filter(Boolean);

  if (listas.length === 0) {
    preview.innerHTML = `<p class="placeholder">Completa el formulario y genera cada módulo para ver la vista previa.</p>`;
    $("btnExportar").disabled = true;
    return;
  }

  preview.innerHTML = listas
    .map((s, i) => `<h3>${i + 1}. ${s.title.toUpperCase()}</h3><p>${escapeHtml(s.text)}</p>`)
    .join("");

  $("btnExportar").disabled = false;
}

function escapeHtml(str) {
  return str.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
}

async function exportarDocx() {
  const listas = ORDEN_SECCIONES.map((k) => secciones[k]).filter(Boolean);
  if (listas.length === 0) return;

  const data = readForm();

  const res = await fetch("/api/exportar-docx", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      meta: {
        proyecto: data.proyecto,
        ubicacion: data.ciudad,
        autor: data.autor,
        cargo: data.cargo,
        fecha: new Date().toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" }),
      },
      sections: listas,
    }),
  });

  if (!res.ok) {
    alert("No se pudo generar el archivo Word.");
    return;
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "memoria_calculo.docx";
  a.click();
  URL.revokeObjectURL(url);
}

init();
