# Vacancy Flow

Bem-vindo ao **Vacancy Flow**, uma plataforma inteligente para análise de compatibilidade de currículos e gestão de candidaturas de emprego.

## Configuração da API (Documentação)

Para que o recurso de Inteligência Artificial funcione corretamente, é necessário configurar a API Key do Google Gemini.

> **Importante:** Por questões de segurança, a API Key nunca deve ser inserida diretamente no código fonte (hardcoded).

### Passos para configuração:

1.  Obtenha sua chave de API no [Google AI Studio](https://aistudio.google.com/).
2.  Crie ou edite o arquivo de variáveis de ambiente (usualmente `.env`) na raiz do projeto.
3.  Adicione a seguinte linha:

```env
API_KEY=sua_chave_de_api_aqui
```

A aplicação irá ler automaticamente esta chave através de `process.env.API_KEY` localizado no arquivo `services/gemini.ts`.

## Funcionalidades

*   **Análise de Match:** Upload de currículo em PDF e comparação com descrição da vaga usando IA (Gemini 2.5 Flash).
*   **Kanban Board:** Gestão visual do status das candidaturas.
*   **Histórico e Estatísticas:** Acompanhamento da evolução do score e status das vagas.
*   **Dark Mode:** Suporte a tema claro e escuro.
