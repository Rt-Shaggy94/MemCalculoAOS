const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} = require("docx");

const FONT = "Century Gothic";

function heading(text, number) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 300, after: 200 },
    children: [
      new TextRun({
        text: `${number}. ${text}`.toUpperCase(),
        bold: true,
        font: FONT,
        size: 26,
      }),
    ],
  });
}

function bodyParagraph(text) {
  return text.split("\n").map(
    (line) =>
      new Paragraph({
        spacing: { after: 160 },
        alignment: AlignmentType.JUSTIFIED,
        children: [new TextRun({ text: line, font: FONT, size: 22 })],
      })
  );
}

function titlePage({ proyecto, ubicacion, autor, cargo, fecha }) {
  const centered = (text, opts = {}) =>
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [new TextRun({ text, bold: true, font: FONT, size: 28, ...opts })],
    });

  return [
    centered("MEMORIAS DE CÁLCULO ESTRUCTURAL"),
    centered(proyecto || ""),
    centered(ubicacion || ""),
    new Paragraph({ text: "", spacing: { after: 2000 } }),
    centered(autor || ""),
    centered(cargo || ""),
    centered(fecha || ""),
  ];
}

async function buildDocx({ meta, sections }) {
  const children = [...titlePage(meta)];

  sections.forEach((s, i) => {
    children.push(heading(s.title, i + 1));
    children.push(...bodyParagraph(s.text));
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 }, // US Letter
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

module.exports = { buildDocx };
