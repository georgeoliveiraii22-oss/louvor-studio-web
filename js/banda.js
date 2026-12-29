// Louvor Studio (web para celular) — aba Banda (conversas e pessoas), conversa, avisos e novidades (ui/MembersScreen.kt).
(function () {
  'use strict';
  var L = window.L, S = L.S, h = L.h, ic = L.ic, U = L.ui, D = L.data, sb = L.sb;
  var B = { view: 'conversas' };

  L.NEWS = [
    ['1.49.0', [
      'Tutorial novo em vídeo: o LS Live do cadastro ao culto, com o programa atual (criar a banda, enviar o VS, marcar as partes, montar a escala e tocar ao vivo). Está em Tutoriais e na página do LS Live.'
    ]],
    ['1.48.0', [
      'LS Live grátis no Windows: qualquer conta baixa e toca as escalas da banda. O LS Live completo (saídas separadas, controlador, celular, tela do ministro, editar partes e o plugin) tem 7 dias grátis.'
    ]],
    ['1.47.0', [
      'Página nova do LS Live: o programa para Windows e Mac, que também abre como plugin no REAPER e em outras DAWs.',
      'O logo do Louvor Studio agora é o mesmo em todo o site.'
    ]],
    ['1.46.1', [
      'Estúdio: música com mais de uma faixa de click (por exemplo um click só da intro) fica com a grade do começo ao fim.'
    ]],
    ['1.46.0', [
      'Biblioteca do Louvor Studio grátis para todas as bandas, em qualquer plano. Cada música adicionada usa o espaço do plano da banda.'
    ]],
    ['1.45.1', [
      'Permissões: cada pessoa com os interruptores Pode montar escalas, Pode adicionar músicas e Pode editar áudio, como na ficha, e a explicação completa de quem pode o quê. Todos da banda veem.'
    ]],
    ['1.45.0', [
      'Banda › Administrar a banda: Funções, Permissões, Equipes, Agenda fixa, Mural, Relatórios e Lixeira, cada um com o seu botão.',
      'Permissões: todas as pessoas numa lista, com Escalas, Músicas e Áudio para ligar ou desligar.',
      'Na escala, "Outras pessoas da banda": dá para escalar quem não marcou aquela função (ou nenhuma).',
      'Nome e sobrenome: a conta nova pede o sobrenome, e a escala mostra nome e sobrenome para não confundir dois "João".',
      'Convite com link e QR code: a pessoa aponta a câmera e o código já vem preenchido.',
      'Repertório: filtros Mais tocadas e Faz tempo que não toca.'
    ]],
    ['1.44.2', [
      'O site abre mais rápido: a sua banda aparece na hora, como estava da última vez, e se atualiza sozinha em seguida.'
    ]],
    ['1.44.1', [
      'Quem pode adicionar músicas agora também põe músicas na escala, tira, muda a ordem e o tom do dia.'
    ]],
    ['1.43.0', [
      'Estúdio › Tom e andamento (ícone do velocímetro, no alto): ensaie mais devagar ou em outro tom, só para você. Click, guia, bateria e percussão continuam no tom original.',
    ]],
    ['1.42.6', [
      'Envio da multitrack mais firme: se a internet oscilar, cada faixa é tentada de novo sozinha, sem perder as que já foram.',
    ]],
    ['1.42.1', [
      'Funções: tocar numa função só marca. Para valer (e avisar a pessoa), toque em Salvar. Assim um toque sem querer não muda nada.',
      'Equipes fixas: marque as pessoas e toque em Salvar.',
    ]],
    ['1.42.0', [
      'Funções do ministério: muitas funções novas (live, mix da live, projeção, câmera, iluminação, Libras, dança…) em grupos, e o líder cria as funções da banda com nome e ícone (Banda › Funções do ministério).',
      'O líder marca as funções de cada pessoa na ficha dela, várias de uma vez, sem a janela fechar. Nas equipes fixas, uma janela só para todas as funções.',
      'Paleta de cores na escala: combine a roupa da equipe (ex.: bege e preto), com cores prontas ou a sua, escolhida no seletor.',
      'Aniversários: o Início pede a sua data, e a banda recebe um aviso no dia para dar os parabéns.',
      'Criar outra banda ou entrar com código sem sair da sua: Eu › Minhas bandas.'
    ]],
    ['1.41.9', [
      'Página de entrada: perguntas sobre a Biblioteca de multitracks e sobre tocar ao vivo com o LS Live.'
    ]],
    ['1.41.8', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.7', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.6', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.5', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.4', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.3', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.2', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.1', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.41.0', [
      'O app do Louvor Studio chegou à Google Play: agora tem app para Android e para iPhone.'
    ]],
    ['1.40.0', [
      'Eu › Falar com o Louvor Studio: escreva para a equipe aqui mesmo. A resposta chega na mesma conversa.',
      'Os recados da Equipe Louvor Studio agora têm o botão Responder.'
    ]],
    ['1.39.0', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.38.2', [
      'LS Live 1.3.0 (REAPER): teclas 1 a 0 vão para as músicas, o Espaço volta ao começo da parte, a próxima música começa sozinha, faders de volume do VS e do Click/Guia em cada música (também pelo controlador) e o botão para igualar os volumes.'
    ]],
    ['1.38.1', [
      'Pequenos ajustes nos avisos do site.'
    ]],
    ['1.38.0', [
      'Melhorias internas no painel da equipe.'
    ]],
    ['1.37.0', [
      'Conversas: os links nas mensagens agora abrem ao tocar.',
      'Plano Banda: o líder assina direto pelo site, informando só o nome e o CPF ou CNPJ.'
    ]],
    ['1.36.0', [
      'Pesquisa de satisfação: conte em 1 minuto como está sendo usar o Louvor Studio (louvorstudio.app.br/pesquisa).'
    ]],
    ['1.35.1', [
      'Escala › Playlist no YouTube: monta na hora uma playlist com as músicas da escala, na ordem (pelo link do YouTube de cada música).'
    ]],
    ['1.35.0', [
      'O app do Louvor Studio já está na App Store para iPhone. O site mostra um aviso com o link (no computador, um QR code para apontar a câmera do iPhone).'
    ]],
    ['1.34.3', [
      'Criar banda: tocar o botão mais de uma vez não cria mais bandas repetidas.'
    ]],
    ['1.34.1', [
      'Biblioteca: bandas novas ganham 7 dias grátis para ouvir e adicionar as multitracks. A tela mostra até quando vale.'
    ]],
    ['1.34.0', [
      'Repertório › Enviar várias: escolha uma pasta, um .zip ou um .rar com muitas multitracks e o site cria todas as músicas de uma vez (cada pasta com faixas vira uma música). Agora também no celular, com .zip e .rar.',
      'Editar música: as faixas também podem vir de um .zip, de um .rar ou de uma pasta. Elas saem de lá sozinhas e o nome da música é preenchido pelo nome da pasta.'
    ]],
    ['1.33.9', [
      'Editar música › Apagar faixas…: marque as faixas (ou todas) e apague de uma vez. Sem nenhuma faixa, a música fica "sem multitrack".'
    ]],
    ['1.33.8', [
      'Estúdio: a lista das partes agora quebra em várias linhas, então dá para ver e escolher todas (antes as do fim ficavam escondidas).',
      'Estúdio: tocando, dá para arrastar a linha do tempo para olhar outro ponto sem a tela voltar sozinha para o cursor. Ela volta a acompanhar quando o cursor aparece de novo na tela ou quando você toca de novo.'
    ]],
    ['1.33.6', [
      'LS Live 1.2.2: no Mac, as músicas agora baixam em primeiro plano, 6 faixas ao mesmo tempo, com o progresso a cada lote (antes ficava parado em "0 de N").'
    ]],
    ['1.33.5', [
      'LS Live 1.2.1: no Mac, baixar as músicas ficava parado em "Baixando 0 de N". Agora baixa, mostra quantos MB já vieram e, se der erro, diz o motivo.',
      'LS Live: montar uma escala com um projeto já aberto põe as músicas no fim dele (com o mesmo espaço entre as músicas e a numeração seguindo), em vez de abrir outra aba. Dá para juntar 2 ou 3 escalas no mesmo projeto.'
    ]],
    ['1.33.4', [
      'Página de entrada: título da abertura em 3 linhas e os tracinhos embaixo trocam de cena com um toque.'
    ]],
    ['1.33.3', [
      'Página de entrada com as telas novas do app e partes com fundo claro. No modo claro, a foto de fundo da igreja no Início também fica clara.'
    ]],
    ['1.33.2', [
      'Estúdio: as vozes que a banda manda aparecem para o líder com um número no ícone e um aviso. Um toque e a voz toca junto com a multitrack, para aprovar ou reprovar ali mesmo.'
    ]],
    ['1.32.9', [
      'Recados da Equipe Louvor Studio aparecem numa janela quando você abre o app (uma vez só).'
    ]],
    ['1.32.7', [
      'Corrigido: em repertórios grandes, algumas músicas com multitrack apareciam como "Sem multitrack".'
    ]],
    ['1.32.6', [
      'Enviar pasta: as músicas do repertório que estavam sem multitrack ganham as faixas (mesmo com acento ou pontuação diferentes no nome da pasta), mantendo o nome, a escala e o resto. O resumo mostra quantas serão completadas e quantas são novas.'
    ]],
    ['1.32.5', [
      'Repertório › Enviar pasta (no computador): escolha uma pasta com várias músicas (Artista › Música › faixas em MP3) e o site cria todas de uma vez, com as multitracks.'
    ]],
    ['1.32.4', [
      'Multitrack com uma faixa mais curta (um efeito, uma introdução) não faz mais a música parar antes do fim.'
    ]],
    ['1.32.3', [
      'Escala: Escalar pessoas numa tela só, com todas as funções: marque baixista, guitarrista, baterista… e toque em Escalar.',
      'Escalas: o rostinho de quem está escalado em cada cartão.'
    ]],
    ['1.32.2', [
      'Escala: em Escalar pessoa, marque várias pessoas de uma vez e toque em Escalar.',
      'Escala: as músicas entram pelo Adicionar do quadro Músicas (um botão só).'
    ]],
    ['1.32.0', [
      'Biblioteca do Louvor Studio: nos planos pagos, multitracks cedidas por autores e produtores para adicionar ao repertório da banda (Repertório › Biblioteca).'
    ]],
    ['1.31.8', [
      'LS Live 1.2.0 para baixar: contagem 1-2-3-4 antes da música, tela grande do ministro, aba Antes do culto, + Marcar parte, cores automáticas das partes e aviso de versão nova com Atualizar agora.'
    ]],
    ['1.31.7', [
      'LS Live (download atualizado): o Parar suave agora funciona também quando as faixas saem direto pelas saídas da placa, fora do master.'
    ]],
    ['1.31.6', [
      'Cookies de anúncios: o site pergunta uma vez se pode usar os cookies do Google Ads, só para sabermos se um anúncio trouxe uma banda nova. Recusar não muda nada no site. A escolha pode ser trocada na página Cookies.'
    ]],
    ['1.31.5', [
      'Escalas › Calendário: agora mostra quem da banda marcou que não pode em cada dia (o número laranja), com a lista ao tocar no dia e um filtro por função.'
    ]],
    ['1.31.4', [
      'LS Live: tom e andamento na hora, ordem das partes que o líder define, Final, Parar suave, pad entre as músicas, controle pelo celular e luz nos pads do controlador. Baixe de novo em louvorstudio.app.br/ls-live e rode o instalador para atualizar.'
    ]],
    ['1.31.2', [
      'LS Live: experimente 7 dias grátis no REAPER, uma vez por banda.'
    ]],
    ['1.31.1', [
      'Página do LS Live (louvorstudio.app.br/ls-live): como funciona, como instalar e o download para o REAPER.'
    ]],
    ['1.31.0', [
      'Planos: chegou o LS Live, o Louvor Studio no REAPER (a escala montada sozinha e as partes em quadradinhos para tocar ao vivo). R$ 19,90 por mês em qualquer plano pago; no plano Igreja já vem incluso.'
    ]],
    ['1.30.2', [
      'Buscar dados da música não adivinha mais os links da cifra e da letra (às vezes não eram os certos). Ao lado desses campos, "Procurar no Cifra Club / no Letras" abre a busca do site para você copiar o link certo. O link do áudio continua vindo sozinho.'
    ]],
    ['1.30.1', [
      'Roteiro: escolha quem conduz cada item entre os ministros e backing vocals da escala.'
    ]],
    ['1.30.0', [
      'Roteiro do culto: a ordem com horário (abertura, oração, músicas, avisos, palavra) e o tempo total. Modelos de roteiro para reaproveitar.',
      'Quadro do mês (Escalas › Quadro do mês): todas as escalas lado a lado, por função, com quem confirmou.',
      'Relatórios (Gerenciar escalas): músicas mais tocadas, presença, faltas e quem serve mais, por período e dia da semana.',
      'Na escala, no ⋯: compartilhar no WhatsApp, histórico de quem mudou o quê, copiar para outro dia e registrar faltas.',
      'Lixeira: escala ou música apagada fica 30 dias e dá para recuperar.',
      'Repertório: pastas e artistas, buscar os dados da música (capa, álbum, duração e link do áudio) e passar de uma música para a outra da escala.',
      'Roteiro: escolha quem conduz cada item entre os ministros e backing vocals da escala.',
      'Equipes que não usam músicas (mídia, iluminação, recepção) podem desligar o repertório em Banda.'
    ]],
    ['1.29.1', [
      'Plano da banda: quando o plano foi assinado pelo iPhone, o site mostra onde trocar ou cancelar.'
    ]],
    ['1.29.0', [
      'Estúdio no tema claro: com a aparência clara (Eu › Aparência), o estúdio também fica claro.'
    ]],
    ['1.28.1', [
      'Excluir a conta também cancela a assinatura das bandas em que você era a única pessoa.',
      'Tutorial: cada assunto começa sempre do primeiro passo.'
    ]],
    ['1.28.0', [
      'Tutorial com as telas de verdade: toque no ? no alto de cada aba ou em Eu › Tutorial.',
      'Escala: quem monta escolhe quem canta cada música (⋯ da música › Quem canta). Aparece "Canta: …" para toda a banda.',
      'Adicionar música: Buscar no YouTube preenche o nome, o artista e o link.'
    ]],
    ['1.27.0', [
      'Importar planilha: quando o app não reconhece uma coluna, você diz o que ela é. Dá para ajustar as colunas também na prévia.',
      'Multitrack: agora até 24 faixas por música.'
    ]],
    ['1.26.0', [
      'Repertório › Planilha: importe várias músicas de uma vez por Excel ou CSV, conferindo tudo antes de entrar, e exporte o repertório para outra banda.',
      'Ficha da música: agora tem álbum, classificações, link da letra e link do áudio.',
      'Repertório: filtre pelas classificações, como Louvor ou Santa Ceia.'
    ]],
    ['1.25.1', [
      'Escalas: salvar uma edição agora é de uma vez só, mesmo com internet lenta, e criar uma escala que se repete não fica pela metade.',
      'Se o dia da escala mudar, todos voltam a confirmar. Mudando o resto, quem já confirmou continua confirmado.',
      'Trocar uma pessoa não deixa mais a vaga vazia, e tirar pessoa ou música pede confirmação.',
      'Correções: o calendário dentro da escala abre ao tocar em qualquer parte da caixa, e depois de apagar uma escala você volta para Escalas.'
    ]],
    ['1.25.0', [
      'Escala automática: em Escalas › Gerenciar escalas (ou na Agenda fixa, Criar e preencher o mês) o app escolhe quem vai em cada vaga, de forma equilibrada. Você confere, troca, trava e só então publica.',
      'Dentro de cada escala: Gerar a equipe automaticamente, só para aquela escala.',
      'Dias que não posso: agora também dá para marcar os horários em que você costuma poder e quantas vezes por mês quer servir.'
    ]],
    ['1.24.3', [
      'Conversa: segure (ou clique com o botão direito) a mensagem de alguém para denunciar ou bloquear a pessoa. Quem você bloqueia some só para você (Eu › Pessoas bloqueadas).'
    ]],
    ['1.24.0', [
      'Tema claro: em Eu › Aparência escolha Automático, Escuro ou Claro. O estúdio fica sempre escuro, como numa mesa de som.',
      'Página de entrada: primeiro você cria a sua conta (ou entra); depois cria a banda ou entra com o código de convite.'
    ]],
    ['1.23.0', [
      'O site gasta menos internet para conferir mensagens novas.'
    ]],
    ['1.22.0', [
      'Estúdio igual no site, no Android e no iPhone: tempo em cima, partes logo abaixo e as faixas embaixo.',
      'Partes (líder): setas para ajustar as pontas um compasso por vez e dois toques e arrastar na faixa das partes para criar uma parte nova.'
    ]],
    ['1.21.0', [
      'Novo blog com guias para o ministério de louvor: escala, ensaio com multitrack, vozes por naipe, repertório e mais. Está no rodapé da página inicial.'
    ]],
    ['1.20.0', [
      'A página inicial ficou mais viva: fotos de bandas e de pessoas ensaiando no fundo, com o texto mudando junto a cada cena. No celular, o texto fica centralizado.'
    ]],
    ['1.19.0', [
      'Multitrack: depois de enviar, toque em ⋯ numa faixa para ouvir, renomear, trocar o arquivo ou apagar só ela (com Desfazer). Quem pode adicionar músicas pode apagar faixas.',
      'No computador, dá para arrastar os arquivos de áudio para a área da multitrack. Se uma faixa falhar, as outras entram e só a que falhou fica para tentar de novo.',
      'Início: mostra só as escalas em que você está, com o botão "Ver todas as escalas".'
    ]],
    ['1.18.0', [
      'Dá para entrar e criar a conta com o Google, no site (o app Android vem depois).'
    ]],
    ['1.17.1', [
      'Novas páginas de Privacidade, Termos de Uso, Cookies e Segurança, em português simples (no rodapé do site e em Eu).'
    ]],
    ['1.17.0', [
      'Mais segurança: senha nova com pelo menos 8 caracteres, e a conta nova confirma o e-mail com um código de 6 números (assim ninguém cria conta com o seu e-mail).'
    ]],
    ['1.16.0', [
      'Mensagem lida não volta mais a aparecer como nova, e o que você lê aqui também conta como lido no app (e o contrário).',
      'O número da aba Escalas some depois que você abre a escala. Boas-vindas e parabéns vão uma vez só, de qualquer aparelho.',
      'Repertório: ao adicionar uma música que já existe, aparece o aviso. E dá para escolher várias músicas e apagar de uma vez.'
    ]],
    ['1.15.1', [
      'O painel do líder separado saiu do ar: tudo o que ele fazia está aqui no site e no app.'
    ]],
    ['1.15.0', [
      'Revisão das gravações no site: na ficha da música, "Revisar as gravações da banda" (líder ou quem edita o áudio). Dá para ouvir, aprovar, pedir para refazer, liberar para a banda estudar, marcar a voz e comentar.',
      'Estúdio: o botão Click (para quem edita o áudio) escolhe qual faixa é o click, quando o nome dela não diz "click".'
    ]],
    ['1.14.0', [
      'Partes refeitas: toque numa parte para dar qualquer nome ("Verso 2", "Tag"…), dividir no cursor, juntar com a seguinte, repetir ou apagar. Marcar dentro de uma parte divide ela. Desfazer volta qualquer mudança nas partes.',
      'Detectar partes: a sugestão pode ser corrigida antes de usar (renomear, dividir, juntar, ajustar as pontas).'
    ]],
    ['1.13.2', [
      'Estúdio: o tempo agora fica em cima e as partes embaixo, coladas nas faixas. Com a ferramenta Partes, o líder arrasta as pontas de uma parte para mudar o tamanho, arrasta o meio para mover e toca nela para renomear ou apagar.'
    ]],
    ['1.13.1', [
      'Detectar partes: a sugestão aparece listrada na própria linha do tempo, logo acima dos tempos. E agora funciona também com click sem acento (todos os tics iguais).'
    ]],
    ['1.13.0', [
      'Estúdio › Partes: o líder pode tocar em "Detectar partes automaticamente". O site ouve as faixas e sugere Intro, Verso, Refrão, Ponte…; nada muda até você aplicar, e dá para ajustar à mão depois.'
    ]],
    ['1.12.0', [
      'Faixas em M4A, WAV ou FLAC (e MP3 de bitrate variável) agora são convertidas sozinhas para MP3 320 kbps no envio, sem perder o alinhamento.'
    ]],
    ['1.11.1', [
      'Em Eu › Plano da banda: a situação do pagamento e até quando o plano vale. O líder pode cancelar a assinatura ali mesmo.'
    ]],
    ['1.11.0', [
      'Sair da banda: em Banda, no fim da tela. Você sai das próximas escalas e as suas gravações continuam na banda.',
      'Planos: o botão Assinar abre a cobrança (Pix, boleto ou cartão) e o plano da banda muda sozinho quando o pagamento é confirmado.'
    ]],
    ['1.10.0', [
      'O líder pode remover uma pessoa da banda (Banda › toque na pessoa) e trocar o código de convite.',
      'Funções: "Vocal" saiu; ficaram Ministro(a) de louvor e Backing vocal.'
    ]],
    ['1.9.0', [
      'Aba nova Conversa: a conversa da banda inteira. A aba Banda agora é só das pessoas e do convite.',
      'A conversa de cada escala continua dentro da escala; o cartão da escala avisa quando há mensagem nova.'
    ]],
    ['1.8.0', [
      'O líder pode excluir a banda: Banda › Pessoas › Excluir banda (no fim). Pede para digitar o nome da banda para confirmar.'
    ]],
    ['1.7.3', [
      'Convidar ficou à vista: botão no alto da aba Banda e o código de convite logo no começo de Pessoas.'
    ]],
    ['1.7.2', [
      'Ao entrar na conta, o site mostra "Escolha a banda": toque na sua banda, ou crie uma nova, ou entre com código. A tela de criar banda não pisca mais.'
    ]],
    ['1.7.1', [
      'Novo cartão da próxima escala no Início, no estilo agenda: a data grande, o nome, a hora, o local e os rostos de quem toca com você.'
    ]],
    ['1.7.0', [
      'Gerenciar escalas (em Escalas, para quem monta escala): criar a escala, o mês pela agenda fixa e as equipes num lugar só, e editar várias de uma vez (apagar, hora, local, tipo, lembrar quem não respondeu).',
      'Identidade da igreja: o líder coloca o logo e o papel de parede em Banda › Pessoas.'
    ]],
    ['1.6.0', [
      'Aniversários: coloque o seu em Eu › Meu perfil. No dia, a banda vê no Início e pode te dar parabéns com um toque.',
      'Quem acabou de chegar na banda aparece no Início, com um botão para dar boas-vindas. E o cartão da próxima escala mostra os rostos de quem toca com você.'
    ]],
    ['1.5.1', [
      'Página de entrada: a semana de uma banda como uma multitrack. Cada pessoa é uma faixa, o cursor anda com a rolagem e tudo se junta no culto. E o ícone azul novo na aba do navegador.'
    ]],
    ['1.5.0', [
      'Planos: na página de entrada e em louvorstudio.app.br/planos. Tem plano grátis, e todos os planos têm todos os recursos.',
      'Em Eu, o plano da banda: quantas pessoas, o espaço usado e o botão para ver os planos.'
    ]],
    ['1.4.2', [
      'Mais segurança: os links da música só abrem se forem da web, e o site confere as bibliotecas que carrega.'
    ]],
    ['1.4.1', [
      'Nuvem nova: as multitracks enviadas daqui em diante vão para um armazenamento mais rápido. As antigas continuam funcionando.',
      'Na página de entrada: tem plano grátis para a sua banda começar.'
    ]],
    ['1.4.0', [
      'Estúdio igual ao do app: abre mostrando uns 20 segundos, pinça com dois dedos para o zoom, arrastar anda na música e só o toque parado muda o cursor.',
      'A grade do click aparece nas faixas e na régua (compassos), com o ímã; Repetir: dois toques e arraste.',
      'Escalas: em cada função aparecem só as pessoas que marcaram aquela função no perfil.'
    ]],
    ['1.3.0', [
      'Ferramentas no estúdio do site, como no app: Cursor, Repetir, Mover, Cortar, Aparar, Volume e Partes (só o líder), com Desfazer e Refazer.',
      'Cada um edita a própria gravação; as faixas da banda, o líder ou quem tem permissão. O arquivo original nunca muda.'
    ]],
    ['1.2.0', [
      'Estúdio como uma DAW: cada faixa na sua linha, com a onda dela, o volume, o mudo e o solo. O cursor de tempo atravessa todas e a régua mostra as partes.'
    ]],
    ['1.1.0', [
      'Visual novo, igual ao app: azul, com o passe da próxima escala no Início.',
      'No computador, a tela inteira: menu à esquerda com as próximas escalas, Início em duas colunas e o repertório em lista com tom e BPM.',
      'Estúdio no computador com a letra aberta ao lado das faixas.',
      'Página de entrada nova para quem ainda não tem conta, com uma música de exemplo para ouvir cada instrumento.'
    ]],
    ['1.0.0', [
      'O Louvor Studio agora abre no navegador do celular, com as mesmas telas do app.',
      'Escalas: confirme presença, peça troca, marque os dias que não pode e veja quem toca em cada culto.',
      'Repertório com capa, tom, BPM, letra e o link da versão.',
      'Ouça a multitrack: cada instrumento com mudo, solo e volume, as partes da música e repetir um trecho.',
      'Vozes para estudar: ouça junto a voz que o líder liberou.',
      'Conversa da banda e de cada escala, e o mural de avisos.',
      'Para gravar a sua voz, use o app de Android.'
    ]]
  ];

  // ------------------------------------------------------------------ Administrar a banda
  /** Botões grandes, por assunto, para quem cuida da banda (líder ou quem monta escalas). Nulo para os outros. */
  L.adminTiles = function () {
    var lider = L.perm.leader(), esc = L.perm.schedule();
    if (!lider && !esc) return null;
    var semFn = S.members.filter(function (m) { return !m.functions.length; }).length;
    function tile(icon, label, sub, go, badge) {
      return h('button', { class: 'admtile', onclick: go }, h('span', { class: 'admic' }, ic(icon, 20)),
        h('span', { class: 'admtx' }, h('span', { class: 'semi hi' }, label), sub ? h('span', { class: 'tiny muted' }, sub) : null),
        badge ? h('span', { class: 'admbadge' }, String(badge)) : null);
    }
    function grupo(titulo, tiles) { tiles = tiles.filter(Boolean); return tiles.length ? [U.label(titulo), h('div', { class: 'admgrid' }, tiles)] : []; }
    return U.panel('Administrar a banda', 'Settings2',
      grupo('Organização', [
        tile('Tags', 'Funções', semFn ? L.plural(semFn, 'pessoa sem função', 'pessoas sem função') : 'O que cada um faz', function () { L.go({ name: 'funcoes' }); }, semFn),
        tile('ShieldCheck', 'Permissões', 'Quem pode o quê', function () { L.go({ name: 'permissoes' }); }),
        tile('UsersRound', 'Equipes fixas', 'Equipe A, B…', function () { L.go({ name: 'teams' }); }),
        tile('Trash2', 'Lixeira', '30 dias para voltar', function () { L.openTrash(); })
      ]),
      grupo('Agenda', [
        tile('CalendarClock', 'Agenda fixa', 'Cultos de toda semana', function () { L.go({ name: 'templates' }); }),
        tile('SlidersHorizontal', 'Gerenciar escalas', 'Várias de uma vez', function () { L.go({ name: 'gerenciar' }); })
      ]),
      grupo('Comunicação', [
        lider ? tile('Megaphone', 'Mural', 'Avisos para a banda', function () { L.go({ name: 'news' }); }) : null
      ]),
      grupo('Relatórios', [
        tile('ChartColumn', 'Relatórios', 'Músicas, presença e faltas', function () { L.go({ name: 'relatorios' }); })
      ]));
  };

  // ------------------------------------------------------------------ Permissões (todas as pessoas numa lista)
  // O que cada permissão libera: o mesmo texto no site, no Android (AdminScreens.kt) e no iPhone (AdminViews.swift).
  L.PERM_INFO = [
    ['Users', 'Todo mundo', null, ['Vê as escalas, confirma presença, diz "não posso" ou pede troca', 'Marca os dias que não pode e as próprias funções',
      'Ouve as músicas no estúdio (volume, mudo, solo, repetir trecho)', 'Grava a própria voz e ajusta só a própria gravação', 'Conversa na banda e nas escalas e lê o mural']],
    ['CalendarDays', 'Pode montar escalas', 'can_schedule', ['Cria, edita e apaga escalas; escala e troca pessoas (também a escala automática)',
      'Escolhe as músicas da escala, a ordem, o tom do dia e quem canta cada música', 'Agenda fixa, equipes fixas, faltas, relatórios e lixeira']],
    ['Library', 'Pode adicionar músicas', 'can_manage_songs', ['Adiciona, edita e apaga músicas do repertório (capa, letra, multitrack)',
      'Põe músicas na escala, tira, muda a ordem e o tom do dia', 'Não escolhe quem canta (isso é de quem monta escalas)']],
    ['AudioWaveform', 'Pode editar áudio', 'can_edit_audio', ['Ouve e aprova (ou pede para refazer) as gravações de voz da banda',
      'Libera as vozes para os outros estudarem', 'Edita as faixas da banda no estúdio (mover, cortar, volume)']],
    ['Crown', 'Só o líder', null, ['Tudo acima, sempre', 'Dá e tira permissões e passa a liderança', 'Cria e esconde funções do ministério e escreve no mural',
      'Marca as partes da música (Intro, Verso, Refrão…)', 'Troca o código de convite, remove pessoas, assina o plano e exclui a banda']]
  ];
  var PERM_SUB = { can_schedule: 'Cria escalas e chama as pessoas', can_manage_songs: 'Coloca e edita músicas no repertório e põe músicas nas escalas', can_edit_audio: 'Aprova gravações e ajusta o estúdio' };
  /** "Como funcionam as permissões": um cartão por permissão, com o que ela libera. */
  L.permExplain = function () {
    return h('div', { class: 'col', style: { gap: '10px' } }, L.PERM_INFO.map(function (p) {
      return h('section', { class: 'panel', style: { gap: '6px' } },
        h('div', { class: 'row', style: { gap: '8px' } }, ic(p[0], 18, 'accent'), h('span', { class: 'hi semi' }, p[1])),
        h('ul', { class: 'permlist' }, p[3].map(function (t) { return h('li', null, t); })));
    }));
  };
  L.screen('permissoes', function () {
    var lider = L.perm.leader();
    var root = h('div', { class: 'screen' }, U.topRow('Permissões', 'Quem pode o quê na banda'));
    root.appendChild(U.body(lider ? 'Ligue ou desligue em cada pessoa. Vale na hora, no site e nos apps. As permissões se somam: dá para ter mais de uma.'
      : 'Quem pode o quê na banda. Só o líder muda as permissões.', 'var(--muted)', 13));
    function set(mb, k, v) {
      L.run(async function () {
        var patch = {}; patch[k] = v;
        L.must(await sb.from('memberships').update(patch).eq('org_id', S.current.org.id).eq('user_id', mb.user_id));
        await D.refresh(); L.toast(v ? mb.name + ' agora: ' + L.PERM_INFO.find(function (p) { return p[2] === k; })[1].toLowerCase() + '.' : 'Permissão retirada.'); L.render();
      });
    }
    var ordem = S.members.slice().sort(function (a, b) { return (a.role === 'leader' ? 0 : 1) - (b.role === 'leader' ? 0 : 1) || a.name.localeCompare(b.name); });
    root.appendChild(h('div', { class: 'col', style: { gap: '10px' } }, ordem.map(function (mb) {
      var lid = mb.role === 'leader';
      var tem = L.PERM_INFO.filter(function (p) { return p[2] && mb[p[2]]; }).map(function (p) { var t = p[1].replace('Pode ', ''); return t.charAt(0).toUpperCase() + t.slice(1); });
      return h('section', { class: 'panel', style: { gap: '8px' } },
        h('div', { class: 'row', style: { gap: '10px' } }, U.avatar(mb, 38), h('div', { class: 'grow' }, h('div', { class: 'hi semi ell' }, mb.name + (mb.user_id === L.uid() ? ' (você)' : '')),
          h('div', { class: 'muted small' }, lid ? 'Pode tudo' : tem.length ? tem.join(' · ') : 'Integrante (sem permissões extras)')),
          lid ? U.chip('Líder', 'accent', 'Crown') : null),
        // Como era na ficha da pessoa: um interruptor por permissão, vale ao tocar.
        lider && !lid ? L.PERM_INFO.filter(function (p) { return p[2]; }).map(function (p) {
          return U.switchRow(p[1], PERM_SUB[p[2]], !!mb[p[2]], function (v) { set(mb, p[2], v); });
        }) : null);
    })));
    root.appendChild(h('h2', { class: 'gtitle' }, 'Como funcionam as permissões'));
    root.appendChild(L.permExplain());
    return root;
  });

  // ------------------------------------------------------------------ Aba
  L.screen('tab-membros', function () {
    var m = S.current;
    var unread = L.unreadTotal();
    var root = h('div', { class: 'screen' },
      U.tabHead('Banda', [(function (b) { b.style.color = 'var(--accent)'; return b; })(U.iconBtn('UserPlus', 'Convidar pessoas', L.openInvite)), U.iconBtn('RefreshCw', 'Atualizar', L.reload), U.helpBtn('banda')]));
    // A conversa da banda tem aba própria (Conversa); a de cada escala fica dentro da escala.

    // Administrar a banda (15/12/2026): um botão para cada coisa, num lugar só (antes ficavam espalhadas).
    var adm = L.adminTiles();
    if (adm) root.appendChild(adm);
    else root.appendChild(h('div', { class: 'list' }, U.menuRow('ShieldCheck', 'Permissões', 'Quem pode o quê na banda e como funciona', function () { L.go({ name: 'permissoes' }); })));

    // Convidar: primeiro, à vista (antes ficava no fim da lista e ninguém achava)
    root.appendChild(U.panel('Convidar pessoas', 'UserPlus', L.inviteContent()));

    if (L.perm.leader()) root.appendChild(U.body('Toque numa pessoa para marcar as funções dela, mudar as permissões ou remover da banda.', 'var(--muted)', 12));
    root.appendChild(h('div', { class: 'list' }, S.members.map(function (mb) {
      return h('div', { class: 'li', onclick: function () { memberSheet(mb); } }, U.avatar(mb, 42),
        h('div', { class: 'grow' }, h('div', { class: 'hi semi' }, mb.name + (mb.user_id === L.uid() ? ' (você)' : '')),
          h('div', { class: 'muted small ell' }, mb.functions.map(L.fnLabel).join(', ') || 'sem função marcada')),
        mb.role === 'leader' ? U.chip('Líder', 'accent', 'Crown') : mb.can_schedule ? U.chip('Escalas', 'ok', 'CalendarDays') : mb.can_manage_songs ? U.chip('Músicas', 'ok', 'Library') : null);
    })));

    root.appendChild(U.menuRow('Tags', 'Funções do ministério', L.perm.leader() ? 'Crie funções (live, projeção, mix…) e escolha as que a banda usa' : 'As funções que a banda usa', function () { L.go({ name: 'funcoes' }); }));
    if (m.role === 'leader') root.appendChild(L.igreja.panel());
    if (m.role === 'leader') root.appendChild(L.roteiro.musicPanel());

    var limit = Math.max(1, m.org.storage_limit_bytes || 1073741824);
    var deletePanel = m.role === 'leader' ? U.panel('Excluir banda', 'Trash2',
      U.body('Apaga a banda inteira: músicas, multitracks, gravações, escalas e conversas. As pessoas continuam com a conta delas, só saem da banda.', 'var(--muted)', 12),
      U.btn2('Excluir esta banda', 'Trash2', deleteBand, { full: true, danger: true })) : null;
    var f = S.storageUsed / limit;
    root.appendChild(U.panel('Espaço da banda na nuvem', 'Cloud', U.keyValue('Usado', L.bytes(S.storageUsed) + ' de ' + L.bytes(limit)),
      U.bar(f, f > 0.9 ? 'var(--bad)' : f > 0.75 ? 'var(--warn)' : null)));
    root.appendChild(U.panel('Sair da banda', 'LogOut',
      U.body('Você deixa de ver as músicas, escalas e conversas desta banda e sai das próximas escalas. As suas gravações continuam na banda.', 'var(--muted)', 12),
      U.btn2('Sair desta banda', 'LogOut', leaveBand, { full: true, danger: true })));
    if (deletePanel) root.appendChild(deletePanel);
    return root;
  });

  /** Sair da banda (migração 0026). O único líder recebe a explicação do banco: passar a liderança antes. */
  function leaveBand() {
    var m = S.current, st = { busy: false };
    var next = S.services.filter(function (sv) {
      return sv.starts_on >= L.today() && (sv.people || []).some(function (p) { return p.user_id === L.uid(); });
    }).length;
    return L.dialog({
      title: 'Sair de ' + m.org.name + '?',
      body: function () {
        return [U.body('Você perde o acesso à banda' + (next === 0 ? '' : next === 1 ? ' e sai da próxima escala' : ' e sai das ' + next + ' próximas escalas') +
          '. As suas gravações continuam na banda. Para voltar, peça um código de convite ao líder.', null, 14)];
      },
      actions: function (close) {
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Cancelar'),
          h('button', { class: 'textbtn', style: { color: 'var(--bad)' }, onclick: function (e) {
            if (st.busy) return;
            st.busy = true; e.target.disabled = true; e.target.textContent = 'Saindo…';
            L.run(async function () {
              try {
                L.must(await sb.rpc('leave_organization', { _org: m.org.id }));
                L.store.set('banda', null); D.dropCopy();
                close();
                S.current = null; S.choosingBand = true; S.stack = [{ name: 'main' }]; S.tab = 'inicio';
                await D.refresh();
                L.toast('Você saiu da banda ' + m.org.name + '.');
                L.render();
              } finally { st.busy = false; e.target.disabled = false; e.target.textContent = 'Sair da banda'; }
            });
          } }, 'Sair da banda')];
      }
    });
  }

  /** Excluir a banda (só o líder): diz o que some e pede para digitar o nome da banda. Migração 0022. */
  function deleteBand() {
    var m = S.current, st = { typed: '', busy: false };
    var others = S.members.filter(function (x) { return x.user_id !== L.uid(); }).length;
    var dlg = L.dialog({
      title: 'Excluir ' + m.org.name + '?',
      live: true,
      body: function () {
        return [
          U.body('Some para sempre: ' + L.plural(S.projects.length, 'música', 'músicas') + ' com as multitracks e gravações, ' + L.plural(S.services.length, 'escala', 'escalas') +
            ', as conversas e o mural.' + (others ? ' ' + L.plural(others, 'pessoa perde', 'pessoas perdem') + ' o acesso à banda.' : ''), null, 14),
          m.org.plan && m.org.plan !== 'free' ? U.body('A banda está num plano pago: a assinatura é cancelada junto e não há novas cobranças.', 'var(--warn)', 13) : null,
          U.body('Para confirmar, digite o nome da banda: ' + m.org.name, 'var(--muted)', 13),
          U.field('', 'Nome da banda', function (v) { st.typed = v; var b = document.getElementById('excluir-ok'); if (b) b.disabled = !match(); }, { max: 80 })
        ];
      },
      actions: function (close) {
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Cancelar'),
          h('button', { id: 'excluir-ok', class: 'textbtn', disabled: true, style: { color: 'var(--bad)' }, onclick: function (e) {
            if (!match() || st.busy) return;
            st.busy = true; e.target.disabled = true; e.target.textContent = 'Excluindo…';
            L.run(async function () {
              try {
                var covers = S.projects.map(function (p) { return p.cover_path; }).filter(Boolean);
                if (covers.length) await sb.storage.from('covers').remove(covers);
                var imgs = [S.church.logoPath, S.church.wallPath].filter(Boolean);
                if (imgs.length) await sb.storage.from('igreja').remove(imgs);
                if (m.org.plan && m.org.plan !== 'free') {
                  try { await sb.functions.invoke((window.LSPlanos && LSPlanos.FN_ASSINAR) || 'smart-processor', { body: { action: 'cancel', org_id: m.org.id } }); } catch (x) { /* segue a exclusão */ }
                }
                L.must(await sb.rpc('delete_organization', { _org: m.org.id, _name: st.typed.trim() }));
                try { await sb.functions.invoke('r2', { body: { action: 'empty_trash' } }); } catch (x) { /* a lixeira espera a função ser atualizada */ }
                L.store.set('banda', null); D.dropCopy();
                close();
                S.current = null; S.choosingBand = true; S.stack = [{ name: 'main' }]; S.tab = 'inicio';
                await D.refresh();
                L.toast('A banda ' + m.org.name + ' foi excluída.');
                L.render();
              } finally { st.busy = false; }
            });
          } }, 'Excluir para sempre')];
      }
    });
    function match() { return st.typed.trim().toLowerCase() === m.org.name.trim().toLowerCase(); }
    return dlg;
  }

  /** O código de convite com copiar e mandar pelo WhatsApp (aba Banda e a janela de convite). */
  /** Link do convite: abre o site com o código já preenchido (também é o que o QR code leva). */
  L.inviteLink = function (code) { return 'https://louvorstudio.app.br/?convite=' + encodeURIComponent(code); };
  /** QR code do convite, desenhado aqui mesmo (vendor/qrcode.js, MIT, carregado só ao abrir). */
  function qrBox(code) {
    var box = h('div', { class: 'qrbox', 'aria-label': 'QR code do convite' }, U.spinner());
    function draw() {
      var q = window.qrcode(0, 'M'); q.addData(L.inviteLink(code)); q.make();
      box.innerHTML = q.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
    }
    if (window.qrcode) draw();
    else {
      var sc = document.createElement('script'); sc.src = 'vendor/qrcode.js'; sc.onload = draw;
      sc.onerror = function () { box.replaceChildren(U.body('Não deu para mostrar o QR code agora.', 'var(--muted)', 12)); };
      document.head.appendChild(sc);
    }
    return box;
  }
  L.inviteContent = function () {
    var m = S.current, code = m.org.invite_code;
    var qr = { open: false };
    var qrWrap = h('div');
    function qrToggle() {
      qr.open = !qr.open;
      qrWrap.replaceChildren(qr.open ? h('div', { class: 'col', style: { alignItems: 'center', gap: '6px' } }, qrBox(code),
        U.body('Peça para a pessoa apontar a câmera do celular. Abre o Louvor Studio com o código já preenchido.', 'var(--muted)', 12)) : null);
      qrBtn.textContent = qr.open ? 'Esconder o QR code' : 'Mostrar o QR code';
    }
    var qrBtn = h('button', { class: 'textbtn', style: { alignSelf: 'flex-start', fontSize: '13px', padding: '4px 0' }, onclick: qrToggle }, 'Mostrar o QR code');
    return [
      U.body('Quem tiver este código entra na banda como integrante. Mande pelo WhatsApp, copie ou mostre o QR code.', 'var(--muted)', 13),
      h('div', { class: 'invitecode' }, h('div', { class: 'grow' }, h('div', { class: 'muted small' }, 'Código de convite'), h('div', { class: 'c' }, code)),
        U.iconBtn('Copy', 'Copiar código', function () { copy(code); L.toast('Código copiado.'); }),
        U.iconBtn('Link', 'Copiar o link do convite', function () { copy(L.inviteLink(code)); L.toast('Link do convite copiado.'); })),
      qrBtn, qrWrap,
      L.perm.leader() ? h('button', { class: 'textbtn', style: { alignSelf: 'flex-start', fontSize: '13px', padding: '4px 0' }, onclick: function () {
        L.run(async function () { L.must(await sb.rpc('new_invite_code', { _org: S.current.org.id })); await D.refresh(); L.toast('Código de convite trocado. O antigo não vale mais.'); L.render(); });
      } }, 'Trocar o código (o antigo deixa de valer)') : null,
      U.btn('Convidar pelo WhatsApp', 'Share2', function () {
        var text = ['Entre na banda ' + m.org.name + ' no Louvor Studio! 🎶', '', '1. Abra este link no celular e crie sua conta (tem plano grátis): ' + L.inviteLink(code),
          '2. O código já vem preenchido. No app, toque em "Entrar com código de convite" e digite o código abaixo.', '', 'Código de convite: ' + code].join('\n');
        if (navigator.share) navigator.share({ text: text }).catch(function () { /* cancelou */ });
        else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      }, { full: true })];
  };
  L.openInvite = function () {
    L.dialog({
      title: 'Convidar para a banda',
      body: function () { return L.inviteContent(); },
      actions: function (close) { return [h('button', { class: 'textbtn muted', onclick: close }, 'Fechar')]; }
    });
  };

  function copy(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () { /* sem permissão */ });
  }


  /** Ficha de uma pessoa: funções, voz, sobre e (para o líder) as permissões. */
  function memberSheet(mb) {
    var isMe = mb.user_id === L.uid();
    function set(patch, ok, close) {
      close();
      L.run(async function () {
        L.must(await sb.from('memberships').update(patch).eq('org_id', S.current.org.id).eq('user_id', mb.user_id));
        await D.refresh(); L.toast(ok); L.render();
      });
    }
    // Funções: o líder ou a própria pessoa marcam várias de uma vez, sem a janela fechar. Nada é gravado até tocar
    // em Salvar (pedido de 05/12/2026: um toque por engano não pode já mudar a função da pessoa).
    var podeFuncoes = isMe || L.perm.leader(), draft = mb.functions.slice(), salvando = false;
    function mudou() { return draft.slice().sort().join(',') !== mb.functions.slice().sort().join(','); }
    function toggleFn(id) {
      var i = draft.indexOf(id); if (i >= 0) draft.splice(i, 1); else draft.push(id);
      dlg.rebuild();
    }
    function salvarFuncoes() {
      if (salvando || !mudou()) return;
      salvando = true; dlg.rebuild();
      var agora = draft.slice();
      L.run(async function () {
        try {
          L.must(await sb.from('memberships').update({ functions: agora }).eq('org_id', S.current.org.id).eq('user_id', mb.user_id));
          mb.functions.splice(0, mb.functions.length); agora.forEach(function (x) { mb.functions.push(x); });
          if (isMe && S.current) S.current.functions = agora.slice();
          L.toast(isMe ? 'Suas funções foram salvas.' : 'Funções de ' + mb.name.split(' ')[0] + ' salvas.');
          L.render();
        } finally { salvando = false; dlg.rebuild(); }
      });
    }
    var dlg = L.dialog({
      live: true,
      title: h('div', { class: 'row', style: { gap: '12px' } }, U.avatar(mb, 48), h('div', null, h('div', { class: 'hi bold', style: { fontSize: '18px' } }, mb.name), h('div', { class: 'muted small' }, mb.role === 'leader' ? 'Líder' : 'Integrante'))),
      body: function (close) {
        var voice = L.VOICES.find(function (v) { return v[0] && v[0] === mb.voice_type; });
        var next = L.upcoming().filter(function (s) { return s.people.some(function (p) { return p.user_id === mb.user_id; }); }).slice(0, 3);
        return [
          podeFuncoes ? [U.label(isMe ? 'Suas funções' : 'Funções de ' + mb.name.split(' ')[0]),
            U.body('Marque ou desmarque e toque em Salvar. Dá para marcar várias.', 'var(--muted)', 12),
            L.fnPicker(draft, toggleFn)] : [
            mb.functions.length ? h('div', { class: 'row', style: { gap: '10px' } }, mb.functions.slice(0, 6).map(function (f) { return h('span', { class: 'accent', title: L.fnLabel(f) }, ic(L.fnIcon(f), 18)); })) : null,
            U.body(mb.functions.map(L.fnLabel).join(', ') || 'Ainda não marcou o que faz na banda.', null, 13)],
          voice ? U.keyValue('Voz', voice[1]) : null,
          mb.bio ? U.body(mb.bio, 'var(--muted)', 13) : null,
          next.length ? [U.label('Próximas escalas'), next.map(function (s) { return h('div', { style: { fontSize: '13px' } }, s.title + ' · ' + L.serviceWhen(s.starts_on)); })] : null,
          L.perm.schedule() && !isMe ? U.btn2((S.availability[mb.user_id] || []).length ? 'Disponibilidade: ' + L.plural(S.availability[mb.user_id].length, 'horário', 'horários') : 'Disponibilidade: qualquer horário',
            'CalendarCheck', function () { close(); setTimeout(function () { L.go({ name: 'memberavail', id: mb.user_id }); }, 60); }, { full: true }) : null,
          L.perm.leader() && !isMe ? [U.label('Permissões'),
            U.switchRow('Pode editar áudio', 'Aprova gravações e ajusta o estúdio', mb.can_edit_audio || mb.role === 'leader', function (v) { set({ can_edit_audio: v }, v ? mb.name + ' agora pode editar áudio.' : 'Permissão retirada.', close); }, mb.role === 'leader'),
            U.switchRow('Pode montar escalas', 'Cria escalas e chama as pessoas', mb.can_schedule || mb.role === 'leader', function (v) { set({ can_schedule: v }, v ? mb.name + ' agora pode montar escalas.' : 'Permissão retirada.', close); }, mb.role === 'leader'),
            U.switchRow('Pode adicionar músicas', 'Coloca e edita músicas no repertório e põe músicas nas escalas', mb.can_manage_songs || mb.role === 'leader', function (v) { set({ can_manage_songs: v }, v ? mb.name + ' agora pode adicionar músicas.' : 'Permissão retirada.', close); }, mb.role === 'leader'),
            U.switchRow('Líder', 'Pode tudo, inclusive mudar permissões', mb.role === 'leader', function (v) { set({ role: v ? 'leader' : 'member' }, v ? mb.name + ' agora é líder.' : mb.name + ' agora é integrante.', close); }),
            U.btn2('Remover da banda', 'UserMinus', function () { close(); setTimeout(function () { removeMember(mb); }, 60); }, { full: true, danger: true })] : null
        ];
      },
      // Com função marcada e ainda não salva, o rodapé (sempre à vista) mostra Desfazer e Salvar funções.
      actions: function (close) {
        if (podeFuncoes && (mudou() || salvando)) return [
          h('button', { class: 'textbtn muted', disabled: salvando, onclick: function () { draft = mb.functions.slice(); dlg.rebuild(); } }, 'Desfazer'),
          h('button', { class: 'textbtn', style: { fontWeight: 600 }, disabled: salvando, onclick: salvarFuncoes }, salvando ? 'Salvando…' : 'Salvar funções')];
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Fechar')];
      }
    });
  }

  /** O líder tira a pessoa da banda (e, por padrão, troca o código de convite). Migração 0024. */
  function removeMember(mb) {
    var first = mb.name.split(' ')[0], st = { code: true };
    var next = L.upcoming().filter(function (s) { return s.people.some(function (p) { return p.user_id === mb.user_id; }); }).length;
    L.dialog({
      title: 'Remover ' + first + ' da banda?',
      body: function () {
        return [U.body(first + ' perde o acesso à banda' + (next === 1 ? ' e sai da próxima escala' : next > 1 ? ' e sai das ' + next + ' próximas escalas' : '') + '. As gravações que ' + first + ' fez continuam na banda.', null, 14),
          U.switchRow('Trocar o código de convite', 'Assim ' + first + ' não volta com o código antigo. Quem já está na banda não é afetado.', st.code, function (v) { st.code = v; })];
      },
      actions: function (close) {
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Cancelar'), h('button', { class: 'textbtn', style: { color: 'var(--bad)' }, onclick: function (e) {
          e.target.disabled = true; e.target.textContent = 'Removendo…';
          L.run(async function () {
            var org = S.current.org.id;
            var r = await sb.rpc('remove_member', { _org: org, _user: mb.user_id });
            if (r.error && /function|não encontrad|schema cache/i.test(r.error.message)) r = await sb.from('memberships').delete().eq('org_id', org).eq('user_id', mb.user_id);
            L.must(r);
            if (st.code) await sb.rpc('new_invite_code', { _org: org });
            close();
            await D.refresh();
            L.toast(first + ' saiu da banda.' + (st.code ? ' O código de convite foi trocado.' : ''));
            L.render();
          });
        } }, 'Remover')];
      }
    });
  }

  // ------------------------------------------------------------------ Conversa
  var C = null; // { ch, msgs, timer, text }
  L.screen('chat', function (r) { return chatView(r.id || null, false); });
  L.screen('tab-conversa', function () { return chatView(null, true); });

  function chatView(serviceId, asTab) {
    var ch = serviceId || '';
    var service = serviceId ? L.service(serviceId) : null;
    var fresh = !C || C.ch !== ch;
    if (fresh) {
      if (C && C.timer) clearInterval(C.timer);
      C = { ch: ch, msgs: null, timer: null, text: '', sending: false };
    }
    var c = C;
    var me = L.uid();
    var list = h('div', { class: 'msgs' });
    var ta = h('textarea', { rows: 1, placeholder: 'Mensagem', maxlength: 2000, 'aria-label': 'Mensagem' });
    ta.value = c.text;
    var sendBtn = h('button', { class: 'sendbtn' + (c.text.trim() ? ' on' : ''), 'aria-label': 'Enviar', onclick: send }, ic('Send', 20));
    ta.addEventListener('input', function () {
      c.text = ta.value;
      sendBtn.classList.toggle('on', !!c.text.trim());
      ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px';
    });

    function paint() {
      list.replaceChildren();
      if (c.msgs === null) { list.appendChild(h('div', { class: 'fill-center', style: { minHeight: '40vh' } }, h('div', { class: 'spinner' }))); return; }
      if (!c.msgs.length) list.appendChild(h('div', { class: 'empty', style: { paddingTop: '40px' } }, service ? 'Nenhuma mensagem ainda. Combine aqui os detalhes desta escala.' : 'A conversa da banda inteira. Nenhuma mensagem ainda: diga um oi!'));
      var prevDay = null, prevAuthor = null;
      var bloqueados = L.blocked();
      c.msgs.filter(function (msg) { return bloqueados.indexOf(msg.author) < 0; }).forEach(function (msg) {
        var dt = new Date(msg.created_at);
        var day = L.iso(dt);
        if (day !== prevDay) {
          var t0 = L.today();
          list.appendChild(h('div', { class: 'daysep' }, day === t0 ? 'Hoje' : day === L.addDays(t0, -1) ? 'Ontem' : L.cap(L.fullDate(day))));
        }
        var mine = msg.author === me;
        var showName = prevAuthor !== msg.author || day !== prevDay;
        var bubble = h('div', { class: 'bubble' },
          !mine && showName ? h('div', { class: 'who' }, L.nameOf(msg.author)) : null,
          h('div', { class: 'txt' }, U.textLinks(msg.body)),
          h('div', { class: 'tm' }, String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0')));
        // Segurar (ou botão direito): denunciar e bloquear (mensagem dos outros) e apagar (a minha, ou o líder).
        bubble.addEventListener('contextmenu', function (e) { e.preventDefault(); msgMenu(bubble, msg, mine); });
        holdToDelete(bubble, function () { msgMenu(bubble, msg, mine); });
        list.appendChild(h('div', { class: 'bubrow' + (mine ? ' mine' : ''), style: { marginTop: showName ? '6px' : 0 } },
          !mine ? (showName ? U.avatar(L.member(msg.author), 30) : h('span', { style: { width: '30px', flex: 'none' } })) : null, bubble));
        prevDay = day; prevAuthor = msg.author;
      });
      setTimeout(function () { list.scrollTop = list.scrollHeight; }, 0);
    }

    function lastAt() { return c.msgs && c.msgs.length ? c.msgs[c.msgs.length - 1].created_at : null; }
    async function load() {
      try { c.msgs = await D.messages(serviceId); } catch (e) { c.msgs = []; L.toast(L.errorText(e)); }
      D.markRead(ch, lastAt());
      if (C === c) c.paint();
      c.timer = setInterval(async function () {
        var here = asTab ? (L.route().name === 'main' && S.tab === 'conversa') : L.route().name === 'chat';
        if (C !== c || !here) { clearInterval(c.timer); C = null; return; }
        if (document.hidden) return;
        var last = c.msgs.length ? c.msgs[c.msgs.length - 1].created_at : null;
        try {
          var news = await D.messages(serviceId, last);
          var fresh = news.filter(function (n) { return !c.msgs.some(function (x) { return x.id === n.id; }); });
          if (fresh.length) { c.msgs = c.msgs.concat(fresh); D.markRead(ch, lastAt()); c.paint(); }
        } catch (e) { /* sem internet: tenta de novo */ }
      }, 3000);
    }
    async function send() {
      var body = c.text.trim();
      if (!body || c.sending) return;
      c.sending = true;
      try {
        L.must(await sb.from('messages').insert({ org_id: S.current.org.id, service_id: serviceId, body: body }));
        c.text = ''; ta.value = ''; ta.style.height = 'auto'; sendBtn.classList.remove('on');
        var last = c.msgs.length ? c.msgs[c.msgs.length - 1].created_at : null;
        var news = await D.messages(serviceId, last);
        c.msgs = c.msgs.concat(news.filter(function (n) { return !c.msgs.some(function (x) { return x.id === n.id; }); }));
        D.markRead(ch, lastAt());
        c.paint();
      } catch (e) { L.toast(L.errorText(e)); } finally { c.sending = false; }
    }
    function msgMenu(anchor, msg, mine) {
      var nome = L.nameOf(msg.author);
      var items = [];
      if (!mine) {
        items.push(['MessageSquareWarning', 'Denunciar mensagem', function () { report(msg, nome); }]);
        items.push(['Ban', 'Bloquear ' + nome.split(' ')[0], function () {
          L.confirm('Bloquear ' + nome + '?', 'Você deixa de ver as mensagens desta pessoa nas conversas. Para desbloquear, vá em Eu › Pessoas bloqueadas.', 'Bloquear', function () {
            L.setBlocked(msg.author, true); c.paint(); L.toast(nome + ' bloqueado(a).');
          }, true);
        }]);
      }
      if (mine || L.perm.leader()) items.push(['Trash2', 'Apagar mensagem', function () { askDelete(msg); }]);
      if (items.length) L.menu(anchor, items);
    }
    // A denúncia vai por e-mail para a equipe (respondemos em até 24 horas), como no app.
    function report(msg, nome) {
      var corpo = 'Quero denunciar esta mensagem.\n\nBanda: ' + (S.current && S.current.org.name || '') + '\nAutor: ' + nome + ' (' + msg.author + ')\nMensagem (' + msg.id + '):\n' + msg.body + '\n\nMotivo:';
      location.href = 'mailto:contato@louvorstudio.app.br?subject=' + encodeURIComponent('Denúncia de mensagem') + '&body=' + encodeURIComponent(corpo);
    }
    function askDelete(msg) {
      L.confirm('Apagar mensagem?', '"' + msg.body.slice(0, 120) + '" some para todos.', 'Apagar', function () {
        L.run(async function () { L.must(await sb.from('messages').delete().eq('id', msg.id)); c.msgs = c.msgs.filter(function (x) { return x.id !== msg.id; }); c.paint(); });
      }, true);
    }
    c.paint = paint;
    paint();
    if (fresh) load();
    return h('div', { class: 'chat' + (asTab ? ' astab' : '') },
      asTab ? h('div', { style: { padding: '16px 16px 4px' } }, U.tabHead('Conversa', [(function (b) { b.style.color = 'var(--accent)'; return b; })(U.iconBtn('UserPlus', 'Convidar pessoas', L.openInvite)), U.helpBtn('banda')]))
        : h('div', { style: { padding: '8px 8px 0' } }, U.topRow(service ? service.title : 'Conversa da banda', service ? L.scheduleLine(service) : 'Todo mundo da banda lê',
          service ? U.iconBtn('CalendarDays', 'Abrir a escala', function () { L.go({ name: 'escala', id: service.id }); }) : null,
          function () { D.markRead(ch, lastAt()); L.back(); })),
      list,
      h('div', { class: 'composer' }, ta, sendBtn));
  }

  /** Segurar a mensagem (como no app): apaga. */
  function holdToDelete(el, fn) {
    var t = null;
    el.addEventListener('touchstart', function () { t = setTimeout(fn, 600); }, { passive: true });
    ['touchend', 'touchmove', 'touchcancel'].forEach(function (ev) { el.addEventListener(ev, function () { clearTimeout(t); }, { passive: true }); });
  }

  // ------------------------------------------------------------------ Avisos e novidades
  var N = { tab: 0 };
  L.screen('news', function () {
    if (!N.seen) { N.seen = true; D.markNewsSeen(); D.reloadAnnouncements().then(function () { D.markNewsSeen(); if (L.route().name === 'news') L.render(); }); }
    var leader = L.perm.leader();
    var root = h('div', { class: 'screen' },
      U.topRow('Avisos e novidades', null, leader && N.tab === 0 ? U.iconBtn('Plus', 'Escrever aviso', noticeDialog) : null, function () { N.seen = false; L.back(); }),
      h('div', { class: 'row' }, U.toggle('Mural da banda', N.tab === 0, 'Megaphone', function () { N.tab = 0; L.render(); }),
        U.toggle('Novidades', N.tab === 1, 'Sparkles', function () { N.tab = 1; L.render(); })));
    if (N.tab === 0) {
      var list = S.announcements.slice().sort(function (a, b) { return (b.pinned - a.pinned) || (a.created_at < b.created_at ? 1 : -1); });
      if (!list.length) root.appendChild(U.empty(leader ? 'Nenhum aviso. Toque em + para escrever o primeiro.' : 'Nenhum aviso do líder por enquanto.'));
      list.forEach(function (n) { root.appendChild(L.noticeCard(n, false)); });
      if (leader && list.length) root.appendChild(U.btn2('Escrever aviso', 'Plus', noticeDialog, { full: true }));
    } else {
      L.NEWS.forEach(function (x, i) {
        root.appendChild(U.panel('Versão ' + x[0] + ' do site', i === 0 ? 'Sparkles' : 'Info', x[1].map(function (line) {
          return h('div', { class: 'row top' }, h('span', { class: 'accent', style: { width: '16px', flex: 'none' } }, '•'), U.body(line, null, 13));
        })));
      });
    }
    return root;
  });

  L.noticeCard = function (n, compact) {
    var leader = L.perm.leader();
    var d = new Date(n.created_at);
    return h('div', { class: 'notice' + (n.pinned ? ' pinned' : ''), onclick: compact ? function () { L.go({ name: 'news' }); } : null, style: compact ? { cursor: 'pointer' } : null },
      h('div', { class: 'row' }, n.pinned ? ic('Pin', 14, 'accent') : null, h('span', { class: 'hi semi grow', style: { fontSize: '15px' } }, n.title),
        leader && !compact ? [U.iconBtn(n.pinned ? 'PinOff' : 'Pin', n.pinned ? 'Desafixar' : 'Fixar no topo', function () {
          L.run(async function () { L.must(await sb.from('announcements').update({ pinned: !n.pinned }).eq('id', n.id)); await D.reloadAnnouncements(); L.render(); });
        }, { color: 'var(--muted)' }), U.iconBtn('Trash2', 'Apagar aviso', function () {
          L.confirm('Apagar aviso?', null, 'Apagar', function () {
            L.run(async function () { L.must(await sb.from('announcements').delete().eq('id', n.id)); await D.reloadAnnouncements(); L.render(); });
          }, true);
        }, { color: 'var(--muted)' })] : null),
      n.body ? h('div', { class: 'body', style: compact ? { display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' } : null }, n.body) : null,
      h('div', { class: 'muted tiny' }, [n.author ? L.nameOf(n.author) : null, String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0')].filter(Boolean).join(' · ')));
  };

  function noticeDialog() {
    var st = { title: '', body: '', pinned: false };
    L.dialog({
      sticky: true, title: 'Aviso para a banda',
      body: function () {
        return [U.field('', 'Título', function (v) { st.title = v.slice(0, 100); }, { max: 100 }),
          U.field('', 'Texto (opcional)', function (v) { st.body = v.slice(0, 2000); }, { multiline: true, rows: 3, max: 2000 }),
          U.switchRow('Fixar no topo', 'Fica em cima no Início até você desafixar', false, function (v) { st.pinned = v; })];
      },
      actions: function (close) {
        return [h('button', { class: 'textbtn muted', onclick: close }, 'Cancelar'), h('button', { class: 'textbtn', onclick: function () {
          if (!st.title.trim()) { L.toast('Escreva um título.'); return; }
          close();
          L.run(async function () {
            L.must(await sb.from('announcements').insert({ org_id: S.current.org.id, title: st.title.trim(), body: st.body.trim() || null, pinned: st.pinned }));
            await D.reloadAnnouncements(); L.toast('Aviso publicado.'); L.render();
          });
        } }, 'Publicar')];
      }
    });
  }
})();
