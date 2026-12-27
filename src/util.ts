export type Despesa = { id: string; categoria: string; descricao: string; valor: number; data: string }

export const rs = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const numero = (t: string) =>
  Number(t.replace(/[^\d,.]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')) || 0
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const br = (data: string) => data.split('-').reverse().join('/')
// Devolve o link do WhatsApp, ou '' se o número estiver incompleto (precisa de DDD).
export const linkWhatsApp = (telefone: string) => {
  const n = telefone.replace(/\D/g, '').replace(/^0+/, '')
  if (n.length === 10 || n.length === 11) return `https://wa.me/55${n}`
  if ((n.length === 12 || n.length === 13) && n.startsWith('55')) return `https://wa.me/${n}`
  return ''
}