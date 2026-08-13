const { GRUPOS_USO, SISTEMAS_R0 } = require("./nsr10");

// Sustantivo/frase con la que cada tipo de estructura se nombra dentro de los párrafos.
const NOMBRE_ESTRUCTURA = {
  casa_concreto: "la vivienda",
  casa_metalica: "la vivienda",
  edificio_concreto: "el edificio",
  edificio_metalico: "el edificio",
  bodega: "la bodega",
  tanque: "el tanque",
  solo_cimentacion: "la cimentación",
};

function metodoAnalisisTexto({ tipoEstructura, metodoAnalisis, perfilSuelo, coefI, numPisos, ciudad }) {
  const nombre = NOMBRE_ESTRUCTURA[tipoEstructura] || "la estructura";
  const metodoLargo =
    metodoAnalisis === "estatico"
      ? "análisis estático equivalente, descrito en el capítulo A.4 MÉTODO DE LA FUERZA HORIZONTAL EQUIVALENTE"
      : "análisis dinámico, descrito en el capítulo A.5 MÉTODO DEL ANÁLISIS DINÁMICO";

  let intro = `El método por utilizar es el ${metodoLargo} del reglamento colombiano de construcción sismo resistente NSR-10, considerando el perfil del suelo sobre el cual se ubica ${nombre} como Tipo ${perfilSuelo}.`;

  if (tipoEstructura === "solo_cimentacion") {
    intro += ` El presente documento se limita a la verificación de la cimentación; las solicitaciones sísmicas se obtienen de la estructura soportada, cuyo diseño se referencia por aparte.`;
  } else if (tipoEstructura === "tanque") {
    intro += ` Adicionalmente se consideran los efectos hidrodinámicos del fluido almacenado sobre las paredes y la base del tanque, de acuerdo con los lineamientos aplicables del Título A.`;
  }

  intro += ` Según el uso de la edificación se emplea un coeficiente de importancia de ${coefI.toFixed(2)}.`;

  if (ciudad) {
    intro += ` El proyecto se ubica en ${ciudad}, Colombia.`;
  }

  if (numPisos && !["solo_cimentacion", "tanque"].includes(tipoEstructura)) {
    intro += ` ${nombre.charAt(0).toUpperCase() + nombre.slice(1)} consta de ${numPisos} nivel(es).`;
  }

  return intro;
}

function coeficienteRTexto({ sistemaId, r0, phiA, phiP, phiR, r, sistemaLabelManual }) {
  const sistema = SISTEMAS_R0.find((s) => s.id === sistemaId);
  const nombreSistema = sistemaId === "otro" ? sistemaLabelManual || "el sistema estructural definido" : sistema?.label;

  let texto = `Para edificaciones irregulares el valor de R₀ debe multiplicarse por φₐ, φₚ y φᵣ para obtener R.\n\n`;
  texto += `Coeficiente de disipación de energía básico: R₀ = ${r0.toFixed(2)} (${nombreSistema}).\n\n`;
  texto += `Coeficientes de reducción de capacidad de disipación de energía:\n`;
  texto += `- Irregularidad en altura: φₐ = ${phiA.toFixed(2)}\n`;
  texto += `- Irregularidad en planta: φₚ = ${phiP.toFixed(2)}\n`;
  texto += `- Ausencia de redundancia: φᵣ = ${phiR.toFixed(2)}\n\n`;
  texto += `R = ${r0.toFixed(2)} x ${phiA.toFixed(2)} x ${phiP.toFixed(2)} x ${phiR.toFixed(2)} = ${r.toFixed(3)}\n\n`;
  texto += `Así que el coeficiente de disipación de energía es R = ${r.toFixed(3)}.`;

  return texto;
}

function calcularR({ r0, phiA, phiP, phiR }) {
  return r0 * phiA * phiP * phiR;
}

module.exports = { metodoAnalisisTexto, coeficienteRTexto, calcularR };
