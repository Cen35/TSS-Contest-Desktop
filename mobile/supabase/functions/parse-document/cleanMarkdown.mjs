export function cleanMarkdown(text){
  const lines=text.replace(/\r\n?/g,"\n").split("\n")
    .filter(line=>!/^\p{P}$/u.test(line.trim()))
    .map(line=>line.trim()?line:"");
  return lines.join("\n")
    .replace(/(\S)[ \t]*\n[ \t]*(?=[”》），。])/gu,"$1")
    .replace(/([“《（])[ \t]*\n[ \t]*(?=\S)/gu,"$1")
    .replace(/\n{3,}/g,"\n\n");
}
