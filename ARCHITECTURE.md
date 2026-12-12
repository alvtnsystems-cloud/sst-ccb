# Arquitetura

A aplicação React 19 + TypeScript é compilada pelo Vite 7. O arquivo de lock fixa as versões. A hospedagem serve bytes estáticos. Não há autenticação, backend, banco remoto, fontes externas ou chamadas de integração. Na versão web, o servidor recebe as requisições normais dos recursos estáticos. Ao tocar no botão WhatsApp, o usuário abre um endereço externo wa.me com apenas o número do voluntário. O navegador usa noopener e noreferrer. A ficha não consulta o WhatsApp ao carregar.

## Módulos

- main.tsx controla navegação, painel, diálogos HTML nativos, formulários e confirmações. O estado editável de um formulário é separado do documento salvo. O tema fica no localStorage do perfil. CSS próprio com variáveis e media queries reduz configuração e permite temas sem depender de Tailwind e shadcn. Lucide fornece ícones. A paisagem SVG é ilustrativa.
- model.ts contém os tipos inferidos de Zod, validações, migração, base inicial, cálculos e atualização em lote. Papa Parse trata aspas, delimitadores e escape de fórmulas.
- storage.ts usa Dexie 4. O banco ccb-ssma tem files por chave local com índice updated e meta com ponteiro last. Cada documento contém uma base completa, revisão e data de gravação. As chaves de sessão diferem dos UUIDs do arquivo. A revisão é comparada dentro da mesma transação de escrita que grava documento e ponteiro. Conflito ou falha interrompe a transação. Em conflito, baixe a tentativa e recarregue antes de reconciliar manualmente. Não há mesclagem nem controle distribuído.
- sw.mjs gera o service worker de produção com lista exata dos recursos, cache por escopo e build, atualização após fechamento dos clientes antigos e limpeza de versões anteriores. Nenhum backup é adicionado ao cache. portable.mjs incorpora JS com hash CSP, CSS e arte em um HTML independente sem service worker.
- Testes usam node:test em vez de Vitest para executar o domínio diretamente no Node 24. Playwright e Chromium ficam restritos ao ambiente de teste.

## Compromissos

A gravação integral simplifica consistência e reconstrução em pequenas bases. A memória, o processamento de alertas por pessoa e a renderização de listas crescem com o volume. O limite de 32 MiB não garante desempenho para arquivos desse tamanho. Não há paginação, anexo de certificados, assinatura, controle de acesso, trilha inviolável ou recuperação automática após exclusão. Atualizações da aplicação na mesma origem têm acesso aos dados locais. Proteja a publicação.

Apenas dados confirmados entram no cálculo. Um responsável local valida regras e procedência de arquivos importados. A caixa de validação é uma declaração manual. Toda alteração de atividade pode afetar o painel atual. A referência documental é conferida por pessoa. O aplicativo não examina certificados.
