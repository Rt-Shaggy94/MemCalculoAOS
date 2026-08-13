// Tablas de referencia NSR-10 (Título A).
// IMPORTANTE: Estos valores son de referencia para agilizar el diligenciamiento.
// El ingeniero responsable debe verificarlos contra el texto vigente de la NSR-10
// y el estudio de suelos del proyecto antes de incluirlos en la memoria final.

const GRUPOS_USO = {
  I: { label: "I - Estructuras de ocupación normal", coefI: 1.0 },
  II: { label: "II - Estructuras de ocupación especial", coefI: 1.1 },
  III: { label: "III - Edificaciones indispensables", coefI: 1.25 },
  IV: { label: "IV - Edificaciones indispensables (esenciales)", coefI: 1.5 },
};

// Tabla A.3-3 (simplificada) - Coeficiente de capacidad de disipación de energía básico R0
// según sistema estructural. Se listan los sistemas más comunes; "OTRO" permite
// ingresar un valor manual para sistemas no listados.
const SISTEMAS_R0 = [
  { id: "porticos_concreto_des", label: "Pórticos resistentes a momento en concreto - DES", r0: 7.0 },
  { id: "porticos_concreto_dmo", label: "Pórticos resistentes a momento en concreto - DMO", r0: 5.0 },
  { id: "porticos_concreto_dmi", label: "Pórticos resistentes a momento en concreto - DMI", r0: 2.5 },
  { id: "dual_concreto_des", label: "Sistema combinado (dual) en concreto - DES", r0: 7.0 },
  { id: "dual_concreto_dmo", label: "Sistema combinado (dual) en concreto - DMO", r0: 5.0 },
  { id: "muros_concreto_des", label: "Muros de carga en concreto estructural - DES", r0: 5.0 },
  { id: "muros_concreto_dmo", label: "Muros de carga en concreto estructural - DMO", r0: 4.0 },
  { id: "porticos_metalicos_des", label: "Pórticos resistentes a momento metálicos - DES", r0: 7.0 },
  { id: "porticos_metalicos_dmo", label: "Pórticos resistentes a momento metálicos - DMO", r0: 4.5 },
  { id: "porticos_metalicos_arriostrados_des", label: "Pórticos metálicos arriostrados concéntricamente - DES", r0: 6.0 },
  { id: "porticos_metalicos_arriostrados_dmo", label: "Pórticos metálicos arriostrados concéntricamente - DMO", r0: 3.25 },
  { id: "mamposteria_reforzada_des", label: "Muros de mampostería reforzada - DES", r0: 4.5 },
  { id: "mamposteria_confinada", label: "Muros de mampostería confinada", r0: 2.5 },
  { id: "mamposteria_parcialmente_reforzada", label: "Muros de mampostería parcialmente reforzada", r0: 1.5 },
  { id: "voladizo_metalico", label: "Sistema de columnas en voladizo - metálico", r0: 2.5 },
  { id: "voladizo_concreto", label: "Sistema de columnas en voladizo - concreto", r0: 2.5 },
  { id: "otro", label: "Otro (ingresar valor manual)", r0: null },
];

// Factores de reducción por irregularidad (valores típicos de referencia, Tablas A.3-6, A.3-7, A.3-8)
const PHI_A_OPCIONES = [
  { id: "sin_irregularidad_altura", label: "Sin irregularidad en altura", value: 1.0 },
  { id: "irregularidad_1a_1b", label: "Irregularidad de piso débil / piso flexible (1aA/1bA)", value: 0.9 },
  { id: "irregularidad_2a_2b", label: "Irregularidad de masa / geométrica (2aA/2bA)", value: 0.9 },
  { id: "irregularidad_multiple", label: "Múltiples irregularidades en altura", value: 0.8 },
];

const PHI_P_OPCIONES = [
  { id: "sin_irregularidad_planta", label: "Sin irregularidad en planta", value: 1.0 },
  { id: "torsional", label: "Irregularidad torsional (no extrema)", value: 0.9 },
  { id: "torsional_extrema", label: "Irregularidad torsional extrema", value: 0.8 },
  { id: "retroceso_esquinas", label: "Retroceso en esquinas", value: 0.9 },
  { id: "discontinuidad_diafragma", label: "Discontinuidad en el diafragma", value: 0.9 },
  { id: "desplazamiento_planos", label: "Desplazamiento del plano de acción", value: 0.9 },
  { id: "sistemas_no_paralelos", label: "Sistemas no paralelos", value: 0.9 },
];

const PHI_R_OPCIONES = [
  { id: "con_redundancia", label: "Con redundancia (cumple requisitos mínimos)", value: 1.0 },
  { id: "sin_redundancia", label: "Ausencia de redundancia", value: 0.75 },
];

// Tabla A.2.4-3 (Fa) simplificada - coeficiente de amplificación por periodo corto
// Filas: perfil de suelo. Columnas: Aa <=0.1, 0.2, 0.3, 0.4, >=0.5
const TABLA_FA = {
  A: [0.8, 0.8, 0.8, 0.8, 0.8],
  B: [1.0, 1.0, 1.0, 1.0, 1.0],
  C: [1.2, 1.2, 1.1, 1.0, 1.0],
  D: [1.6, 1.4, 1.2, 1.1, 1.0],
  E: [2.5, 1.7, 1.2, 0.9, 0.9],
};

// Tabla A.2.4-4 (Fv) simplificada - coeficiente de amplificación por periodo intermedio
const TABLA_FV = {
  A: [0.8, 0.8, 0.8, 0.8, 0.8],
  B: [1.0, 1.0, 1.0, 1.0, 1.0],
  C: [1.7, 1.6, 1.5, 1.4, 1.3],
  D: [2.4, 2.0, 1.8, 1.6, 1.5],
  E: [3.5, 3.2, 2.8, 2.4, 2.4],
};

const AA_AV_BREAKPOINTS = [0.1, 0.2, 0.3, 0.4, 0.5];

function lookupF(table, perfil, valor) {
  if (!table[perfil]) return null; // p.ej. perfil F -> estudio particular
  const row = table[perfil];
  let idx = AA_AV_BREAKPOINTS.findIndex((bp) => valor <= bp);
  if (idx === -1) idx = AA_AV_BREAKPOINTS.length - 1;
  return row[idx];
}

function calcularFa(perfil, aa) {
  return lookupF(TABLA_FA, perfil, aa);
}

function calcularFv(perfil, av) {
  return lookupF(TABLA_FV, perfil, av);
}

const TIPOS_ESTRUCTURA = [
  { id: "casa_concreto", label: "Casa en concreto" },
  { id: "casa_metalica", label: "Casa metálica" },
  { id: "edificio_concreto", label: "Edificio en concreto" },
  { id: "edificio_metalico", label: "Edificio metálico" },
  { id: "bodega", label: "Bodega" },
  { id: "tanque", label: "Tanque" },
  { id: "solo_cimentacion", label: "Solo cimentación" },
];

const PERFILES_SUELO = ["A", "B", "C", "D", "E", "F"];

module.exports = {
  GRUPOS_USO,
  SISTEMAS_R0,
  PHI_A_OPCIONES,
  PHI_P_OPCIONES,
  PHI_R_OPCIONES,
  TIPOS_ESTRUCTURA,
  PERFILES_SUELO,
  calcularFa,
  calcularFv,
};
