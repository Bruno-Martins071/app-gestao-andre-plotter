export const DURACOES = { Moto: 120, Carro: 360, 'Móvel': 180, 'Eletrônico': 60, Outro: 120 }

export type Tipo = keyof typeof DURACOES

export type Servico = {
  id: string
  tipo: Tipo
  cliente: string
  descricao: string // opcional: fica vazio se não for preenchido
  data: string // AAAA-MM-DD
  hora: string // vazio = cliente deixa a peça e busca depois
  valor: number
  recebido: number
  feito: boolean
}