# sigo — protótipo UX

Protótipo navegável de um organizador de candidaturas, baseado nos materiais da Equipe Fluxo Noturno. Interface em português com apresentação em scrollytelling, grids assimétricos e versão responsiva.

## Marca

**sigo** combina acompanhamento de candidaturas com a ideia de seguir em frente. O símbolo desenha um caminho em forma de “s”, com um ponto marcando a próxima etapa. A identidade mantém o roxo `#6a4ee9`, o verde `#dfff94` e a fonte Satoshi. Assinatura: “Cada etapa, um novo caminho.”

Arquivos em [`public/brand`](public/brand): [logo SVG](public/brand/sigo-logo.svg), [versão para fundos escuros](public/brand/sigo-logo-clara.svg), [símbolo](public/brand/sigo-simbolo.svg), [PNG transparente](public/brand/sigo-logo.png) e [apresentação](public/brand/sigo-apresentacao.png). As letras dos SVGs estão convertidas em contornos e dispensam a instalação da fonte.

## Rodar localmente

Requer Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev
```

Abra o endereço indicado pelo Vite. Para gerar e conferir a versão de produção:

```bash
npm run build
npm run preview
```

## Publicar na Vercel

1. Importe o repositório na Vercel.
2. Se esta pasta estiver dentro do repositório `2026`, selecione **prototipoux** em **Root Directory**.
3. Use o preset **Vite**, comando de build `npm run build` e saída `dist`.
4. Publique. Não são necessárias variáveis de ambiente ou backend.

O arquivo `vercel.json` configura o retorno ao `index.html` ao acessar diretamente uma rota interna.

## Telas e navegação

| Rota | Tela |
| --- | --- |
| `/` | Apresentação com scrollytelling |
| `/entrar` | Login demonstrativo |
| `/cadastro` | Criar perfil demonstrativo |
| `/recuperar-senha` | Simulação de recuperação |
| `/primeiros-passos` | Objetivos iniciais |
| `/painel` | Visão geral das candidaturas e compromissos |
| `/vagas` | Busca centralizada de vagas externas, filtros, detalhes e confirmação de inscrição |
| `/fontes` | Fontes do sigo, fontes opcionais da comunidade e importação de pacotes de vagas |
| `/candidaturas` | Busca, filtros, lista, quadro e exportação CSV |
| `/candidaturas/nova` | Registro de candidatura |
| `/candidaturas/:id` | Informações, etapas, contatos, notas e histórico |
| `/candidaturas/:id/editar` | Edição de candidatura |
| `/agenda` | Calendário e gerenciamento de compromissos |
| `/historico` | Processos encerrados e reabertura |
| `/perfil` | Perfil, preferências e restauração dos exemplos |
| `/sobre` | Pesquisa, persona, mapa de empatia e mapa navegável das telas |
| `/evolucao` | Apresentação da evolução do elo ao sigo, com capturas das versões e navegação pelas setas do teclado |

Fluxo sugerido: buscar uma vaga → consultar os detalhes → abrir o anúncio externo → voltar e marcar **Já me inscrevi** → acompanhar a candidatura → atualizar a etapa → adicionar um compromisso → consultar a agenda.

## Busca e fontes de vagas

- A busca reúne uma seleção pré-cadastrada de links reais de vagas do LinkedIn, InfoJobs/Pandapé e Gupy. Resumos e links estão em `src/opportunities.js`, com data da curadoria. Não são resultados em tempo real; confirme os dados e a disponibilidade no anúncio original.
- As fontes do sigo começam ativas. A opção **Incluir fontes da comunidade** habilita o catálogo adicional de ProgramaThor e GitHub/Backend BR. Cada fonte também pode ser ativada ou desativada individualmente em **Fontes de vagas**.
- Título e botão de origem abrem a vaga externa em outra aba. **Ver detalhes** apresenta o resumo dentro do sigo. Apenas **Já me inscrevi** registra a candidatura, na etapa **Enviada**, com empresa, cargo, origem e link preenchidos. Abrir o anúncio não significa se candidatar.
- O registro evita duplicidade pelo identificador da oportunidade ou pelo link, desconsiderando parâmetros de rastreamento. Desativar fontes não apaga candidaturas nem modifica suas etapas.
- **Adicionar fonte** importa um pacote JSON de dados por link HTTPS ou arquivo, com prévia e validação antes de adicioná-lo. A importação por link depende de o servidor da fonte permitir a leitura pelo navegador; a opção Arquivo é a alternativa. O exemplo está em `public/fontes-exemplo.json`. Formato: `version: 1`, `name`, `url` HTTPS e `jobs` (1 a 100 vagas). Cada vaga precisa de `role`, `company`, `url` HTTPS e `description`; localização, modelo, área, tecnologias, requisitos, nível, contrato e remuneração são opcionais. Limite de 200 KB por pacote. Nenhum código do pacote é executado.
- Pacotes importados são fontes da comunidade e respeitam a mesma opção de habilitação. Importação, seleção de fontes e inscrições persistem apenas no navegador. A demonstração não possui publicação, votação ou aprovação pública de fontes.

Verificação automatizada: `npm test` cobre busca, habilitação de fontes, importação de pacotes, proteção contra duplicidade, persistência dos dados e renderização das rotas.

## Escopo

- Apenas frontend: React e Vite; ícones SVG da biblioteca pessoal de Samuel Gomes.
- Rolagem com inércia via Lenis apenas na apresentação. O menu usa a mesma suavização; o toque mantém a rolagem nativa e a preferência por movimento reduzido desativa o efeito. A instância é destruída ao sair da landing page.
- As candidaturas e contatos iniciais são fictícios. A busca de oportunidades contém links externos reais, com resumos de curadoria.
- Candidaturas, agenda, perfil, fontes importadas e preferências de busca persistem no `localStorage` deste navegador.
- Login, cadastro e recuperação são simulados. Senhas não são armazenadas ou transmitidas.
- Em **Perfil e preferências**, escolha o tema claro ou escuro. A escolha vale para todas as telas e fica salva neste navegador.
- **Sair da conta** encerra a sessão demonstrativa nas abas abertas e volta à tela de entrada. As candidaturas, os compromissos e as preferências continuam disponíveis ao entrar novamente.
- Não existem coleta automática de vagas, sincronização de inscrições com plataformas de emprego, autenticação real ou envio de e-mails/notificações.
- A preferência de lembretes controla o destaque interno e sua janela de antecedência.
- A opção **Restaurar demonstração** em Perfil substitui os registros locais pelos exemplos iniciais e restaura as fontes, removendo pacotes importados, após confirmação.
- Fonte Satoshi variável, normal e itálico, copiada diretamente de `taitatto/src/assets/fonts`, incluída localmente e aplicada como família principal. A versão normal possui preload. Família distribuída pela [Fontshare](https://www.fontshare.com/fonts/satoshi).
- Ícones originais da [biblioteca pessoal de Samuel Gomes](https://lib-icons-samuel.vercel.app/), incluídos localmente. O mapeamento dos componentes para os SVGs está em `src/assets/icons/README.md`.

## Contexto acadêmico

Equipe Fluxo Noturno · Samuel Gomes Araújo e Kaio Cesar · 4º Período B · Professor José Neto.

A síntese apresentada se baseia em três entrevistas qualitativas. A persona Lucas Almeida é fictícia. Os achados orientam as hipóteses do protótipo e não constituem resultados estatísticos ou validação da solução.
