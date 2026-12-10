/**
 * Cardápio da Formigando Delícias (Itu/SP), cliente do projeto.
 *
 * Fonte: o cardápio dela no InstaDelivery (conferido em 10/12/2026): nome, categoria, preço,
 * "+ Vendido!", horário, pedido mínimo, taxa de entrega por km e formas de pagamento.
 * Descrição, ingredientes, alérgenos, conservação e validade ficam VAZIOS até a loja confirmar:
 * a tela esconde o que estiver vazio. Nada de inventar alérgeno.
 *
 * Estoque (só pronta-entrega, fixo no protótipo): 0 esgotado hoje, 1 últimas unidades, 9 disponível.
 * Produtos de exemplo (bolos, docinhos, encomendas) ficam em exemplos.js, fora do cardápio.
 * Modelo: confeitaria-pdv/docs/necessidades-confeiteira.md (seção 4).
 */

window.LOJA = {
    nome: "Formigando Delícias",
    sub: "Doceria artesanal · Itu/SP",   // como na bio do Instagram
    instagram: "formigandodelicias",
    // Como no logo dela: FORMIGANDO em cima, Delícias embaixo (o topo do site usa assim)
    marca: ["Formigando", "Delícias"],
    frase: "Doces artesanais, feitos com qualidade e cuidado em cada detalhe.",
    cidade: "Itu/SP",
    // Vazio no protótipo de propósito: um teste não pode cair no WhatsApp da loja.
    // O número entra no cardápio oficial, quando ela aprovar.
    whatsapp: "",
    pedidoMinimo: 15,
    // 0 = domingo. null = fechado
    horarios: [null, ["14:00", "21:00"], ["14:00", "21:00"], ["14:00", "21:00"], ["14:00", "23:00"], ["14:00", "23:00"], ["14:00", "23:00"]],
    // Tempo para preparar um pedido de pronta-entrega (a confirmar com a loja)
    preparoMinutos: 40,
    // A bio do Instagram diz "Encomendas • Retiradas". Endereço e horário de retirada: a confirmar
    // (no protótipo, o endereço "vai pelo WhatsApp")
    retirada: true,
    // Taxa de entrega por distância: [até km, valor] (a tabela da loja no InstaDelivery vai de R$ 6,50 a R$ 28,10)
    taxas: [[1, 6.5], [2, 7], [3, 7.7], [4, 9.9], [5, 11], [6, 12.5], [7, 14], [8, 16], [9, 18.1], [10, 19.8], [12, 22], [14, 24.8], [16, 28.1]],
    // Pagamento na entrega
    pagamentos: {
        pix: ["Pix", "A chave vem pelo WhatsApp depois do pedido"],
        dinheiro: ["Dinheiro", "Diga se precisa de troco"],
        debito: ["Cartão de débito", "Maquininha na entrega ou na retirada"],
        credito: ["Cartão de crédito", "Maquininha na entrega ou na retirada"],
    },
};

// Encomendas por orçamento: os tipos que aparecem no Instagram da loja. Sem preço de propósito:
// o pedido vira uma conversa no WhatsApp até a loja passar a tabela (e o prazo de cada um).
window.ENCOMENDAS = [
    { id: "caixa", nome: "Monte sua caixa", frase: "Brownies sortidos numa caixa pra presentear", desenho: "caixa-brownie" },
    { id: "docinhos", nome: "Docinhos para festa", frase: "Brigadeiros e companhia, por cento", desenho: "brigadeiro" },
    { id: "kits", nome: "Kits e presentes", frase: "Caixas com laço e tag escrita à mão", desenho: "caixa-presente" },
    { id: "datas", nome: "Datas especiais", frase: "Páscoa, Dia das Mães, Natal", desenho: "kit-festa" },
];

window.CATEGORIAS = [
    { id: "brownies", nome: "Brownies artesanais", frase: "Os brownies da casa", cor: "var(--baunilha)", desenho: "brownie" },
];

window.PRODUTOS = [
    {
        id: "brownie-meio-amargo", categoria: "brownies", tipo: "brownie", desenho: "brownie",
        nome: "Brownie Meio Amargo", maisVendido: true,
        descricao: "", ingredientes: "", alergenos: [], serve: "", conservacao: "", validadeDias: null,
        unidade: "un", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "un", nome: "Unidade", preco: 10, estoque: 9 }],
        grupos: [],
    },
    {
        id: "brownie-nozes", categoria: "brownies", tipo: "brownie", desenho: "brownie-nozes",
        nome: "Brownie Chocolatudo com Nozes",
        descricao: "", ingredientes: "", alergenos: [], serve: "", conservacao: "", validadeDias: null,
        unidade: "un", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "un", nome: "Unidade", preco: 10, estoque: 9 }],
        grupos: [],
    },
];
