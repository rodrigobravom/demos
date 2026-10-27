// Variáveis no texto do dicionário, escritas como {nome}.
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

// Contagens: "1 faixa" ou "{n} faixas".
export function count(forms: { one: string; other: string }, n: number): string {
  return n === 1 ? forms.one : fill(forms.other, { n });
}
