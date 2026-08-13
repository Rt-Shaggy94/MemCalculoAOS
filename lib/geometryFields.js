// Definición de campos de geometría según el tipo de estructura.
// Cada campo: { id, label, type: 'number'|'text'|'select', unit?, options? }

const CAMPOS_COMUNES = [
  { id: "uso", label: "Uso de la edificación", type: "text", placeholder: "Ej. vivienda unifamiliar, oficinas, almacenamiento" },
  { id: "descripcionBreve", label: "Descripción breve del proyecto", type: "textarea", placeholder: "1-3 líneas de contexto del proyecto" },
];

const CAMPOS_POR_TIPO = {
  casa_concreto: [
    { id: "areaConstruida", label: "Área construida (m²)", type: "number" },
    { id: "numNiveles", label: "N.° de niveles", type: "number" },
    { id: "alturaEntrepiso", label: "Altura típica de entrepiso (m)", type: "number" },
    { id: "sistemaEntrepiso", label: "Sistema de entrepiso", type: "select",
      options: ["Losa maciza en concreto", "Losa aligerada", "Placa fácil / losa nervada"] },
    { id: "sistemaCubierta", label: "Sistema de cubierta", type: "select",
      options: ["Losa de concreto", "Cubierta liviana (teja sobre estructura metálica)"] },
  ],
  casa_metalica: [
    { id: "areaConstruida", label: "Área construida (m²)", type: "number" },
    { id: "numNiveles", label: "N.° de niveles", type: "number" },
    { id: "alturaEntrepiso", label: "Altura típica de entrepiso (m)", type: "number" },
    { id: "sistemaEntrepiso", label: "Sistema de entrepiso", type: "select",
      options: ["Steel deck (lámina colaborante)", "Placa colaborante", "Entrepiso en madera"] },
    { id: "perfileria", label: "Perfilería principal", type: "select",
      options: ["Perfiles laminados en caliente", "Perfiles conformados en frío (PTC/Q-Truss)", "Perfiles armados soldados"] },
  ],
  edificio_concreto: [
    { id: "numNiveles", label: "N.° de niveles sobre rasante", type: "number" },
    { id: "numSotanos", label: "N.° de sótanos", type: "number" },
    { id: "alturaTotal", label: "Altura total de la edificación (m)", type: "number" },
    { id: "areaPorPiso", label: "Área típica por piso (m²)", type: "number" },
    { id: "luzTipica", label: "Luz típica entre ejes (m)", type: "number" },
    { id: "sistemaEntrepiso", label: "Sistema de entrepiso", type: "select",
      options: ["Losa maciza en concreto", "Losa aligerada en una dirección", "Losa aligerada en dos direcciones (waffle)", "Losa postensada"] },
  ],
  edificio_metalico: [
    { id: "numNiveles", label: "N.° de niveles sobre rasante", type: "number" },
    { id: "numSotanos", label: "N.° de sótanos", type: "number" },
    { id: "alturaTotal", label: "Altura total de la edificación (m)", type: "number" },
    { id: "areaPorPiso", label: "Área típica por piso (m²)", type: "number" },
    { id: "luzTipica", label: "Luz típica entre ejes (m)", type: "number" },
    { id: "sistemaEntrepiso", label: "Sistema de entrepiso", type: "select",
      options: ["Steel deck (lámina colaborante)", "Placa colaborante sobre vigueta metálica"] },
    { id: "perfileria", label: "Perfilería principal", type: "select",
      options: ["Perfiles laminados en caliente", "Perfiles armados soldados", "Perfiles tubulares (HSS)"] },
  ],
  bodega: [
    { id: "areaConstruida", label: "Área construida (m²)", type: "number" },
    { id: "alturaLibre", label: "Altura libre bajo cercha/viga (m)", type: "number" },
    { id: "luzPorticos", label: "Luz de pórticos (m)", type: "number" },
    { id: "separacionPorticos", label: "Separación entre pórticos (m)", type: "number" },
    { id: "tipoCubierta", label: "Tipo de cubierta", type: "select",
      options: ["Cercha metálica", "Viga de alma llena", "Cubierta autoportante"] },
  ],
  tanque: [
    { id: "capacidad", label: "Capacidad de almacenamiento (m³)", type: "number" },
    { id: "diametro", label: "Diámetro (m)", type: "number" },
    { id: "alturaTanque", label: "Altura (m)", type: "number" },
    { id: "material", label: "Material", type: "select", options: ["Concreto reforzado", "Acero"] },
    { id: "tipoApoyo", label: "Tipo de apoyo", type: "select",
      options: ["Superficial (a nivel del terreno)", "Enterrado", "Elevado sobre torre"] },
  ],
  solo_cimentacion: [
    { id: "tipoCimentacion", label: "Tipo de cimentación", type: "select",
      options: ["Zapatas aisladas", "Zapatas combinadas", "Losa de cimentación", "Pilotes", "Zapatas + vigas de amarre"] },
    { id: "profundidadDesplante", label: "Profundidad de desplante (m)", type: "number" },
    { id: "capacidadPortante", label: "Capacidad portante admisible asumida (kPa)", type: "number" },
  ],
};

function camposPara(tipoEstructura) {
  return [...CAMPOS_COMUNES, ...(CAMPOS_POR_TIPO[tipoEstructura] || [])];
}

module.exports = { CAMPOS_COMUNES, CAMPOS_POR_TIPO, camposPara };
