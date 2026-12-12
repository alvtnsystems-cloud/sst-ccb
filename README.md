# SSMA CCB • Gestão de voluntários

MVP independente em português para uma comum congregação por arquivo. Inclui uma base fictícia. Não representa homologação institucional, avaliação de aptidão ou autorização de trabalho.

## Experimentar agora

Após gerar o build, abra SSMA-CCB.html em um navegador moderno. O HTML contém todos os recursos para teste sem servidor. Se o navegador bloquear armazenamento local de arquivos, use a publicação abaixo. O escopo de armazenamento de arquivos locais pode variar. Baixe seu backup antes de mover ou renomear o HTML. Use o build publicado para instalação PWA.

## Usar

1. Na primeira abertura, escolha **Criar nova base**, **Importar base** ou **Explorar demonstração**. O próximo acesso abre a última base escolhida. Para voltar às opções iniciais, selecione o nome da comum e depois **Tela de boas-vindas**. A demonstração é editável, com 48 voluntários fictícios e regras simuladas. Evite misturar dados reais com ela.
2. Em **Voluntários**, informe o nome e selecione atividades. Se quiser, inclua o telefone do voluntário e o nome e telefone de um contato de emergência. Use números brasileiros com DDD. Na ficha, toque em **Ligar** para abrir o discador ou em **WhatsApp** para abrir a conversa com o voluntário. O atalho requer conexão e uma conta do WhatsApp associada ao número. Somente ao tocar, o navegador abre wa.me com o número em formato internacional. Nenhuma mensagem é enviada automaticamente. Os contatos ficam no backup .ssma e não aparecem nos relatórios ou no CSV. Abra a ficha para editar ou inativar. O filtro de cadastro permite localizar inativos e reativá-los.
3. Toque em **Atualizar documento**, escolha ASOv, integração, NR 06, NR 12, NR 18, NR 35 ou outro item da lista. Informe emissão ou realização e, se houver, o vencimento. A referência é opcional. Marque a conferência após verificar a documentação. Uma renovação cria outra entrada. Para corrigir, abra o registro no histórico.
4. Em **Atualizar em lote**, busque e selecione os voluntários que compartilham os mesmos dados. Verifique a seleção antes de confirmar. Uma duplicata cancela o lote.
5. Para controlar faltas, revise **Mais → Atividades**. Associe os documentos pertinentes e só marque a validação após revisão pelo SSMA. **Mais → Documentos** permite adicionar um tipo ou configurar um prazo para aplicar manualmente. Para ASOv use a data expressa no documento.
6. Em **Pendências**, filtre alertas e altere a janela de vencimento. Na aba Voluntários, combine atividade, documento e situação. Apenas selecionar um documento lista quem já possui registro. Para localizar faltas exigidas selecione também Pendente. Sem registro indica ausência sem requisito confirmado.
7. **Relatório** gera uma relação filtrada para CSV ou impressão. Para PDF escolha Salvar como PDF na janela de impressão do dispositivo, quando disponível. Relatórios não substituem backups. O lembrete na tela inicial considera a última solicitação de download, sem confirmar a gravação física.
8. **Salvar** confirma o formulário e grava automaticamente a base no IndexedDB. Texto em formulário ainda aberto não está persistido. A última base volta ao abrir o mesmo endereço com o mesmo perfil. **Arquivos** lista cópias por data de edição. Para excluir uma cópia, abra outra antes e confirme a exclusão.
9. **Exportar backup .ssma** baixa uma fotografia completa. Teste a restauração em **Importar .ssma** e confira o resumo. A restauração cria outra cópia. Para trocar de dispositivo transfira o arquivo de forma protegida. Não existe sincronização. O arquivo original no disco não é atualizado automaticamente.
10. CSV UTF-8 de voluntários aceita nome ou nome;ativo na primeira linha, seguido de registros como Voluntário Exemplo;sim. Também aceita vírgula. Sem coluna de situação, assume ativo. Nomes repetidos na importação exigem revisão. Para preservar atividades, cursos e histórico, use .ssma.

## Privacidade

O vínculo religioso pode ser inferido. Restrinja o acesso ao perfil e dispositivo, proteja o disco e os backups e use uma origem web exclusiva e confiável. Os arquivos e o IndexedDB ficam em texto claro, sem login ou criptografia própria. Não há envio de registros, analytics ou telemetria. Não preencha CPF, informações médicas ou identificadores desnecessários em campos livres. A validação reduz erros comuns, sem detectar todo conteúdo indevido. Quem tem acesso ao perfil pode ler e modificar os dados. Reavalie o uso em equipamentos compartilhados.

Faça backup após cada sessão e antes de atualizar. Limpeza do navegador, falta de espaço, navegação anônima e perda do aparelho podem causar perda de dados. Mantenha cópias protegidas fora do navegador e teste a restauração.

## GitHub Pages

A pasta docs contém o site pronto para publicar. Nesta publicação, use a raiz da branch gh-pages com o conteúdo da pasta docs. Para atualizar, execute `npm run pages` e envie o código à main e publique o conteúdo de docs na raiz de gh-pages. A pasta docs é regenerada por completo. Não guarde documentos pessoais nela. O repositório contém somente o aplicativo, sua documentação e exemplos gerados com dados fictícios.

## Publicar e instalar

- Para testar a produção localmente na pasta do projeto, execute `python3 -m http.server 8080 --bind 127.0.0.1 -d dist` e abra http://127.0.0.1:8080/. Não há API ou processamento no servidor.
- Para publicar, copie somente o conteúdo de dist/ para uma pasta estática com HTTPS. Preserve assets/, ícones, manifesto, index.html e sw.js na estrutura fornecida. Não publique cópias de bases, backups ou o ZIP do projeto. Sirva JS, CSS, SVG, PNG e webmanifest com os tipos corretos. Evite cache HTTP longo de index.html e sw.js. Mantenha a mesma origem, sem scripts de terceiros. Para atualizar, publique todos os arquivos juntos, feche abas antigas e reabra online.
- No primeiro acesso com rede, abra Arquivos e aguarde a indicação de disponibilidade offline. Pelo menu do navegador compatível, use Instalar aplicativo ou Adicionar à tela de início. Em iOS procure a opção de tela de início no compartilhamento. Verifique offline antes do uso em campo. O modo de desenvolvimento não registra o service worker.
- Para recompilar, use Node 24 e npm. Execute `npm ci`, depois `npm run build`. Use `npm run dev` para desenvolvimento e `npm run preview` para testar a produção. O build também gera o HTML portátil. Consulte TEST_REPORT.md para reproduzir testes.

Veja SPEC.md, ARCHITECTURE.md e DATA_SCHEMA.md para regras, limites e decisões.
