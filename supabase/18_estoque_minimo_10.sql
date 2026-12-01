-- =====================================================================
--  DELLA — Arquivo 18: ESTOQUE BAIXO = 10 UNIDADES (todos os produtos)
--
--  Rode depois dos anteriores. Pode rodar de novo.
--
--  Decisão do CEO: cada produto, em cada loja, é marcado como "estoque
--  baixo" quando fica com 10 unidades ou menos — não é mais o estoque
--  (a loja) que fica baixo, e sim cada produto individualmente.
--
--  Por isso o mínimo passa a ser 10 para todos os produtos em todas as
--  lojas, e novos produtos já nascem com mínimo 10. A tela marca "baixo"
--  quando o saldo é MENOR OU IGUAL ao mínimo (ver src/lib/formato.ts).
-- =====================================================================

alter table public.produto_loja alter column estoque_minimo set default 10;
update public.produto_loja set estoque_minimo = 10 where estoque_minimo is distinct from 10;
