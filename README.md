# PokeIdle - Gerenciador de várias contas

Aplicativo desktop para abrir e administrar várias contas do PokeIdle em uma única janela Electron.

## Como abrir

1. Extraia o ZIP inteiro para uma pasta.
2. Execute `Abrir.bat`.
3. Na primeira execução, o programa instala as dependências automaticamente. É necessário ter o Node.js LTS instalado.
4. Nas próximas vezes, basta executar `Abrir.bat`.

## Grupos de contas

- O programa começa com o Grupo 1, organizado em quatro posições: uma conta principal e três fakes.
- Use **+ Adicionar grupo** para criar outro grupo com quatro posições.
- Cada conta utiliza uma sessão e um armazenamento próprios.
- Os grupos criados ficam salvos ao fechar e abrir o programa.
- Um grupo pode ser removido com confirmação. Isso remove os painéis da tela, mas não apaga os dados de login guardados no computador.
- O Grupo 1 continua usando as partições antigas `persist:conta1` até `persist:conta4`, preservando os logins já existentes.

## Controles individuais das contas

Cada conta possui controles próprios:

- **− / +**: diminuir ou aumentar o zoom.
- **Som ligado / Mudo**: controlar o áudio daquela conta.
- **Recarregar**: recarregar somente aquela conta.
- **Ampliar / Voltar**: ampliar o painel ou retornar à grade.
- **X**: fechar somente aquela conta, sem fechar as outras do grupo.
- **+ no espaço vazio**: recriar uma conta na posição que foi fechada.

Ao fechar uma conta pelo **X**, o painel é removido da tela, mas a sessão persistente não é apagada. Ao usar o **+** daquele espaço, o aplicativo abre novamente a mesma posição e reutiliza a sessão correspondente.

## Só informações

- Use **Só informações** para visualizar os dados lidos das contas sem manter os painéis do jogo visíveis.
- Os cartões são organizados por grupo e seguem a ordem das posições: principal, fake 1, fake 2 e fake 3.
- O painel pode exibir nível, XP, Gold, Hunt, equipe, Pokébolas, poções, Revives e estatísticas da sessão, como XP/h, Gold/h, capturas e lucro, quando essas informações estão disponíveis na interface do jogo.
- O botão **Ver jogo** retorna à conta correspondente.
- As posições fechadas aparecem como espaços vazios e não são confundidas com os cartões das outras contas.

Os dados são lidos da interface do jogo. O leitor não clica em botões nem envia ações ao jogo.

## Proxy por grupo

- Cada grupo possui sua própria configuração de proxy.
- O proxy configurado no grupo é compartilhado pelas quatro posições daquele grupo.
- As credenciais são armazenadas criptografadas pelo recurso de armazenamento seguro do Electron no Windows.
- Use o botão **Proxy** no cabeçalho do grupo para configurar ou alterar a conexão.

## Desempenho e monitoramento

- O aplicativo mostra o uso aproximado de CPU e RAM do próprio app e da RAM utilizada no computador.
- Cada painel exibe sua medição de FPS; o aplicativo também mostra um resumo.
- Os callbacks de animação dos painéis têm um limite aproximado de 15 FPS para reduzir atividade.
- A leitura das informações é feita uma conta por vez para evitar picos de uso.
- Quando o modo **Só informações** está aberto, os painéis do jogo ficam ocultos.

## Atualizar

1. Feche o PokeIdle se estiver aberto.
2. Execute `Atualizar.bat` dentro da pasta do programa.
3. Aguarde a mensagem **ATUALIZACAO CONCLUIDA!**.
4. Abra `Abrir.bat` novamente.

O atualizador baixa os arquivos mais recentes da branch principal do GitHub e cria uma cópia temporária de segurança antes de substituir os arquivos. Ele não apaga as sessões de login do jogo, que ficam no armazenamento persistente do Electron.

Se o Windows mostrar o arquivo como `Atualizar.bat.txt`, habilite **Exibir → Mostrar → Extensões de nomes de arquivos** no Explorador e renomeie para `Atualizar.bat`.

## Requisitos

- Windows 10 ou 11
- Node.js LTS: https://nodejs.org
- Conexão com a internet para instalar dependências, carregar o jogo e atualizar

## Observações

- Cada painel carrega https://pokeidle.io/app.
- Fechar um painel pelo **X** não equivale a remover um grupo: apenas aquela posição sai da grade, e o login permanece salvo no computador.
- Remover um grupo também não apaga as sessões persistentes das contas.
