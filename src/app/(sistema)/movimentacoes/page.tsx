'use client';

import { ListaOperacoes } from '@/components/operacoes';
import { SemPermissao, Titulo } from '@/components/ui';
import { useDados } from '@/lib/dados';

// Movimentações (livro-razão): SÓ o CEO vê. Gerente e funcionário não têm acesso.
export default function Movimentacoes() {
  const { ehCeo } = useDados();

  if (!ehCeo) return <SemPermissao texto="As movimentações são exclusivas do CEO." />;

  return (
    <div>
      <Titulo sub="Todo o histórico (livro-razão): entradas, saídas, ajustes, transferências e estornos. Toque num lançamento para ver os detalhes ou estornar.">
        Movimentações
      </Titulo>
      <ListaOperacoes />
    </div>
  );
}
