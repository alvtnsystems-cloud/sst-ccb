# Documento .ssma v4

JSON UTF-8 até 32 MiB. model.ts define os campos e valida a integridade. IDs são UUID. Datas usam AAAA-MM-DD no calendário local. Campos desconhecidos são rejeitados.

| Chave | Conteúdo |
|---|---|
| version, id, name, demo | 4, identificador, nome da comum e flag de demonstração |
| aso | ID do tipo documental ASOv |
| people | id, name, active, activities (IDs das atividades), phone, emergencyName e emergencyPhone opcionais |
| jobs | id, name, requires (IDs de documentos), validated |
| courses | id, name, months (0 a 600, limite técnico) |
| records | id, person, course, date, due opcional, months, ref, verified, event |
| events | Turmas legadas com id, name, date, time, course, members, present |

O histórico mantém os vínculos legados. Novos registros usam event nulo, months zero e due explícito ou vazio. O campo date é a emissão do ASOv ou a realização. Uma data de vencimento vazia representa ausência de prazo informado. Quando due está ausente, registros antigos usam o prazo histórico em meses com ajuste ao fim do mês. O próprio dia do vencimento ainda conta como válido. A última data por pessoa e documento prevalece, com desempate pela última posição no arquivo.

A versão 1 recebe demo falso. A versão 2 recebe o identificador do ASOv existente ou um novo tipo sem prazo. O importador preserva registros e restaura em sessão separada. A interface impede duplicatas na mesma data para a mesma pessoa e tipo. Apenas atividades validadas geram pendências por ausência. Documentos vencidos ou sem conferência geram pendências mesmo quando opcionais. Inativos ficam fora dos indicadores. Pessoas sem registros ou com prazo indefinido não entram no total sem pendências. O CSV de nomes contém nome e ativo. Os relatórios também incluem atividades e situação documental e não são restauráveis como backup.


Na migração de v3 para v4, o editor inclui NR 06 e NR 12 quando ainda não identificadas no catálogo. Preserva IDs, históricos, prazos e regras existentes. Novos itens começam sem periodicidade configurada e sem novas obrigações. Cada telefone é uma string com DDD, 8 ou 9 dígitos locais e prefixo 55 opcional. Se houver nome do contato de emergência, o telefone desse contato é obrigatório. Os dados ficam na ficha e no backup integral. Versões antigas do aplicativo não importam a v4.
