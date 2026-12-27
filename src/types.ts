export const DURACOES = { Moto: 120, Carro: 180, 'Móvel': 120, 'Eletrônico': 60, Outro: 120 }

export type Tipo = keyof typeof DURACOES

export type Servico = {
  id: string
  tipo: Tipo
  cliente: string
  descricao: string // opcional: fica vazio se não for preenchido
  telefone: string // opcional
  data: string // AAAA-MM-DD
  hora: string // vazio = cliente deixa a peça e busca depois
  valor: number
  recebido: number
  feito: boolean
}