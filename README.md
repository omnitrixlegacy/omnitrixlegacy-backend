# Omnitrix Legacy — Backend (Cloudflare Worker)

Backend serverless do projeto **Omnitrix Legacy**, fornecendo uma API segura que entrega
as páginas do quadrinho diretamente do Google Drive sem expor credenciais no frontend.

---

## 🔧 Como funciona

O frontend faz chamadas para o **Cloudflare Worker**, que atua como um proxy seguro:

1. `GET /chapters/{n}`  
   → O Worker consulta o Google Drive usando credenciais privadas e retorna um JSON com as páginas.

2. `GET /image/{fileId}`  
   → O Worker baixa a imagem no Google Drive e devolve o binário diretamente ao navegador.

Nenhuma API key fica exposta.  
O frontend acessa somente o Worker.  
Todo acesso ao Drive é centralizado e protegido.

---

## 🔗 Endpoints

### `GET /chapters/{n}`
Retorna uma lista de arquivos do capítulo:

```json
{
  "files": [
    { "id": "xxx", "name": "pagina1.jpg" }
  ]
}
```

### `GET /image/{fileId}`
Retorna o arquivo bruto da imagem.  
Exemplo no frontend:

`<img src="https://omnitrix-backend.omnitrixlegacy.workers.dev/image/FILE_ID">`

---

## 🔐 Secrets Necessários

Configure no Cloudflare:

```bash
wrangler secret put DRIVE_API_KEY
wrangler secret put CHAPTER1_FOLDER_ID
wrangler secret put CHAPTER2_FOLDER_ID   # opcional
wrangler secret put CHAPTER3_FOLDER_ID   # opcional
```

---

## ▶️ Desenvolvimento

Rodar com acesso aos secrets:

```bash
wrangler dev --remote
```

---

## 🚀 Deploy

```bash
wrangler deploy
```

URL pública:

```
https://omnitrix-backend.omnitrixlegacy.workers.dev
```

---

## 📁 Estrutura do Projeto

```
omnitrixlegacy-backend/
  ├── src/
  │    └── index.js
  ├── test/
  ├── wrangler.jsonc
  ├── package.json
  ├── .gitignore
  └── README.md
```

---

## 🧱 Melhorias Futuras

- Suporte aos capítulos 2–5  
- Cache agressivo via Cloudflare Cache API  
- Endpoint `/chapters` listando todos os capítulos  
- Rota `/health`  
- Documentação OpenAPI  

---

## 👨‍💻 Autor

Victor Mariano Ferreira  
Projeto Omnitrix Legacy  
Frontend: https://github.com/omnitrixlegacy/omnitrixlegacy.github.io

---

## 📄 Licença

Projeto de fã, sem fins comerciais.
Ben 10 e Omnitrix pertencem aos seus respectivos detentores.
