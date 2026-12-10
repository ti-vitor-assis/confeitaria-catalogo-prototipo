# Formigando Delícias · Protótipo do cardápio digital

Protótipo **visual** do cardápio online da **Formigando Delícias** (confeitaria delivery de Itu/SP), para aprovar o layout e o fluxo de pedido antes do [cardápio oficial](https://github.com/ti-vitor-assis/confeitaria-catalogo-digital).

**Ver no ar:** <https://ti-vitor-assis.github.io/confeitaria-catalogo-prototipo/>

- **Dados da loja:** produtos, preços, "mais pedido", horário, pedido mínimo, taxa de entrega por km e formas de pagamento vêm do cardápio atual dela no InstaDelivery (dezembro de 2026).
  - **Brownie Meio Amargo** e **Brownie Chocolatudo com Nozes**, R$ 10,00 cada.
  - Descrição, ingredientes, **alérgenos**, conservação e validade ficam vazios até a loja confirmar: a tela esconde o que não foi informado.
  - **Retirada** desligada (`LOJA.retirada`) até a loja confirmar: por enquanto o pedido é só delivery.
  - O estoque é fixo e só indica disponível, últimas unidades ou esgotado hoje.
- **Nada é gravado:** o carrinho fica no navegador.
- **WhatsApp:** o "pedido" só monta a mensagem, que começa avisando que é um teste. O número da loja fica de fora de propósito: sem número, o WhatsApp abre para você escolher o contato.
- **Produtos de exemplo:** bolos, docinhos, tortas e kits inventados para testar tamanhos, opções e encomendas com data ficam em `exemplos.js`, fora do cardápio (fase 2 do plano).
- **Visual:** o Ateliê Pastel do PDV, com ilustrações no lugar das fotos. O logo e as fotos da loja entram quando ela mandar os arquivos originais.

## O que dá para ver

| Tela | O que mostra |
|---|---|
| Início | Loja aberta/fechada agora, categoria, mais pedidos, pronta-entrega hoje |
| Categoria e busca | Filtro, ordem por preço, busca por palavras ("brownie nozes") |
| Produto | Preço, observação, quantidade, "sai em cerca de 40 min", entrega e pedido mínimo |
| Carrinho | Itens com a observação, **pedido mínimo** |
| Finalizar | **Entrega com taxa por distância**, hoje o quanto antes ou agendado no horário da loja, pagamento na entrega |
| Confirmação | Número do pedido, etapas do delivery (recebido → aceito → em preparo → saiu para entrega → entregue) e a mensagem do WhatsApp |

Com os produtos de `exemplos.js`, também aparecem tamanhos, grupos de opções com preço extra, encomenda com antecedência e agenda.

## Como mudar

Tudo o que é da loja fica em `dados.js`: `LOJA` (nome, WhatsApp, horários, pedido mínimo, retirada, taxas por km, pagamentos), `CATEGORIAS` e `PRODUTOS`. O modelo segue o [plano da confeitaria](https://github.com/ti-vitor-assis/confeitaria-pdv/blob/main/docs/necessidades-confeiteira.md).

Para ver no computador, publique a pasta em qualquer servidor estático (ou abra o `index.html`).
