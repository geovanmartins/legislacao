# Legislação — consulta de documentos municipais

Aplicação web para localizar documentos legislativos por estado e município. A consulta mostra o total de documentos encontrados e organiza os arquivos por categoria. Quando há um link disponível, o usuário pode abrir o documento no Google Drive.

## Como funciona a consulta

1. Selecione a UF para carregar os municípios disponíveis.
2. Escolha o município e clique em **Buscar documentos**.
3. Confira a quantidade de arquivos em cada categoria e use **Visualizar** para abrir um documento.

## Implementação

A [interface de consulta](./app/page.tsx) usa React e TypeScript com Next.js. A seleção da UF determina quais municípios aparecem na segunda lista. A busca de documentos ocorre após a escolha do município.

| Rota | Função |
| --- | --- |
| `GET /api/ufs` | Lista as unidades federativas disponíveis. |
| `GET /api/municipios` | Carrega os municípios da UF selecionada. |
| `GET /api/documentos` | Consulta os documentos da localidade escolhida. |

O tipo `Resultado` reúne a UF, o município, o total de documentos e as categorias. Cada categoria contém sua própria contagem e a lista de arquivos. O campo opcional `linkDrive` determina se a ação de visualização aparece.

## Desenvolvimento local

Com Node.js e npm instalados, execute os comandos na raiz do repositório.

```bash
npm install
npm run dev
```

Abra [localhost:3000](http://localhost:3000). Para consultar documentos reais, o servidor precisa de acesso autorizado ao acervo. Mantenha as credenciais fora do repositório.

Use `npm run lint` para verificar o código e `npm run build` para gerar a versão de produção.

## Autor

[Geovan Martins](https://github.com/geovanmartins) · [LinkedIn](https://www.linkedin.com/in/geovanmartins/)
