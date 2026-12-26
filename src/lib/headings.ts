export function headingId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export function getSections(markdown: string) {
  const sections: { id: string; title: string }[] = [];
  let inCode = false;
  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) inCode = !inCode;
    if (inCode || !line.startsWith("## ")) continue;
    const title = line.slice(3).replace(/[`*]/g, "").trim();
    sections.push({ id: headingId(title), title });
  }
  return sections;
}
