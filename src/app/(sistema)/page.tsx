'use client';

import { CircleCheck, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { LojaTag } from '@/components/loja';
import { DetalheOperacao, LinhaOperacao } from '@/components/operacoes';
import { Carregando, Titulo, Vazio } from '@/components/ui';
import { useDados } from '@/lib/dados';
import { abaixoDoMinimo, estoqueNaLoja, moeda, numero } from '@/lib/formato';
import { supabaseNavegador } from '@/lib/supabase/client';
import type { OperacaoResumo } from '@/lib/tipos';

export default function Painel() {
  const { produtos, lojas, versao, usuario, lojaAtual } = useDados();
  const [ultimas, setUltimas] = useState<OperacaoResumo[] | null>(null);
  const [aberta, setAberta] = useState<number | null>(null);

  useEffect(() => {
    if (!lojaAtual) return;
    supabaseNavegador()
      .from('vw_operacoes')
      .select('*')
      .or(`loja_origem_id.eq.${lojaAtual.id},loja_destino_id.eq.${lojaAtual.id}`)
      .order('criado_em', { ascending: false })
      .limit(10)
      .then(({ data }) => setUltimas((data ?? []) as OperacaoResumo[]));
  }, [versao, lojaAtual]);

  // kits não têm estoque próprio (os componentes já estão contados)
  const ativos = useMemo(() => produtos.filter((p) => p.ativo && !p.eh_kit), [produtos]);

  // Custo real: custo médio × saldo, somando todos os produtos de todas as lojas
  const valorTotal = useMemo(() => {
    let v = 0;
    for (const p of ativos) for (const l of lojas) v += estoqueNaLoja(p, l.id).saldo * p.custo_medio;
    return v;
  }, [ativos, lojas]);

  // Produtos com estoque baixo (10 ou menos) — só do DELLA ESTOQUE (o Full é
  // gerenciado pelo Mercado Livre, então não entra aqui).
  const baixos = useMemo(() => {
    const estoquePrincipal = lojas.filter((l) => !/full/i.test(l.nome));
    const out: { produto: (typeof ativos)[number]; loja: (typeof lojas)[number]; saldo: number }[] = [];
    for (const p of ativos) {
      for (const l of estoquePrincipal) {
        if (abaixoDoMinimo(p, l.id)) out.push({ produto: p, loja: l, saldo: estoqueNaLoja(p, l.id).saldo });
      }
    }
    return out.sort((a, b) => a.saldo - b.saldo || a.produto.nome.localeCompare(b.produto.nome));
  }, [ativos, lojas]);

  const primeiroNome = usuario?.nome.split(' ')[0];

  return (
    <div className="space-y-6">
      <Titulo sub={`Olá, ${primeiroNome}! Você está trabalhando no estoque ${lojaAtual?.nome}.`}>Painel</Titulo>

      {/* Indicadores */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="cartao">
          <div className="text-xs uppercase tracking-wide text-suave">Produtos ativos</div>
          <div className="mt-1 font-titulo text-3xl font-bold tabular">{numero(ativos.length)}</div>
        </div>
        <div className="cartao border-t-4 border-t-rose-500">
          <div className="text-xs uppercase tracking-wide text-suave">Produtos com estoque baixo</div>
          <div className={`mt-1 font-titulo text-3xl font-bold tabular ${baixos.length ? 'text-rose-400' : 'text-emerald-400'}`}>
            {numero(baixos.length)}
          </div>
          <div className="text-xs text-suave">10 unidades ou menos</div>
        </div>
        <div className="cartao border-t-4 border-t-dourado">
          <div className="text-xs uppercase tracking-wide text-suave">Valor em estoque</div>
          <div className="mt-1 break-words font-titulo text-xl font-bold tabular text-dourado sm:text-2xl">{moeda(valorTotal)}</div>
          <div className="text-xs text-suave">todos os produtos somados pelo custo</div>
        </div>
      </div>

      {/* Produtos com estoque baixo — cada um */}
      <div className="cartao p-0 sm:p-0">
        <div className="flex items-center justify-between border-b border-borda px-4 py-3">
          <h2 className="flex items-center gap-2 font-titulo font-bold">
            {baixos.length ? (
              <TriangleAlert className="h-5 w-5 text-rose-400" />
            ) : (
              <CircleCheck className="h-5 w-5 text-emerald-400" />
            )}
            Produtos com estoque baixo (10 ou menos)
          </h2>
          {baixos.length > 0 && <span className="text-sm font-semibold text-rose-300">{numero(baixos.length)}</span>}
        </div>
        {baixos.length === 0 ? (
          <div className="p-4">
            <Vazio>Nenhum produto com estoque baixo. 🎉</Vazio>
          </div>
        ) : (
          <ul className="max-h-[28rem] divide-y divide-borda overflow-y-auto">
            {baixos.map(({ produto, loja, saldo }) => (
              <li key={`${produto.id}-${loja.id}`} data-baixo={produto.sku}>
                <Link
                  href={`/produtos/${produto.id}`}
                  className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-painel2"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{produto.nome}</div>
                    <div className="text-xs text-suave">{produto.sku}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <LojaTag loja={loja} tamanho="sm" />
                    <span className="min-w-[2.5rem] rounded bg-rose-500/15 px-2 py-0.5 text-center text-sm font-bold tabular text-rose-300">
                      {saldo}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Últimas movimentações */}
      <div className="cartao p-0 sm:p-0">
        <div className="flex items-center justify-between border-b border-borda px-4 py-3">
          <h2 className="font-titulo font-bold">Últimas movimentações deste estoque</h2>
          <Link href="/movimentacoes" className="text-sm text-dourado hover:underline">
            Ver todas
          </Link>
        </div>
        {!ultimas ? (
          <Carregando />
        ) : ultimas.length === 0 ? (
          <div className="p-4">
            <Vazio>Nenhuma movimentação ainda.</Vazio>
          </div>
        ) : (
          ultimas.map((op) => <LinhaOperacao key={op.id} op={op} aoAbrir={() => setAberta(op.id)} />)
        )}
      </div>

      <DetalheOperacao id={aberta} aoFechar={() => setAberta(null)} />
    </div>
  );
}
