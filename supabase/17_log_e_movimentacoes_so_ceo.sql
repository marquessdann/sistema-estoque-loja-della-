-- =====================================================================
--  DELLA — Arquivo 17: LOG E MOVIMENTAÇÕES SÓ PARA O CEO
--
--  Rode depois dos anteriores. Não apaga nenhum dado. Pode rodar de novo.
--
--  Decisão do CEO: nem o gerente nem o funcionário veem mais a tela de
--  Log de atividades nem a de Movimentações. No site (menu e telas) isso
--  já é tratado. Aqui fechamos a leitura do LOG (tabela auditoria) também
--  no banco: só o CEO recebe as linhas.
--
--  Movimentações (operacoes/movimentacoes) continuam com a mesma regra de
--  antes no banco, porque o histórico de transferências, os estornos e os
--  detalhes de produto dependem dela — a tela é que foi tirada do gerente
--  e do funcionário.
-- =====================================================================

drop policy if exists ler on public.auditoria;
create policy ler on public.auditoria for select to authenticated
  using (public.eh_ceo());
