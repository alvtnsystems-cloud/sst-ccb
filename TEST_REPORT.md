# Verificação do MVP • 12/12/2026

Ambiente Linux, Node 24.24.0, Chromium headless 141 via Playwright Core. Dados fictícios. O build Vite de produção foi servido localmente em HTTP de loopback. Resultado final aprovado nos cenários abaixo.

| Verificação | Resultado |
|---|---|
| npm run build | TypeScript estrito e build concluídos. Rollup descartou comentários de otimização do Zod sem impedir a compilação. |
| npm test | 12/12 testes de domínio, sem falhas ou omissões. |
| screen.mjs | Painel renderizado em 320, 390, 768 e 1366 px de largura, altura 900. Largura do corpo igual à janela. Capturas inspecionadas em celular e computador. |
| e2e.mjs | Janela 375 × 812 com toque. Criação, duas pessoas, edição, múltiplas atividades, validação, pendência, registro individual, referência, ASOv em lote, histórico, relatório CSV e impressão em PDF passaram. |
| Portabilidade | Backup baixado, JSON inválido rejeitado sem alterar o anterior, CSV acrescentado e restauração comparada integralmente ao objeto exportado. |
| Offline | Service worker pronto, tema alternado, página fechada, rede desligada no contexto, nova página aberta, inativação gravada e confirmada após recarga e filtro. Nenhuma requisição externa da página observada. |
| conflict.mjs | Duas abas em 1280 × 800. Escrita obsoleta bloqueada, cópia da segunda edição baixada e primeira edição preservada. |
| local.mjs | HTML independente aberto por arquivo local, nova base criada e recuperada após recarga. |

Os testes de domínio cobrem catálogo inicial, migração, serialização, dados extras e vínculos inválidos, CSV e fórmulas, atomicidade de inclusão, fim de mês, ano bissexto, requisitos, renovação de ASOv, lote atômico e ausência de prazo.

Durante a verificação, foi corrigido o caminho da ilustração em produção. Ajustes dos testes incluíram aguardar a efetivação da importação antes de iniciar a próxima e testar a falta de referência em registro efetivamente marcado como conferido.

Um teste adicional (subpath.mjs) simulou a pasta /sst-ccb/ servindo docs nessa rota na porta 4268 e confirmou o escopo do service worker e a recarga offline.

## Reprodução

Em Linux com Node 24, npm e Python 3, execute na pasta do projeto:

~~~sh
npm ci
npm run build
npm test
sh verify.sh
~~~

O script abre temporariamente a porta local 4273. As capturas ficam em /tmp. O Chromium empacotado é usado apenas em automação com conteúdo local controlado.

## Limites

Não foram feitos instalação em aparelho físico, ensaios Safari/Firefox, certificação de acessibilidade, auditoria independente de segurança, simulação de falta de espaço, testes de grande carga ou homologação de regras pelo SSMA. A execução offline foi testada por emulação de rede no Chromium. A publicação em domínio externo fica a cargo da equipe responsável.

## Tela de boas-vindas

O teste welcome.mjs confirma que o primeiro acesso não grava bases, que a demonstração só é criada por escolha do usuário e que, após a escolha, ela é retomada. Também simula a antiga demonstração automática sem edições, verifica que ela é reaproveitada sem duplicação, rejeita uma importação inválida e confirma a reabertura de uma base importada. O teste móvel e o HTML portátil verificam a criação de base vazia.

## Contatos e novos treinamentos

O teste móvel com dados fictícios cobre edição de telefone, nome e telefone de emergência, endereços tel: sem efetuar chamadas, registro de NR 06 e NR 12, restauração de contatos e remoção offline. Os testes de domínio cobrem validação de telefones, exclusão dos contatos no CSV e migração de bases v3 com e sem treinamentos equivalentes.

## Acesso ao WhatsApp

O teste de domínio valida a formatação com DDD e código do país. O teste móvel simula a abertura da janela no clique e verifica destino, número, ausência de mensagem, proteção do referenciador e remoção do botão ao apagar o telefone. A inspeção a 320 px confirmou o alinhamento com Ligar. Não houve contato real nem teste de entrega de mensagem.
