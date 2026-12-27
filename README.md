# Mini Help Desk

O Mini Help Desk é um projeto para equipes pequenas organizarem os chamados do dia a dia. A ideia é que cada pessoa consiga abrir um chamado, acompanhar o que está fazendo e ver o que precisa de atenção, sem depender de mensagens espalhadas.

Também é um projeto de estudo com C#/.NET e Angular.

## O que dá para fazer

- Entrar na aplicação e editar o próprio perfil.
- Abrir chamados e separar os que você criou dos que está atendendo.
- Filtrar chamados por status, prioridade e outros critérios.
- Atribuir, transferir e atualizar o progresso dos chamados.
- Consultar o histórico de alterações.
- Fechar um chamado. Depois de fechado, ele fica disponível apenas para consulta.

## Tecnologias

- Frontend: Angular, TypeScript e Tailwind CSS.
- Backend: C#, ASP.NET Core e Entity Framework Core.
- Banco de dados: SQL Server.
- Autenticação: JWT.

## Como rodar

Você precisa ter o .NET 10, Node.js com npm e acesso a um SQL Server.

### 1. API

Configure a conexão `ConnectionStrings:DefaultConnection` e os valores `Jwt:Key`, `Jwt:Issuer` e `Jwt:Audience` no arquivo de configuração da API ou por variáveis de ambiente. Não coloque senhas ou chaves no Git.

Na raiz do projeto:

```bash
dotnet run --project miniHelpDesk.Api/miniHelpDesk.Api --launch-profile seed
dotnet run --project miniHelpDesk.Api/miniHelpDesk.Api --launch-profile http
```

O primeiro comando aplica as migrações e adiciona dados de exemplo. O segundo inicia a API em `http://localhost:5211`. O Swagger fica em `http://localhost:5211/swagger`.

### 2. Frontend

Em outro terminal:

```bash
cd miniHelpDesk.Front
npm install
npm start
```

Abra `http://localhost:4200`.

## Sobre o projeto

Foi bem legal desenvolver esse projeto. Tentei usar o mínimo de IA possível, porque o foco era aprender e entender o que eu estava fazendo. Aprendi bastante coisa de .NET, principalmente sobre como organizar a API, e ainda mais de Angular, trabalhando com componentes, formulários e a comunicação com o backend.

Também foi legal ver as duas partes funcionando juntas e entender melhor como funciona o .NET e o Angular juntos. Ainda tem coisas que quero melhorar, mas gostei de acompanhar o projeto saindo do papel e ficando cada vez mais completo.