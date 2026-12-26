export type Despesa = { id: string; categoria: string; descricao: string; valor: number; data: string }

export const rs = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const numero = (t: string) =>
  Number(t.replace(/[^\d,.]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')) || 0
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const br = (data: string) => data.split('-').reverse().join('/')