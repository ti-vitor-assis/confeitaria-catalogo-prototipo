# Doce Ateliê · Protótipo do cardápio digital

Protótipo **visual** do cardápio online da confeitaria, para aprovar o layout e o fluxo de pedido antes do [cardápio oficial](https://github.com/ti-vitor-assis/confeitaria-catalogo-digital).

**Ver no ar:** <https://ti-vitor-assis.github.io/confeitaria-catalogo-prototipo/>

- **Loja fictícia:** "Doce Ateliê" é um nome de demonstração. O nome da confeitaria de verdade entra depois, em `dados.js` (`LOJA`).
- **Dados fixos:** sem conexão com o sistema da loja ([confeitaria-pdv](https://github.com/ti-vitor-assis/confeitaria-pdv)).
  - **Brownie Meio Amargo** e **Brownie Chocolatudo com Nozes** (R$ 10,00 cada): nome, categoria e preço de uma confeitaria real no InstaDelivery, usada como referência. Descrição, ingredientes e alérgenos são ilustrativos.
  - Os outros itens (bolos, docinhos, tortas, kits) são **exemplos** para mostrar opções, encomendas e tamanhos. Preços ilustrativos.
  - O estoque só indica disponível, últimas unidades ou esgotado hoje.
- **Nada é gravado:** o carrinho fica no navegador.
- **WhatsApp:** o "pedido" só monta a mensagem, que começa avisando que é um teste. Sem número configurado, o WhatsApp abre para você escolher o contato.
- **Visual:** o mesmo Ateliê Pastel do PDV e do catálogo Y&B, com desenhos de confeitaria (cupcake, cereja, brigadeiro, batedor) e ilustrações no lugar das fotos. A cara própria de confeitaria (cores e fotos) é o próximo passo.

## O que dá para ver

| Tela | O que mostra |
|---|---|
| Início | Loja aberta/fechada agora, categorias, mais pedidos, pronta-entrega hoje, sob encomenda |
| Categoria e busca | Filtro por categoria, "só pronta-entrega", ordem por preço, busca por palavras ("bolo ninho") |
| Produto | Apresentação (fatia, inteiro P/M/G, caixa com 4/12, cento), **grupos de opções** (escolha 1, até 2, adicionais com preço), **observação**, preço que muda na hora, serve X pessoas, antecedência, ingredientes, **alérgenos**, conservação |
| Carrinho | Itens com as opções e a observação, **pedido mínimo** |
| Finalizar | Retirada ou **entrega com taxa por distância**, **agenda de dia e horário** (respeita o horário da loja e a antecedência da encomenda), pagamento |
| Confirmação | Número do pedido, etapas (recebido → entregue) e a mensagem do WhatsApp |

## Como mudar

Tudo o que é da loja fica em `dados.js`: `LOJA` (nome, WhatsApp, horários, pedido mínimo, taxas por km, pagamentos), `CATEGORIAS` e `PRODUTOS`. O modelo dos produtos segue o [plano de conversão do PDV](https://github.com/ti-vitor-assis/confeitaria-pdv/blob/main/docs/plano-confeitaria.md).

Para ver no computador, abra o `index.html` ou publique a pasta em qualquer hospedagem estática.
