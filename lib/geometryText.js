const NOMBRE_ESTRUCTURA = {
  casa_concreto: "una vivienda en sistema estructural de concreto reforzado",
  casa_metalica: "una vivienda en sistema estructural metálico",
  edificio_concreto: "un edificio en sistema estructural de concreto reforzado",
  edificio_metalico: "un edificio en sistema estructural metálico",
  bodega: "una bodega de uso industrial/almacenamiento",
  tanque: "un tanque de almacenamiento",
  solo_cimentacion: "el diseño de la cimentación",
};

// Frases por campo: cómo se redacta cada valor dentro del párrafo de geometría.
const FRASES_CAMPO = {
  areaConstruida: (v) => `un área construida aproximada de ${v} m²`,
  numNiveles: (v) => `${v} nivel(es)`,
  numSotanos: (v) => Number(v) > 0 ? `${v} sótano(s)` : null,
  alturaEntrepiso: (v) => `una altura típica de entrepiso de ${v} m`,
  alturaTotal: (v) => `una altura total aproximada de ${v} m`,
  areaPorPiso: (v) => `un área típica por piso de ${v} m²`,
  luzTipica: (v) => `luces típicas entre ejes del orden de ${v} m`,
  sistemaEntrepiso: (v) => `un sistema de entrepiso en ${v.toLowerCase()}`,
  sistemaCubierta: (v) => `sistema de cubierta en ${v.toLowerCase()}`,
  perfileria: (v) => `perfilería principal en ${v.toLowerCase()}`,
  alturaLibre: (v) => `una altura libre bajo cercha de ${v} m`,
  luzPorticos: (v) => `pórticos con luz de ${v} m`,
  separacionPorticos: (v) => `separación entre pórticos de ${v} m`,
  tipoCubierta: (v) => `cubierta tipo ${v.toLowerCase()}`,
  capacidad: (v) => `una capacidad de almacenamiento de ${v} m³`,
  diametro: (v) => `un diámetro de ${v} m`,
  alturaTanque: (v) => `una altura de ${v} m`,
  material: (v) => `construido en ${v.toLowerCase()}`,
  tipoApoyo: (v) => `de tipo ${v.toLowerCase()}`,
  tipoCimentacion: (v) => `un sistema de cimentación tipo ${v.toLowerCase()}`,
  profundidadDesplante: (v) => `una profundidad de desplante de ${v} m`,
  capacidadPortante: (v) => `una capacidad portante admisible asumida de ${v} kPa`,
};

function unirFrases(frases) {
  const limpias = frases.filter(Boolean);
  if (limpias.length === 0) return "";
  if (limpias.length === 1) return limpias[0];
  return `${limpias.slice(0, -1).join(", ")} y ${limpias[limpias.length - 1]}`;
}

function descripcionProyectoTexto({ proyecto, ciudad, tipoEstructura, uso, descripcionBreve }) {
  const tipoNombre = NOMBRE_ESTRUCTURA[tipoEstructura] || "la estructura objeto de este documento";

  let texto = `El presente documento contiene la memoria de cálculo estructural correspondiente a${
    proyecto ? ` "${proyecto}"` : " el proyecto"
  }${ciudad ? `, ubicado en ${ciudad}` : ""}. El proyecto corresponde a ${tipoNombre}`;

  if (uso) texto += `, destinado a uso de ${uso.toLowerCase()}`;
  texto += `.`;

  if (descripcionBreve) {
    texto += ` ${descripcionBreve.trim()}`;
  }

  texto += ` En este documento se presenta el desarrollo y los criterios empleados para el diseño estructural del proyecto, de acuerdo con los lineamientos establecidos en el Reglamento Colombiano de Construcción Sismo Resistente NSR-10.`;

  return texto;
}

function geometriaTexto({ tipoEstructura, campos }) {
  const tipoNombre = NOMBRE_ESTRUCTURA[tipoEstructura] || "la estructura";
  const frases = Object.entries(campos)
    .filter(([id]) => FRASES_CAMPO[id])
    .map(([id, v]) => (v !== undefined && v !== null && v !== "" ? FRASES_CAMPO[id](v) : null))
    .filter(Boolean);

  if (frases.length === 0) {
    return `A continuación se describen las características geométricas de ${tipoNombre}.`;
  }

  return `En cuanto a su geometría, el proyecto cuenta con ${unirFrases(frases)}. Estas características geométricas son la base sobre la cual se definen las solicitaciones de carga y el modelo estructural utilizado en el análisis y diseño que se presenta en las siguientes secciones.`;
}

module.exports = { descripcionProyectoTexto, geometriaTexto };
