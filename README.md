# PokeIdle - Gerenciador de várias contas

Aplicativo desktop para abrir várias contas do PokeIdle em uma única janela Electron.

## Como abrir

1. Extraia o ZIP inteiro para uma pasta.
2. Abra Abrir.bat.
3. Na primeira execução, o programa instala as dependências automaticamente. É necessário ter o Node.js LTS instalado.
4. Nas próximas vezes, basta abrir Abrir.bat.

## Grupos de contas

- O programa começa com o Grupo 1: uma conta principal e três contas secundárias/fakes.
- Use + Adicionar grupo para criar outra linha com quatro contas.
- Cada conta tem sessão e armazenamento próprios.
- Os grupos criados ficam salvos ao fechar e abrir o programa.
- Um grupo pode ser removido com confirmação. A remoção tira os painéis da tela, mas não apaga os dados de login guardados no computador.
- O Grupo 1 continua usando as partições antigas persist:conta1 até persist:conta4, preservando os logins já existentes.

## Atualizar

1. Feche o PokeIdle se estiver aberto.
2. Abra Atualizar.bat dentro da pasta do programa.
3. Aguarde a mensagem ATUALIZACAO CONCLUIDA.
4. Abra Abrir.bat novamente.

O atualizador baixa os arquivos mais recentes da branch principal do GitHub e cria uma cópia temporária de segurança antes de substituir os arquivos. Ele não apaga as sessões de login do jogo, que ficam no armazenamento persistente do Electron.

## Requisitos

- Windows 10 ou 11
- Node.js LTS (https://nodejs.org)
- Conexão com a internet para instalar dependências e atualizar

## Observações

- Cada painel carrega https://pokeidle.io/app.
- Os dados exibidos no painel de informações são lidos da interface do jogo; o leitor não clica nem envia ações ao jogo.
