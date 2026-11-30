/**
 * Dados de demonstração do cardápio (fixos, sem conexão com o PDV).
 *
 * fonte "referencia": nome, categoria e preço vistos numa loja real de confeitaria no InstaDelivery (30/11/2026).
 *                     A descrição, os ingredientes e os alérgenos são ilustrativos.
 * fonte "exemplo":    produto inventado para mostrar opções, encomendas e tamanhos. Preços ilustrativos.
 *
 * Estoque (só pronta-entrega): 0 esgotado hoje, 1 últimas unidades, 9 disponível. Encomenda não tem estoque.
 * Os campos seguem o modelo proposto em confeitaria-pdv/docs/plano-confeitaria.md (item 3.1).
 */

window.LOJA = {
    nome: "Doce Ateliê",
    sub: "Confeitaria",
    // Vazio no protótipo: o WhatsApp abre para a pessoa escolher o contato
    whatsapp: "",
    pedidoMinimo: 15,
    // 0 = domingo. null = fechado
    horarios: [null, ["14:00", "21:00"], ["14:00", "21:00"], ["14:00", "21:00"], ["14:00", "23:00"], ["14:00", "23:00"], ["14:00", "23:00"]],
    // Tempo para preparar um pedido de pronta-entrega
    preparoMinutos: 40,
    // Taxa de entrega por distância (exemplo de tabela por faixa de km)
    taxas: [[1, 6.5], [2, 7], [3, 7.7], [4, 9.9], [5, 11], [6, 12.5], [7, 14], [8, 16], [9, 18.1], [10, 19.8], [12, 22], [14, 24.8], [16, 28.1]],
    pagamentos: {
        pix: ["Pix", "A chave vem pelo WhatsApp depois do pedido"],
        dinheiro: ["Dinheiro", "Na entrega ou na retirada"],
        debito: ["Cartão de débito", "Maquininha na entrega ou na retirada"],
        credito: ["Cartão de crédito", "Maquininha na entrega ou na retirada"],
    },
};

window.CATEGORIAS = [
    { id: "brownies", nome: "Brownies artesanais", frase: "Casquinha crocante, miolo molhadinho", cor: "var(--baunilha)", desenho: "brownie" },
    { id: "bolos", nome: "Bolos", frase: "De festa, caseiros e no pote", cor: "var(--blush)", desenho: "bolo-festa" },
    { id: "docinhos", nome: "Docinhos", frase: "Brigadeiros e companhia", cor: "var(--lavanda)", desenho: "brigadeiro" },
    { id: "tortas", nome: "Tortas", frase: "Em fatia ou inteira", cor: "var(--salvia)", desenho: "torta-limao" },
    { id: "presentes", nome: "Kits e presentes", frase: "Para festa e para mimar", cor: "var(--ceu)", desenho: "caixa-presente" },
];

// Grupos de opções reaproveitados
const SABORES_BROWNIE = { id: "sabores", nome: "Sabores", min: 1, max: 2, opcoes: [
    { id: "meio", nome: "Meio amargo", extra: 0 }, { id: "nozes", nome: "Chocolatudo com nozes", extra: 0 },
    { id: "ninho", nome: "Recheado de Ninho", extra: 0 }, { id: "doce", nome: "Doce de leite", extra: 0 },
] };
const SABORES_DOCINHO = { id: "sabores", nome: "Sabores", min: 1, max: 3, opcoes: [
    { id: "trad", nome: "Brigadeiro tradicional", extra: 0 }, { id: "beij", nome: "Beijinho", extra: 0 },
    { id: "ninho", nome: "Ninho", extra: 0 }, { id: "pist", nome: "Pistache", extra: 0.5 },
    { id: "meio", nome: "Meio amargo 70%", extra: 0 }, { id: "churros", nome: "Churros", extra: 0 },
] };

window.PRODUTOS = [
    // ---------- Da loja de referência ----------
    {
        id: "brownie-meio-amargo", fonte: "referencia", categoria: "brownies", tipo: "brownie", desenho: "brownie",
        nome: "Brownie Meio Amargo", maisVendido: true,
        descricao: "Brownie artesanal de chocolate meio amargo, com casquinha crocante e miolo úmido. Embalado individualmente.",
        ingredientes: "Chocolate meio amargo, manteiga, açúcar, ovos, farinha de trigo e cacau.",
        alergenos: ["glúten", "leite", "ovo"], serve: "1 pessoa", conservacao: "Temperatura ambiente, em local fresco", validadeDias: 5,
        unidade: "un", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "un", nome: "Unidade", preco: 10, estoque: 9 }],
        grupos: [],
    },
    {
        id: "brownie-nozes", fonte: "referencia", categoria: "brownies", tipo: "brownie", desenho: "brownie-nozes",
        nome: "Brownie Chocolatudo com Nozes",
        descricao: "Brownie bem chocolatudo, com pedaços de nozes por dentro e por cima.",
        ingredientes: "Chocolate meio amargo, manteiga, açúcar, ovos, farinha de trigo, cacau e nozes.",
        alergenos: ["glúten", "leite", "ovo", "nozes"], serve: "1 pessoa", conservacao: "Temperatura ambiente, em local fresco", validadeDias: 5,
        unidade: "un", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "un", nome: "Unidade", preco: 10, estoque: 1 }],
        grupos: [],
    },

    // ---------- Exemplos ----------
    {
        id: "caixa-brownies", fonte: "exemplo", categoria: "brownies", tipo: "kit", desenho: "caixa-brownie",
        nome: "Caixa de Brownies",
        descricao: "Caixa de presente com brownies sortidos, com laço. Escolha até 2 sabores; a loja divide meio a meio.",
        ingredientes: "Os dos brownies escolhidos.", alergenos: ["glúten", "leite", "ovo", "pode conter nozes"],
        serve: "4 a 9 pessoas", conservacao: "Temperatura ambiente", validadeDias: 5,
        unidade: "caixa", producao: { tipo: "encomenda", antecedenciaHoras: 24 },
        variacoes: [{ id: "c4", nome: "Caixa com 4", preco: 38 }, { id: "c9", nome: "Caixa com 9", preco: 82 }],
        grupos: [SABORES_BROWNIE, { id: "cartao", nome: "Cartão", min: 0, max: 1, opcoes: [{ id: "cartao", nome: "Cartão com mensagem", extra: 4 }] }],
    },
    {
        id: "bolo-aniversario", fonte: "exemplo", categoria: "bolos", tipo: "bolo", desenho: "bolo-festa", maisVendido: true,
        nome: "Bolo de Aniversário",
        descricao: "Bolo de festa montado na hora, com a massa, os recheios e a cobertura que você escolher. Escreva a frase do bolo na observação.",
        ingredientes: "Massa, recheios e cobertura conforme a escolha.", alergenos: ["glúten", "leite", "ovo", "pode conter castanhas"],
        serve: "", conservacao: "Geladeira. Tire 20 minutos antes de servir", validadeDias: 3,
        unidade: "un", producao: { tipo: "encomenda", antecedenciaHoras: 48 },
        variacoes: [
            { id: "p", nome: "P · serve 10", preco: 140 }, { id: "m", nome: "M · serve 20", preco: 220 }, { id: "g", nome: "G · serve 30", preco: 310 },
        ],
        grupos: [
            { id: "massa", nome: "Massa", min: 1, max: 1, opcoes: [
                { id: "baun", nome: "Baunilha", extra: 0 }, { id: "choc", nome: "Chocolate", extra: 0 }, { id: "red", nome: "Red velvet", extra: 15 },
            ] },
            { id: "recheio", nome: "Recheios", min: 1, max: 2, opcoes: [
                { id: "brig", nome: "Brigadeiro", extra: 0 }, { id: "ninho", nome: "Ninho", extra: 0 }, { id: "ninmor", nome: "Ninho com morango", extra: 18 },
                { id: "doce", nome: "Doce de leite", extra: 0 }, { id: "prest", nome: "Prestígio", extra: 0 }, { id: "nozes", nome: "Doce de leite com nozes", extra: 22 },
            ] },
            { id: "cobertura", nome: "Cobertura", min: 1, max: 1, opcoes: [
                { id: "chant", nome: "Chantininho", extra: 0 }, { id: "ganache", nome: "Ganache de chocolate", extra: 20 }, { id: "pasta", nome: "Pasta americana", extra: 45 },
            ] },
            { id: "extras", nome: "Adicionais", min: 0, max: 3, opcoes: [
                { id: "topo", nome: "Topo de bolo personalizado", extra: 30 }, { id: "vela", nome: "Vela de número", extra: 6 }, { id: "frutas", nome: "Frutas vermelhas por cima", extra: 25 },
            ] },
        ],
    },
    {
        id: "bolo-pote", fonte: "exemplo", categoria: "bolos", tipo: "bolo", desenho: "bolo-pote",
        nome: "Bolo no Pote",
        descricao: "Camadas de massa fofinha e recheio cremoso, no pote de 250 ml com tampa.",
        ingredientes: "Massa de chocolate ou baunilha, recheio, leite condensado e creme de leite.", alergenos: ["glúten", "leite", "ovo"],
        serve: "1 pessoa", conservacao: "Geladeira", validadeDias: 3,
        unidade: "pote", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "250", nome: "Pote 250 ml", preco: 14, estoque: 9 }],
        grupos: [{ id: "sabor", nome: "Sabor", min: 1, max: 1, opcoes: [
            { id: "brig", nome: "Brigadeiro", extra: 0 }, { id: "ninmor", nome: "Ninho com morango", extra: 2 }, { id: "prest", nome: "Prestígio", extra: 0 }, { id: "limao", nome: "Mousse de limão", extra: 0 },
        ] }],
    },
    {
        id: "bolo-cenoura", fonte: "exemplo", categoria: "bolos", tipo: "bolo", desenho: "bolo-caseiro",
        nome: "Bolo de Cenoura com Cobertura de Chocolate",
        descricao: "O caseiro de sempre, com cobertura de chocolate que quebra. Em fatia ou inteiro (forma de 22 cm).",
        ingredientes: "Cenoura, ovos, óleo, açúcar, farinha de trigo, chocolate e manteiga.", alergenos: ["glúten", "leite", "ovo"],
        serve: "fatia: 1 · inteiro: 12", conservacao: "Temperatura ambiente, tampado", validadeDias: 4,
        unidade: "un", producao: { tipo: "pronta-entrega" },
        variacoes: [
            { id: "fatia", nome: "Fatia", preco: 9, estoque: 9 },
            { id: "inteiro", nome: "Inteiro", preco: 48, estoque: 0, antecedenciaHoras: 24 },
        ],
        grupos: [],
    },
    {
        id: "brigadeiros", fonte: "exemplo", categoria: "docinhos", tipo: "docinho", desenho: "brigadeiro", maisVendido: true,
        nome: "Brigadeiros Gourmet",
        descricao: "Docinhos de 20 g enrolados à mão, na forminha. Na caixa ou no cento para festa.",
        ingredientes: "Leite condensado, creme de leite, manteiga, chocolate e confeitos conforme o sabor.", alergenos: ["leite", "pode conter castanhas"],
        serve: "", conservacao: "Temperatura ambiente até 2 dias; geladeira até 5", validadeDias: 5,
        unidade: "caixa", producao: { tipo: "pronta-entrega" },
        variacoes: [
            { id: "c4", nome: "Caixa com 4", preco: 14, estoque: 9 },
            { id: "c12", nome: "Caixa com 12", preco: 38, estoque: 1 },
            { id: "cento", nome: "Cento (festa)", preco: 220, antecedenciaHoras: 72 },
        ],
        grupos: [SABORES_DOCINHO],
    },
    {
        id: "beijinhos", fonte: "exemplo", categoria: "docinhos", tipo: "docinho", desenho: "beijinho",
        nome: "Beijinho de Coco",
        descricao: "Docinho de coco com cravo, na forminha.",
        ingredientes: "Leite condensado, coco ralado, manteiga e cravo.", alergenos: ["leite"],
        serve: "", conservacao: "Temperatura ambiente até 2 dias", validadeDias: 4,
        unidade: "caixa", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "c4", nome: "Caixa com 4", preco: 13, estoque: 0 }, { id: "cento", nome: "Cento (festa)", preco: 200, antecedenciaHoras: 72 }],
        grupos: [],
    },
    {
        id: "torta-limao", fonte: "exemplo", categoria: "tortas", tipo: "torta", desenho: "torta-limao",
        nome: "Torta de Limão",
        descricao: "Massa amanteigada, creme de limão e merengue maçaricado.",
        ingredientes: "Farinha de trigo, manteiga, leite condensado, limão, ovos e açúcar.", alergenos: ["glúten", "leite", "ovo"],
        serve: "fatia: 1 · inteira: 10", conservacao: "Geladeira", validadeDias: 3,
        unidade: "un", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "fatia", nome: "Fatia", preco: 15, estoque: 9 }, { id: "inteira", nome: "Inteira", preco: 98, antecedenciaHoras: 24 }],
        grupos: [],
    },
    {
        id: "torta-holandesa", fonte: "exemplo", categoria: "tortas", tipo: "torta", desenho: "torta-holandesa",
        nome: "Torta Holandesa",
        descricao: "Creme leve de baunilha, base de biscoito, cobertura de chocolate e biscoitos na borda.",
        ingredientes: "Creme de leite, manteiga, açúcar, chocolate e biscoito de maisena.", alergenos: ["glúten", "leite", "soja"],
        serve: "fatia: 1 · inteira: 12", conservacao: "Geladeira", validadeDias: 3,
        unidade: "un", producao: { tipo: "pronta-entrega" },
        variacoes: [{ id: "fatia", nome: "Fatia", preco: 17, estoque: 1 }, { id: "inteira", nome: "Inteira", preco: 115, antecedenciaHoras: 24 }],
        grupos: [],
    },
    {
        id: "kit-festa", fonte: "exemplo", categoria: "presentes", tipo: "kit", desenho: "kit-festa",
        nome: "Kit Festa",
        descricao: "Bolo P (serve 10), 50 docinhos e 1 vela. Ideal para aniversário em casa.",
        ingredientes: "Os do bolo e dos docinhos escolhidos.", alergenos: ["glúten", "leite", "ovo", "pode conter castanhas"],
        serve: "10 pessoas", conservacao: "Bolo na geladeira; docinhos em temperatura ambiente", validadeDias: 3,
        unidade: "kit", producao: { tipo: "encomenda", antecedenciaHoras: 72 },
        variacoes: [{ id: "kit", nome: "Kit 10 pessoas", preco: 255 }],
        grupos: [
            { id: "massa", nome: "Massa do bolo", min: 1, max: 1, opcoes: [{ id: "baun", nome: "Baunilha", extra: 0 }, { id: "choc", nome: "Chocolate", extra: 0 }] },
            { id: "recheio", nome: "Recheio do bolo", min: 1, max: 1, opcoes: [{ id: "brig", nome: "Brigadeiro", extra: 0 }, { id: "ninho", nome: "Ninho", extra: 0 }, { id: "ninmor", nome: "Ninho com morango", extra: 15 }] },
            { ...SABORES_DOCINHO, nome: "Sabores dos docinhos" },
        ],
    },
    {
        id: "caixa-presente", fonte: "exemplo", categoria: "presentes", tipo: "kit", desenho: "caixa-presente",
        nome: "Caixa Presente Doce Ateliê",
        descricao: "2 brownies, 4 brigadeiros e 1 bolo no pote, numa caixa com laço e cartão.",
        ingredientes: "Os dos doces da caixa.", alergenos: ["glúten", "leite", "ovo", "pode conter nozes"],
        serve: "2 pessoas", conservacao: "Bolo no pote na geladeira", validadeDias: 3,
        unidade: "caixa", producao: { tipo: "encomenda", antecedenciaHoras: 24 },
        variacoes: [{ id: "caixa", nome: "Caixa", preco: 62 }],
        grupos: [{ id: "cartao", nome: "Mensagem no cartão", min: 0, max: 1, opcoes: [{ id: "sim", nome: "Quero cartão escrito à mão", extra: 0 }] }],
    },
];
