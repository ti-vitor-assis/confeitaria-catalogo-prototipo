/**
 * Protótipo navegável do cardápio digital da confeitaria.
 * Dados fixos (dados.js). Nada é gravado: o carrinho fica no navegador e o "pedido" só existe
 * nesta tela, para ver o fluxo (opções, agenda, taxa de entrega) e a mensagem do WhatsApp.
 * Visual próprio da loja (creme, chocolate e caramelo; selos recortados; vitrine do dia):
 * confeitaria-catalogo-digital/docs/referencias-site.md, direção "A com a energia da B".
 */
(function () {
const LOJA = window.LOJA;
const PRODUTOS = window.PRODUTOS || [];
const CATEGORIAS = window.CATEGORIAS || [];
const ENCOMENDAS = window.ENCOMENDAS || [];
const $ = (id) => document.getElementById(id);
const conteudo = $("conteudo");

const formatoMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const moeda = (v) => formatoMoeda.format(Number(v) || 0);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const semAcento = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const desenho = (nome) => `desenhos/produtos/${nome}.svg`;
const linkWhats = (texto) => `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(texto)}`;

const porId = new Map(PRODUTOS.map((p) => [p.id, p]));
const catPorId = new Map(CATEGORIAS.map((c) => [c.id, c]));

// ---------- Regras do produto ----------
// Horas de antecedência da variação (0 = pronta-entrega)
const antecedencia = (p, v) => v.antecedenciaHoras ?? (p.producao.tipo === "encomenda" ? p.producao.antecedenciaHoras : 0);
const ehEncomenda = (p, v) => antecedencia(p, v) > 0;
const disponivel = (p, v) => ehEncomenda(p, v) || v.estoque > 0;
const maximo = (p, v) => (ehEncomenda(p, v) ? 20 : v.estoque);
const produtoDisponivel = (p) => p.variacoes.some((v) => disponivel(p, v));
const precos = (p) => p.variacoes.map((v) => v.preco);
const precoDesde = (p) => Math.min(...precos(p));
const textoAntecedencia = (h) => (h >= 24 && h % 24 === 0 ? `${h / 24} ${h === 24 ? "dia" : "dias"}` : `${h} h`);

// ---------- Horário da loja ----------
const paraMinutos = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
function horarioDo(data) { return LOJA.horarios[data.getDay()]; }
function abertaAgora(agora = new Date()) {
    const h = horarioDo(agora);
    if (!h) return false;
    const m = agora.getHours() * 60 + agora.getMinutes();
    return m >= paraMinutos(h[0]) && m < paraMinutos(h[1]);
}
function situacaoLoja(agora = new Date()) {
    if (abertaAgora(agora)) return { aberta: true, texto: `Aberto agora · até ${horarioDo(agora)[1].replace(":00", "h")}` };
    for (let i = 0; i < 8; i++) {
        const d = new Date(agora); d.setDate(d.getDate() + i);
        const h = horarioDo(d);
        if (!h) continue;
        if (i === 0 && agora.getHours() * 60 + agora.getMinutes() >= paraMinutos(h[0])) continue;
        const quando = i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS[d.getDay()];
        return { aberta: false, texto: `Fechado agora · abre ${quando} às ${h[0].replace(":00", "h")}` };
    }
    return { aberta: false, texto: "Fechado" };
}

// ---------- Carrinho ----------
// Cada linha: produto + variação + opções + observação (a mesma combinação soma a quantidade)
const carrinho = {
    ler: () => JSON.parse(localStorage.getItem("doce.carrinho") || "[]"),
    gravar: (itens) => { localStorage.setItem("doce.carrinho", JSON.stringify(itens)); atualizarContador(); },
};
const chaveDaLinha = (l) => JSON.stringify([l.produtoId, l.variacaoId, l.opcoes, l.obs]);
function opcoesEscolhidas(p, opcoes) {
    return p.grupos.map((g) => ({ grupo: g, itens: (opcoes[g.id] || []).map((id) => g.opcoes.find((o) => o.id === id)).filter(Boolean) }))
        .filter((x) => x.itens.length);
}
const extras = (p, opcoes) => opcoesEscolhidas(p, opcoes).reduce((s, x) => s + x.itens.reduce((t, o) => t + o.extra, 0), 0);
const textoOpcoes = (p, opcoes) => opcoesEscolhidas(p, opcoes).map((x) => `${x.grupo.nome}: ${x.itens.map((o) => o.nome).join(", ")}`).join(" · ");

function itensDoCarrinho() {
    return carrinho.ler().map((l) => {
        const p = porId.get(l.produtoId);
        const v = p && p.variacoes.find((x) => x.id === l.variacaoId);
        if (!p || !v || !disponivel(p, v)) return null;
        const quantidade = Math.min(l.quantidade, maximo(p, v));
        return { ...l, produto: p, variacao: v, quantidade, unitario: v.preco + extras(p, l.opcoes) };
    }).filter((i) => i && i.quantidade > 0);
}
function atualizarContador() {
    const n = carrinho.ler().reduce((s, i) => s + i.quantidade, 0);
    $("contadorSacola").hidden = n === 0;
    $("contadorSacola").textContent = n;
}
const subtotal = (itens) => itens.reduce((s, i) => s + i.quantidade * i.unitario, 0);
const unidades = (itens) => itens.reduce((s, i) => s + i.quantidade, 0);
const descricaoItem = (i) => [i.produto.variacoes.length > 1 ? i.variacao.nome : "", textoOpcoes(i.produto, i.opcoes)].filter(Boolean).join(" · ");

// ---------- Cartão de produto ----------
function etiquetaDe(p) {
    if (!produtoDisponivel(p)) return `<span class="card-etiqueta alerta">Esgotado hoje</span>`;
    const prontas = p.variacoes.filter((v) => !ehEncomenda(p, v));
    if (prontas.length && prontas.every((v) => v.estoque <= 1) && prontas.some((v) => v.estoque === 1)) return `<span class="card-etiqueta alerta">Últimas unidades</span>`;
    if (!prontas.length) return `<span class="card-etiqueta">Encomenda · ${textoAntecedencia(Math.min(...p.variacoes.map((v) => antecedencia(p, v))))}</span>`;
    return `<span class="card-etiqueta">Sai em ~${LOJA.preparoMinutos} min</span>`;
}
const selo = (texto, grande) => `<span class="selo${grande ? " grande" : ""}">${esc(texto)}</span>`;
function cartao(p) {
    const varios = new Set(precos(p)).size > 1;
    return `<a class="card${produtoDisponivel(p) ? "" : " esgotado"}" href="#/p/${p.id}">
        <div class="card-fotos">${p.maisVendido ? selo("+ pedido") : ""}<img src="${desenho(p.desenho)}" alt="${esc(p.nome)}" loading="lazy" draggable="false" /></div>
        <div class="card-info">
            ${etiquetaDe(p)}
            <span class="card-nome">${esc(p.nome)}</span>
            <span class="card-rodape">
                <span class="card-preco">${varios ? `<small class="desde">a partir de</small> ` : ""}${moeda(precoDesde(p))}</span>
                <span class="card-mais" aria-hidden="true">+</span>
            </span>
        </div>
    </a>`;
}

// ---------- Início ----------
// "Pra hoje" × "Encomenda" logo na entrada, a vitrine do dia com a data, as encomendas por orçamento
// e como o pedido funciona (o cliente da Formigando chega pelo Instagram e fecha no WhatsApp).
const dataDeHoje = () => new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
function telaInicio() {
    const situacao = situacaoLoja();
    const ordemVitrine = (a, b) => (produtoDisponivel(b) - produtoDisponivel(a)) || (!!b.maisVendido - !!a.maisVendido);
    const vitrine = PRODUTOS.filter((p) => p.variacoes.some((v) => !ehEncomenda(p, v))).sort(ordemVitrine);
    const sobEncomenda = PRODUTOS.filter((p) => p.variacoes.every((v) => ehEncomenda(p, v)));
    const destaque = vitrine.find(produtoDisponivel) || PRODUTOS[0];
    const cidade = LOJA.cidade.split("/")[0];
    const orcamento = (e) => `Olá, ${LOJA.nome}! Queria um orçamento de: ${e.nome}. Pra quando: `;
    conteudo.innerHTML = `
        <section class="capa">
            <div class="capa-texto">
                <span class="status-loja ${situacao.aberta ? "aberta" : ""}">${esc(situacao.texto)}</span>
                <h1>Brownie de verdade, <em>do forno pra sua casa.</em></h1>
                <p>${esc(LOJA.frase)} Escolha aqui, confirme pelo WhatsApp e receba em ${esc(cidade)}${LOJA.retirada ? " ou retire com a gente" : ""}.</p>
                <div class="caminhos">
                    <a class="caminho principal" href="#/" data-rolar="vitrine"><b>Pra hoje</b><small>Pronto em ~${LOJA.preparoMinutos} min</small></a>
                    <a class="caminho" href="#/" data-rolar="${ENCOMENDAS.length ? "encomendas" : "vitrine"}"><b>Encomenda</b><small>Caixas, festas e presentes</small></a>
                </div>
            </div>
            ${destaque ? `<a class="capa-foto" href="#/p/${destaque.id}">
                ${destaque.maisVendido ? selo("o + pedido", true) : ""}
                <img src="${desenho(destaque.desenho)}" alt="${esc(destaque.nome)}" />
                <figcaption>${esc(destaque.nome)} · ${moeda(precoDesde(destaque))}</figcaption>
            </a>` : ""}
        </section>

        ${vitrine.length ? `<section class="secao" id="vitrine">
            <div class="secao-titulo"><div><span class="vitrine-data">${esc(dataDeHoje())}</span><h2>Na vitrine hoje</h2></div><a class="link-seta" href="#/c/todos">Cardápio inteiro</a></div>
            <div class="grade">${vitrine.map(cartao).join("")}${LOJA.instagram ? `<a class="card-convite" href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener"><b>Sabores da semana</b><small>Os recheados novos aparecem primeiro no Instagram.</small><span>@${esc(LOJA.instagram)}</span></a>` : ""}</div>
        </section>` : ""}

        ${ENCOMENDAS.length ? `<section class="secao" id="encomendas">
            <div class="secao-titulo"><div><span class="sobretitulo">Sob consulta · preço e prazo pelo WhatsApp</span><h2>Encomendas</h2></div></div>
            <div class="encomendas">${ENCOMENDAS.map((e) => `
                <a class="encomenda" target="_blank" rel="noopener" href="${linkWhats(orcamento(e))}">
                    <img src="${desenho(e.desenho)}" alt="" loading="lazy" />
                    <div><b>${esc(e.nome)}</b><small>${esc(e.frase)}</small><span>Pedir orçamento</span></div>
                </a>`).join("")}</div>
            ${sobEncomenda.length ? `<div class="trilho" style="margin-top:18px">${sobEncomenda.map(cartao).join("")}</div>` : ""}
        </section>` : ""}

        <section class="secao" id="como">
            <div class="secao-titulo"><div><span class="sobretitulo">Sem cadastro, sem aplicativo</span><h2>Como pedir</h2></div></div>
            <div class="passos-pedido">
                <div class="passo"><b>Escolha</b><span>Monte o pedido aqui no cardápio. Mínimo de ${moeda(LOJA.pedidoMinimo)}.</span></div>
                <div class="passo"><b>Mande no WhatsApp</b><span>O pedido já vai escrito, com itens, endereço e pagamento.</span></div>
                <div class="passo"><b>${LOJA.retirada ? "Receba ou retire" : "Receba"}</b><span>A gente confirma por lá. Pague com Pix, dinheiro ou cartão.</span></div>
            </div>
        </section>`;
}

// ---------- Lista: categoria ou busca ----------
const filtros = { ordem: "cardapio", prontos: false };
function busca(termo) {
    const palavras = semAcento(termo).split(/[^a-z0-9]+/).filter((p) => p && !["de", "da", "do", "com", "e"].includes(p));
    return PRODUTOS.filter((p) => {
        const texto = [p.nome, catPorId.get(p.categoria)?.nome, p.tipo, p.descricao, ...p.variacoes.map((v) => v.nome),
            ...p.grupos.flatMap((g) => g.opcoes.map((o) => o.nome))].join(" ");
        const tokens = semAcento(texto).split(/[^a-z0-9]+/);
        return palavras.every((w) => tokens.some((t) => t.startsWith(w)));
    });
}
function telaLista(categoria, termo) {
    const cat = catPorId.get(categoria);
    let lista = termo ? busca(termo) : PRODUTOS.filter((p) => !cat || p.categoria === cat.id);
    if (filtros.prontos) lista = lista.filter((p) => p.variacoes.some((v) => !ehEncomenda(p, v) && v.estoque > 0));
    const ordens = {
        cardapio: (a, b) => CATEGORIAS.findIndex((c) => c.id === a.categoria) - CATEGORIAS.findIndex((c) => c.id === b.categoria),
        menor: (a, b) => precoDesde(a) - precoDesde(b),
        maior: (a, b) => precoDesde(b) - precoDesde(a),
    };
    lista = lista.slice().sort((a, b) => (produtoDisponivel(b) - produtoDisponivel(a)) || ordens[filtros.ordem](a, b));

    conteudo.innerHTML = `
        <div class="lista-topo">
            <span class="sobretitulo">${termo ? "Busca" : "Feito à mão em " + esc(LOJA.cidade.split("/")[0])}</span>
            <h1>${termo ? `“${esc(termo)}”` : cat ? esc(cat.nome) : "Cardápio"}</h1>
            <p>${lista.length} ${lista.length === 1 ? "item" : "itens"}${cat && !termo ? " · " + esc(cat.frase) : ""}</p>
        </div>
        <div class="filtros"><div class="filtros-conteudo">
            ${CATEGORIAS.length > 1 ? `<a class="pilula" href="#/c/todos" aria-pressed="${!cat && !termo}" style="display:inline-flex;align-items:center">Tudo</a>
            ${CATEGORIAS.map((c) => `<a class="pilula" href="#/c/${c.id}" aria-pressed="${cat && cat.id === c.id && !termo}" style="display:inline-flex;align-items:center">${esc(c.nome)}</a>`).join("")}
            <span class="divisor"></span>` : ""}
            <select id="selOrdem" aria-label="Ordenar">
                <option value="cardapio" ${filtros.ordem === "cardapio" ? "selected" : ""}>Ordem do cardápio</option>
                <option value="menor" ${filtros.ordem === "menor" ? "selected" : ""}>Menor preço</option>
                <option value="maior" ${filtros.ordem === "maior" ? "selected" : ""}>Maior preço</option>
            </select>
            ${PRODUTOS.some((p) => p.variacoes.some((v) => ehEncomenda(p, v))) ? `<label><input type="checkbox" id="chkProntos" ${filtros.prontos ? "checked" : ""} /> Só pronta-entrega</label>` : ""}
        </div></div>
        <section class="secao" style="padding-top:28px">
            ${lista.length ? `<div class="grade">${lista.map(cartao).join("")}</div>`
                : `<div class="vazio"><h2>Nada por aqui</h2><p>Tente outra palavra${ENCOMENDAS.length ? ", ou veja se dá pra fazer por encomenda" : ""}.</p><p style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px"><a class="botao" href="#/c/todos">Ver o cardápio</a>${ENCOMENDAS.length ? `<a class="botao botao-claro" href="#/" data-rolar="encomendas">Encomendas</a>` : ""}</p></div>`}
        </section>`;
    $("selOrdem").addEventListener("change", (e) => { filtros.ordem = e.target.value; telaLista(categoria, termo); });
    $("chkProntos")?.addEventListener("change", (e) => { filtros.prontos = e.target.checked; telaLista(categoria, termo); });
}

// ---------- Produto ----------
function telaProduto(id) {
    const p = porId.get(id);
    if (!p) return telaNaoEncontrada();
    const cat = catPorId.get(p.categoria);
    const estado = {
        variacao: (p.variacoes.find((v) => disponivel(p, v)) || p.variacoes[0]).id,
        opcoes: {},
        obs: "",
        quantidade: 1,
        tentou: false,
    };
    const variacao = () => p.variacoes.find((v) => v.id === estado.variacao);
    const faltando = () => p.grupos.filter((g) => (estado.opcoes[g.id] || []).length < g.min);
    const parecidos = PRODUTOS.filter((x) => x.id !== p.id && x.categoria === p.categoria && produtoDisponivel(x));
    const textoDuvida = `Olá, ${LOJA.nome}! Tenho uma dúvida sobre: ${p.nome}.`;

    function chips() {
        const v = variacao();
        const h = antecedencia(p, v);
        return [
            h ? `Encomenda: peça com ${textoAntecedencia(h)} de antecedência` : `Pronta-entrega: sai em cerca de ${LOJA.preparoMinutos} min`,
            p.serve ? `Serve ${p.serve}` : v.nome.includes("serve") ? v.nome.replace(/^.*· /, "").replace(/^s/, "S") : "",
            p.validadeDias ? `Consumir em até ${p.validadeDias} dias` : "",
        ].filter(Boolean).map((t, i) => `<span class="chip${i === 0 ? " destaque" : ""}">${esc(t)}</span>`).join("");
    }

    function desenhar() {
        const v = variacao();
        const max = maximo(p, v);
        if (estado.quantidade > Math.max(1, max)) estado.quantidade = Math.max(1, max);
        const unitario = v.preco + extras(p, estado.opcoes);
        const falta = faltando();
        $("precoAtual").textContent = moeda(unitario);
        $("chips").innerHTML = chips();
        $("opcoes").innerHTML = `
            ${p.variacoes.length > 1 ? `<div class="opcao-grupo">
                <div class="opcao-rotulo">Apresentação <b>${esc(v.nome)}</b></div>
                <div class="apresentacoes">${p.variacoes.map((x) => `<button type="button" class="tamanho" data-variacao="${x.id}" aria-pressed="${x.id === v.id}" ${disponivel(p, x) ? "" : "disabled"}>
                    <span>${esc(x.nome)}</span><small>${moeda(x.preco)}${ehEncomenda(p, x) ? ` · ${textoAntecedencia(antecedencia(p, x))}` : ""}</small></button>`).join("")}</div>
                <div class="estoque-aviso">${!ehEncomenda(p, v) && v.estoque === 1 ? "Últimas unidades hoje" : ""}</div>
            </div>` : `<div class="estoque-aviso">${!ehEncomenda(p, v) && v.estoque === 1 ? "Últimas unidades hoje" : !disponivel(p, v) ? "Esgotado hoje. Fale com a gente para encomendar." : ""}</div>`}

            ${p.grupos.map((g) => {
                const escolhidos = estado.opcoes[g.id] || [];
                const unico = g.max === 1;
                const regra = g.min === 0 ? (unico ? "opcional" : `opcional · até ${g.max}`) : unico ? "escolha 1" : g.min === g.max ? `escolha ${g.min}` : `escolha de ${g.min} a ${g.max}`;
                const erro = estado.tentou && escolhidos.length < g.min;
                return `<div class="opcao-grupo${erro ? " com-erro" : ""}">
                    <div class="opcao-rotulo">${esc(g.nome)} <span class="regra${g.min ? " obrigatorio" : ""}">${regra}</span></div>
                    <div class="opcoes-lista">${g.opcoes.map((o) => {
                        const marcado = escolhidos.includes(o.id);
                        const bloqueado = !unico && !marcado && escolhidos.length >= g.max;
                        return `<label class="opcao-item${bloqueado ? " bloqueado" : ""}">
                            <input type="${unico ? "radio" : "checkbox"}" name="g-${g.id}" data-grupo="${g.id}" value="${o.id}" ${marcado ? "checked" : ""} ${bloqueado ? "disabled" : ""} />
                            <span>${esc(o.nome)}</span>
                            <span class="opcao-extra">${o.extra ? `+ ${moeda(o.extra)}` : ""}</span>
                        </label>`;
                    }).join("")}</div>
                </div>`;
            }).join("")}

            <div class="opcao-grupo">
                <div class="opcao-rotulo"><label for="obsItem">Alguma observação?</label></div>
                <div class="campo" style="margin:0"><textarea id="obsItem" maxlength="200" placeholder="${p.tipo === "bolo" ? "Ex.: escrever “Feliz aniversário, Ana”" : "Ex.: embalar para presente"}">${esc(estado.obs)}</textarea></div>
            </div>

            <div class="acoes barra-compra">
                ${estado.tentou && falta.length ? `<p class="erro" style="margin:0">Escolha: ${falta.map((g) => esc(g.nome)).join(", ")}.</p>` : ""}
                <div class="linha-compra">
                    <div class="quantidade">
                        <button type="button" id="menos" aria-label="Menos" ${estado.quantidade <= 1 ? "disabled" : ""}>−</button>
                        <output>${estado.quantidade}</output>
                        <button type="button" id="mais" aria-label="Mais" ${estado.quantidade >= max ? "disabled" : ""}>+</button>
                    </div>
                    <button type="button" id="btnAdicionar" class="botao" ${disponivel(p, v) ? "" : "disabled"}>Adicionar · ${moeda(unitario * estado.quantidade)}</button>
                </div>
            </div>
            <a class="botao botao-whats largo" target="_blank" rel="noopener" href="${linkWhats(textoDuvida)}">${iconeWhats} Dúvidas? Fale com a gente</a>`;

        $("opcoes").querySelectorAll("[data-variacao]").forEach((b) => b.addEventListener("click", () => { estado.variacao = b.dataset.variacao; desenhar(); }));
        $("opcoes").querySelectorAll("[data-grupo]").forEach((input) => input.addEventListener("change", () => {
            const g = p.grupos.find((x) => x.id === input.dataset.grupo);
            estado.opcoes[g.id] = [...$("opcoes").querySelectorAll(`[data-grupo="${g.id}"]:checked`)].map((x) => x.value).slice(0, g.max);
            desenhar();
        }));
        $("obsItem").addEventListener("input", (e) => { estado.obs = e.target.value; });
        $("menos").addEventListener("click", () => { estado.quantidade--; desenhar(); });
        $("mais").addEventListener("click", () => { estado.quantidade++; desenhar(); });
        $("btnAdicionar").addEventListener("click", () => {
            if (faltando().length) { estado.tentou = true; desenhar(); $("opcoes").querySelector(".com-erro")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
            const linha = { produtoId: p.id, variacaoId: v.id, opcoes: estado.opcoes, obs: estado.obs.trim(), quantidade: estado.quantidade };
            const itens = carrinho.ler();
            const existente = itens.find((i) => chaveDaLinha(i) === chaveDaLinha(linha));
            if (existente) existente.quantidade = Math.min(max, existente.quantidade + linha.quantidade);
            else itens.push(linha);
            carrinho.gravar(itens);
            mostrarAdicionado(p, v, linha, unitario);
        });
    }

    conteudo.innerHTML = `
        <article class="produto">
            <div>
                <div class="produto-galeria">${p.maisVendido ? selo("+ pedido", true) : ""}<div class="carrossel"><div class="carrossel-faixa"><img src="${desenho(p.desenho)}" alt="${esc(p.nome)}" draggable="false" /></div></div></div>
            </div>
            <div class="produto-info">
                <div class="migalha"><a href="#/">Início</a> / <a href="#/c/${p.categoria}">${esc(cat ? cat.nome : "Cardápio")}</a></div>
                ${p.maisVendido ? `<span class="sobretitulo">Mais pedido</span>` : ""}
                <h1>${esc(p.nome)}</h1>
                <div class="produto-preco" id="precoAtual"></div>
                <div class="produto-pagamento">Pix, dinheiro ou cartão na ${LOJA.retirada ? "entrega ou retirada" : "entrega"}</div>
                <div class="chips" id="chips"></div>
                ${p.descricao ? `<p class="produto-descricao">${esc(p.descricao)}</p>` : ""}
                <div id="opcoes"></div>
                <div class="sanfona">
                    ${p.ingredientes || p.alergenos.length ? `<details open><summary>Ingredientes e alérgenos</summary><div class="texto">${esc(p.ingredientes)}
${p.alergenos.length ? `<span class="alergenos">ALÉRGICOS: contém ${esc(p.alergenos.join(", "))}.</span>` : ""}</div></details>` : ""}
                    ${p.conservacao || p.validadeDias ? `<details><summary>Conservação e validade</summary><div class="texto">${esc(p.conservacao)}${p.conservacao ? "." : ""}${p.validadeDias ? `\nConsumir em até ${p.validadeDias} dias.` : ""}</div></details>` : ""}
                    <details${p.ingredientes || p.alergenos.length ? "" : " open"}><summary>${LOJA.retirada ? "Entrega e retirada" : "Entrega"}</summary><div class="texto">${LOJA.retirada ? "Retire sem custo ou receba em casa" : "Receba em casa"}: a taxa depende da distância (a partir de ${moeda(LOJA.taxas[0][1])}).
Pedido mínimo de ${moeda(LOJA.pedidoMinimo)}.${PRODUTOS.some((x) => x.producao.tipo === "encomenda") ? " Encomendas: agende a data e a hora no fim do pedido." : ""}</div></details>
                </div>
            </div>
        </article>
        ${parecidos.length ? `<section class="secao">
            <div class="secao-titulo"><div><span class="sobretitulo">Combina com</span><h2>Você também pode gostar</h2></div></div>
            <div class="trilho">${parecidos.map(cartao).join("")}</div>
        </section>` : ""}`;
    desenhar();
}

function mostrarAdicionado(p, v, linha, unitario) {
    const itens = itensDoCarrinho();
    $("gavetaSacolaConteudo").innerHTML = `
        <div class="adicionado">
            <img src="${desenho(p.desenho)}" alt="" />
            <div><div class="item-nome">${esc(p.nome)}</div>
            <div class="item-detalhe">${esc([v.nome, textoOpcoes(p, linha.opcoes)].filter(Boolean).join(" · "))} · ${linha.quantidade} un.</div>
            ${linha.obs ? `<div class="item-detalhe">Obs.: ${esc(linha.obs)}</div>` : ""}
            <div class="item-detalhe" style="color:var(--tinta);margin-top:8px">${moeda(unitario * linha.quantidade)}</div></div>
        </div>
        <div class="resumo-linha"><span>No carrinho: ${unidades(itens)} ${unidades(itens) === 1 ? "item" : "itens"}</span><span>${moeda(subtotal(itens))}</span></div>
        <div class="acoes"><a class="botao largo" href="#/sacola" data-fechar>Ver carrinho</a><button type="button" class="botao botao-claro largo" data-fechar>Continuar escolhendo</button></div>`;
    abrirGaveta("gavetaSacola");
}

// ---------- Carrinho ----------
function telaCarrinho() {
    const itens = itensDoCarrinho();
    if (!itens.length) {
        conteudo.innerHTML = `<div class="pagina"><span class="sobretitulo">Seu pedido</span><h1 class="pagina-titulo">Carrinho</h1>
            <div class="vazio"><h2>Seu carrinho está vazio</h2><p>Que tal começar pelos mais pedidos?</p><br><a class="botao" href="#/c/todos">Ver o cardápio</a></div></div>`;
        return;
    }
    const total = subtotal(itens);
    const falta = LOJA.pedidoMinimo - total;
    conteudo.innerHTML = `<div class="pagina"><span class="sobretitulo">Seu pedido</span><h1 class="pagina-titulo">Carrinho</h1>
        <div class="colunas">
            <section>${itens.map((i, k) => `<div class="item">
                <a href="#/p/${i.produto.id}"><img src="${desenho(i.produto.desenho)}" alt="" /></a>
                <div>
                    <div class="item-nome">${esc(i.produto.nome)}</div>
                    <div class="item-detalhe">${esc(descricaoItem(i))}</div>
                    ${i.obs ? `<div class="item-detalhe">Obs.: ${esc(i.obs)}</div>` : ""}
                    ${ehEncomenda(i.produto, i.variacao) ? `<div class="item-detalhe" style="color:var(--aviso)">Encomenda: ${textoAntecedencia(antecedencia(i.produto, i.variacao))} de antecedência</div>` : ""}
                    <div class="item-linha">
                        <div class="quantidade">
                            <button type="button" data-menos="${k}" aria-label="Menos">−</button>
                            <output>${i.quantidade}</output>
                            <button type="button" data-mais="${k}" aria-label="Mais" ${i.quantidade >= maximo(i.produto, i.variacao) ? "disabled" : ""}>+</button>
                        </div>
                        <span>${moeda(i.quantidade * i.unitario)}</span>
                    </div>
                    <button type="button" class="remover" data-remover="${k}">Remover</button>
                </div>
            </div>`).join("")}</section>
            <aside class="resumo">
                <h2>Resumo</h2>
                <div class="resumo-linha"><span>${unidades(itens)} ${unidades(itens) === 1 ? "item" : "itens"}</span><span>${moeda(total)}</span></div>
                <div class="resumo-linha"><span>Entrega</span><span>calculada no próximo passo</span></div>
                <div class="resumo-linha total"><span>Subtotal</span><span>${moeda(total)}</span></div>
                ${falta > 0 ? `<p class="erro" style="margin-top:14px">Pedido mínimo de ${moeda(LOJA.pedidoMinimo)}. Faltam ${moeda(falta)}.</p>` : ""}
                <div class="acoes"><a class="botao largo" href="#/finalizar" ${falta > 0 ? `aria-disabled="true" style="pointer-events:none;opacity:.5"` : ""}>Finalizar pedido</a><a class="botao botao-claro largo" href="#/c/todos">Continuar escolhendo</a></div>
            </aside>
        </div></div>`;
    // Mexe na linha pela posição na lista que está na tela
    const linhas = itens.map((i) => chaveDaLinha(i));
    const mudar = (k, delta) => {
        carrinho.gravar(carrinho.ler().map((l) => (chaveDaLinha(l) === linhas[k] ? { ...l, quantidade: l.quantidade + delta } : l)).filter((l) => l.quantidade > 0));
        telaCarrinho();
    };
    conteudo.querySelectorAll("[data-menos]").forEach((b) => b.addEventListener("click", () => mudar(Number(b.dataset.menos), -1)));
    conteudo.querySelectorAll("[data-mais]").forEach((b) => b.addEventListener("click", () => mudar(Number(b.dataset.mais), +1)));
    conteudo.querySelectorAll("[data-remover]").forEach((b) => b.addEventListener("click", () => mudar(Number(b.dataset.remover), -Infinity)));
}

// ---------- Agenda: dias e horários possíveis para o carrinho ----------
function horariosPossiveis(itens, agora = new Date()) {
    const horas = Math.max(0, ...itens.map((i) => antecedencia(i.produto, i.variacao)));
    const minimo = new Date(agora.getTime() + Math.max(horas * 60, LOJA.preparoMinutos) * 60000);
    const dias = [];
    // "O quanto antes": só pronta-entrega e com a loja aberta
    if (horas === 0 && abertaAgora(agora)) {
        const fecha = paraMinutos(horarioDo(agora)[1]);
        if (minimo.getHours() * 60 + minimo.getMinutes() <= fecha) dias.push({ id: "agora", rotulo: `Hoje, o quanto antes (cerca de ${LOJA.preparoMinutos} min)`, horas: [] });
    }
    for (let i = 0; i < 21 && dias.length < 12; i++) {
        const d = new Date(agora); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
        const h = horarioDo(d);
        if (!h) continue;
        const lista = [];
        for (let m = paraMinutos(h[0]); m + 60 <= paraMinutos(h[1]); m += 60) {
            const inicio = new Date(d); inicio.setMinutes(m);
            if (inicio >= minimo) lista.push(`${String(m / 60).padStart(2, "0")}:00`);
        }
        if (!lista.length) continue;
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const nome = i === 0 ? "Hoje" : i === 1 ? "Amanhã" : DIAS[d.getDay()].replace(/^./, (c) => c.toUpperCase());
        dias.push({ id: iso, rotulo: `${nome}, ${d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`, horas: lista });
    }
    return { dias, horas };
}

function mascaraWhats(valor) {
    const d = valor.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d;
    if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
const faixaKm = (k) => `${k === 0 ? "até" : `de ${LOJA.taxas[k - 1][0]} a`} ${LOJA.taxas[k][0]} km`;
const faixaTexto = ([, taxa], k) => `${faixaKm(k).replace(/^./, (c) => c.toUpperCase())} · ${moeda(taxa)}`;

// ---------- Finalizar ----------
function telaFinalizar() {
    const itens = itensDoCarrinho();
    if (!itens.length || subtotal(itens) < LOJA.pedidoMinimo) { location.hash = "#/sacola"; return; }
    const dados = JSON.parse(sessionStorage.getItem("doce.dados") || "{}");
    const agenda = horariosPossiveis(itens);
    const estado = {
        entrega: LOJA.retirada ? (dados.entrega || "retirada") : "entrega",
        faixa: dados.faixa ?? "",
        pagamento: dados.pagamento || "pix",
        dia: agenda.dias.some((d) => d.id === dados.dia) ? dados.dia : (agenda.dias[0] || {}).id,
        hora: dados.hora || "",
    };
    const taxa = () => (estado.entrega === "entrega" && estado.faixa !== "" ? LOJA.taxas[Number(estado.faixa)][1] : 0);

    function desenhar() {
        const dia = agenda.dias.find((d) => d.id === estado.dia);
        if (dia && dia.horas.length && !dia.horas.includes(estado.hora)) estado.hora = dia.horas[0];
        const total = subtotal(itens) + taxa();
        conteudo.innerHTML = `<div class="pagina"><span class="sobretitulo">Quase lá</span><h1 class="pagina-titulo">Finalizar pedido</h1>
        <form id="formPedido" class="colunas" novalidate>
            <section>
                <div class="etapa-form"><h2><span>01</span> Seus dados</h2>
                    <div class="campo"><label for="nome">Nome</label><input id="nome" autocomplete="name" value="${esc(dados.nome || "")}" /></div>
                    <div class="campo"><label for="whats">WhatsApp</label><input id="whats" inputmode="tel" autocomplete="tel" placeholder="(11) 99999-9999" value="${esc(dados.whats || "")}" /></div>
                </div>
                <div class="etapa-form"><h2><span>02</span> ${LOJA.retirada ? "Retirada ou entrega" : "Entrega"}</h2>
                    <div class="escolhas">
                        ${LOJA.retirada ? "" : "<!--"}<label class="escolha"><input type="radio" name="entrega" value="retirada" ${estado.entrega === "retirada" ? "checked" : ""} /><span><b>Retirar com a gente</b><small>Sem custo. O endereço vai pelo WhatsApp e avisamos quando estiver pronto.</small></span></label>${LOJA.retirada ? "" : "-->"}
                        <label class="escolha"><input type="radio" name="entrega" value="entrega" ${estado.entrega === "entrega" ? "checked" : ""} /><span><b>Receber em casa</b><small>Taxa pela distância, a partir de ${moeda(LOJA.taxas[0][1])}.</small></span></label>
                    </div>
                    ${estado.entrega === "entrega" ? `<br>
                    <div class="campo"><label for="endereco">Endereço</label><textarea id="endereco" autocomplete="street-address" placeholder="Rua, número, complemento, bairro e ponto de referência">${esc(dados.endereco || "")}</textarea></div>
                    <div class="campo"><label for="faixa">Distância até a loja</label>
                        <select id="faixa"><option value="">Escolha a distância</option>${LOJA.taxas.map((f, k) => `<option value="${k}" ${String(estado.faixa) === String(k) ? "selected" : ""}>${faixaTexto(f, k)}</option>`).join("")}</select>
                        <small class="ajuda">No cardápio oficial a taxa sai pelo bairro. Aqui você escolhe a faixa.</small></div>` : ""}
                </div>
                <div class="etapa-form"><h2><span>03</span> Quando</h2>
                    ${agenda.horas ? `<p class="nota" style="margin:0 0 14px">Seu pedido tem encomenda: a primeira data possível respeita ${textoAntecedencia(agenda.horas)} de antecedência.</p>` : ""}
                    ${agenda.dias.length ? `<div class="campo-duplo">
                        <div class="campo"><label for="dia">Dia</label><select id="dia">${agenda.dias.map((d) => `<option value="${d.id}" ${d.id === estado.dia ? "selected" : ""}>${esc(d.rotulo)}</option>`).join("")}</select></div>
                        ${dia && dia.horas.length ? `<div class="campo"><label for="hora">Horário</label><select id="hora">${dia.horas.map((h) => `<option value="${h}" ${h === estado.hora ? "selected" : ""}>${h} às ${String(Number(h.slice(0, 2)) + 1).padStart(2, "0")}:00</option>`).join("")}</select></div>` : ""}
                    </div>` : `<p class="erro">Sem horário disponível nas próximas semanas. Fale com a gente pelo WhatsApp.</p>`}
                    <p class="nota" style="margin:0">Atendemos ${LOJA.horarios.map((h, i) => (h ? `${DIAS[i].slice(0, 3)} ${h[0].slice(0, 2)}h–${h[1].slice(0, 2)}h` : "")).filter(Boolean).join(" · ")}.</p>
                </div>
                <div class="etapa-form"><h2><span>04</span> Pagamento</h2>
                    <div class="escolhas">${Object.entries(LOJA.pagamentos).map(([id, [nome, ajuda]]) => `
                        <label class="escolha"><input type="radio" name="pagamento" value="${id}" ${estado.pagamento === id ? "checked" : ""} /><span><b>${nome}</b><small>${ajuda}</small></span></label>`).join("")}</div>
                    <br><div class="campo"><label for="obs">Observação do pedido (opcional)</label><textarea id="obs" placeholder="Ex.: é surpresa, tocar o interfone 12">${esc(dados.obs || "")}</textarea></div>
                </div>
            </section>
            <aside class="resumo">
                <h2>Seu pedido</h2>
                ${itens.map((i) => `<div class="resumo-linha"><span>${i.quantidade}× ${esc(i.produto.nome)}<br><small style="color:var(--cinza)">${esc(descricaoItem(i))}</small></span><span>${moeda(i.quantidade * i.unitario)}</span></div>`).join("")}
                <div class="resumo-linha" style="border-top:1px solid var(--linha);margin-top:8px;padding-top:12px"><span>Subtotal</span><span>${moeda(subtotal(itens))}</span></div>
                <div class="resumo-linha"><span>${estado.entrega === "entrega" ? "Taxa de entrega" : "Retirada"}</span><span>${estado.entrega === "entrega" ? (estado.faixa === "" ? "escolha a distância" : moeda(taxa())) : "grátis"}</span></div>
                <div class="resumo-linha total"><span>Total</span><span>${moeda(total)}</span></div>
                <label class="aceite"><input type="checkbox" id="aceite" ${dados.aceite ? "checked" : ""} /><span>Concordo que a ${esc(LOJA.nome)} use meu nome, WhatsApp e endereço só para atender este pedido.</span></label>
                <p id="erroForm" class="erro" hidden></p>
                <button type="submit" class="botao largo" ${agenda.dias.length ? "" : "disabled"}>Confirmar pedido</button>
            </aside>
        </form></div>`;

        const guardar = () => sessionStorage.setItem("doce.dados", JSON.stringify(Object.assign(dados, {
            nome: $("nome").value, whats: $("whats").value, endereco: $("endereco") ? $("endereco").value : dados.endereco,
            obs: $("obs").value, aceite: $("aceite").checked, ...estado,
        })));
        $("whats").addEventListener("input", (e) => { e.target.value = mascaraWhats(e.target.value); });
        conteudo.querySelectorAll("input[name=entrega]").forEach((r) => r.addEventListener("change", () => { estado.entrega = r.value; guardar(); desenhar(); }));
        conteudo.querySelectorAll("input[name=pagamento]").forEach((r) => r.addEventListener("change", () => { estado.pagamento = r.value; guardar(); }));
        if ($("faixa")) $("faixa").addEventListener("change", (e) => { estado.faixa = e.target.value; guardar(); desenhar(); });
        if ($("dia")) $("dia").addEventListener("change", (e) => { estado.dia = e.target.value; estado.hora = ""; guardar(); desenhar(); });
        if ($("hora")) $("hora").addEventListener("change", (e) => { estado.hora = e.target.value; guardar(); });
        $("formPedido").addEventListener("input", guardar);
        $("formPedido").addEventListener("submit", (e) => {
            e.preventDefault();
            guardar();
            const erro = (texto, campo) => { $("erroForm").textContent = texto; $("erroForm").hidden = false; if (campo && $(campo)) $(campo).focus(); };
            if ($("nome").value.trim().length < 2) return erro("Informe seu nome.", "nome");
            if ($("whats").value.replace(/\D/g, "").length < 10) return erro("Informe um WhatsApp com DDD.", "whats");
            if (estado.entrega === "entrega" && $("endereco").value.trim().length < 8) return erro("Informe o endereço da entrega.", "endereco");
            if (estado.entrega === "entrega" && estado.faixa === "") return erro("Escolha a distância para calcular a taxa.", "faixa");
            if (!estado.dia) return erro("Escolha o dia.", "dia");
            if (!$("aceite").checked) return erro("Para continuar, marque a concordância.", "aceite");
            const diaEscolhido = agenda.dias.find((d) => d.id === estado.dia);
            criarPedido(itens, {
                nome: $("nome").value.trim(), whats: $("whats").value, entrega: estado.entrega, pagamento: estado.pagamento,
                endereco: $("endereco") ? $("endereco").value.trim() : "", faixa: estado.faixa === "" ? "" : faixaKm(Number(estado.faixa)),
                quando: estado.dia === "agora" ? diaEscolhido.rotulo : `${diaEscolhido.rotulo}, das ${estado.hora} às ${String(Number(estado.hora.slice(0, 2)) + 1).padStart(2, "0")}:00`,
                obs: $("obs").value.trim(),
            }, taxa());
        });
    }
    desenhar();
}

function criarPedido(itens, cliente, taxaEntrega) {
    // No cardápio de verdade o servidor recalcula preços, taxa e agenda, grava o pedido e devolve o número
    const n = Number(localStorage.getItem("doce.contador") || 0) + 1;
    localStorage.setItem("doce.contador", String(n));
    const encomenda = itens.some((i) => ehEncomenda(i.produto, i.variacao));
    sessionStorage.setItem("doce.pedido", JSON.stringify({
        numero: `C-${String(n).padStart(4, "0")}`,
        criadoEm: new Date().toISOString(),
        tipo: encomenda ? "encomenda" : "pronta-entrega",
        cliente,
        itens: itens.map((i) => ({ nome: i.produto.nome, detalhe: descricaoItem(i), obs: i.obs, quantidade: i.quantidade, preco: i.unitario })),
        subtotal: subtotal(itens),
        taxaEntrega,
        total: subtotal(itens) + taxaEntrega,
    }));
    carrinho.gravar([]);
    location.hash = "#/pedido";
}

// ---------- Mensagem e confirmação ----------
const iconeWhats = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.6-.3z"/></svg>`;

function mensagemWhatsApp(p) {
    const data = new Date(p.criadoEm);
    const quando = `${data.toLocaleDateString("pt-BR")} ${data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    const entrega = p.cliente.entrega === "entrega";
    const linhas = [
        "⚠️ TESTE DO PROTÓTIPO DO CARDÁPIO (não é um pedido de verdade)",
        "",
        `Olá, ${LOJA.nome}! 👋`,
        `Fiz ${p.tipo === "encomenda" ? "uma encomenda" : "um pedido"} pelo cardápio digital.`,
        "",
        `🧾 Pedido ${p.numero} · ${quando}`,
        `👤 ${p.cliente.nome} · ${p.cliente.whats}`,
        `📅 ${entrega ? "Entrega" : "Retirada"}: ${p.cliente.quando}`,
        "",
        ...p.itens.flatMap((i, k) => [
            `${k + 1}) ${i.quantidade}× ${i.nome}`,
            ...(i.detalhe ? [`   ${i.detalhe}`] : []),
            ...(i.obs ? [`   Obs.: ${i.obs}`] : []),
            `   ${i.quantidade} × ${moeda(i.preco)} = ${moeda(i.quantidade * i.preco)}`,
        ]),
        "",
        `Subtotal: ${moeda(p.subtotal)}`,
        entrega ? `Entrega (${p.cliente.faixa}): ${moeda(p.taxaEntrega)}\nEndereço: ${p.cliente.endereco}` : "Retirada: grátis (combinar o endereço por aqui)",
        `Pagamento: ${LOJA.pagamentos[p.cliente.pagamento][0]}`,
        `Total: ${moeda(p.total)}`,
    ];
    if (p.cliente.obs) linhas.push("", `Obs. do pedido: ${p.cliente.obs}`);
    return linhas.join("\n");
}

function telaPedido() {
    const p = JSON.parse(sessionStorage.getItem("doce.pedido") || "null");
    if (!p) { location.hash = "#/"; return; }
    const texto = mensagemWhatsApp(p);
    conteudo.innerHTML = `<section class="confirmacao">
        <span class="sobretitulo">Obrigada pela escolha</span>
        <h1>Pedido recebido</h1>
        <div class="numero">Nº ${esc(p.numero)} · ${p.tipo === "encomenda" ? "Encomenda" : "Pronta-entrega"}</div>
        <p>Agora é só enviar o pedido no WhatsApp. A gente confere, confirma o horário${p.tipo === "encomenda" ? " e o sinal" : ""} e responde por lá.</p>
        <div class="passos" style="grid-template-columns:repeat(5,1fr)">${(p.tipo === "encomenda" ? ["Recebido", "Confirmado", "Em produção", "Pronto", "Entregue"] : ["Recebido", "Aceito", "Em preparo", "Saiu para entrega", "Entregue"]).map((s, k) => `<span${k ? "" : ' class="feito"'}>${s}</span>`).join("")}</div>
        <a class="botao largo" target="_blank" rel="noopener" href="${linkWhats(texto)}" style="background:#1F8F4E;border-color:#1F8F4E">
            <span style="display:inline-flex;width:18px;height:18px">${iconeWhats.replace("<svg", '<svg style="fill:#fff;width:18px;height:18px"')}</span> Enviar no WhatsApp
        </a>
        <p class="sobretitulo" style="text-align:left;margin-top:30px">Mensagem que vai para a loja</p>
        <div class="mensagem">${esc(texto)}</div>
        <a class="botao botao-claro largo" href="#/">Voltar ao início</a>
    </section>`;
}

function telaNaoEncontrada() {
    conteudo.innerHTML = `<div class="vazio"><h2>Página não encontrada</h2><a class="link-seta" href="#/">Voltar ao início</a></div>`;
}

// ---------- Topo, gavetas, menu e busca ----------
function abrirGaveta(id) { $(id).hidden = false; document.body.style.overflow = "hidden"; }
function fecharGavetas() { document.querySelectorAll(".gaveta").forEach((g) => { g.hidden = true; }); document.body.style.overflow = ""; }
document.addEventListener("click", (e) => { if (e.target.closest("[data-fechar]")) fecharGavetas(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharGavetas(); });

document.title = `${LOJA.nome} · Protótipo do cardápio`;
document.querySelectorAll("[data-loja-nome]").forEach((el) => { el.textContent = LOJA.nome; });
document.querySelectorAll("[data-loja-sub]").forEach((el) => { el.textContent = LOJA.sub; });
document.querySelectorAll("[data-loja-marca]").forEach((el) => { el.textContent = (LOJA.marca || [LOJA.nome, LOJA.sub])[el.dataset.lojaMarca]; });
$("faixaStatus").textContent = situacaoLoja().texto.replace("Aberto agora · até", "Aberto até").replace("Fechado agora · abre", "Abre");
$("faixaMinimo").textContent = `Mínimo ${moeda(LOJA.pedidoMinimo)}`;
$("faixaEntrega").textContent = `${LOJA.retirada ? "Entrega ou retirada" : "Entrega"} em ${LOJA.cidade.split("/")[0]}`;
$("rodapeEntrega").textContent = LOJA.retirada
    ? "Retirada sem custo ou entrega com taxa pela distância."
    : `Entrega com taxa pela distância, a partir de ${moeda(LOJA.taxas[0][1])}. Pedido mínimo de ${moeda(LOJA.pedidoMinimo)}.`;
$("rodapePagamento").textContent = `Pix, dinheiro ou cartão na ${LOJA.retirada ? "entrega ou na retirada" : "entrega"}.`;
$("rodapeEncomendas").innerHTML = `Caixas, docinhos e kits sob consulta pelo WhatsApp.${LOJA.instagram ? ` Novidades no <a href="https://instagram.com/${esc(LOJA.instagram)}" target="_blank" rel="noopener">@${esc(LOJA.instagram)}</a>.` : ""}`;
$("menuDesktop").innerHTML = `<a href="#/c/todos">Cardápio</a><a href="#/" data-rolar="vitrine">Hoje</a>${ENCOMENDAS.length ? `<a href="#/" data-rolar="encomendas">Encomendas</a>` : ""}<a href="#/" data-rolar="como">Como pedir</a>`;
$("menuLista").innerHTML = CATEGORIAS.map((c) => `<a href="#/c/${c.id}" data-fechar>${esc(c.nome)} <small>${PRODUTOS.filter((p) => p.categoria === c.id).length}</small></a>`).join("")
    + `<span class="sobretitulo">Atalhos</span><a class="menor" href="#/" data-rolar="vitrine" data-fechar>Na vitrine hoje</a>${ENCOMENDAS.length ? `<a class="menor" href="#/" data-rolar="encomendas" data-fechar>Encomendas</a>` : ""}<a class="menor" href="#/" data-rolar="como" data-fechar>Como pedir</a><a class="menor" href="#/sacola" data-fechar>Carrinho</a>`;
// Atalhos para seções do início ("Hoje", "Encomendas", "Como pedir"): vai para o início e rola até a seção
let rolarPara = "";
function rolarSecao() {
    if (!rolarPara) return;
    const alvo = $(rolarPara);
    rolarPara = "";
    if (alvo) requestAnimationFrame(() => alvo.scrollIntoView({ behavior: "smooth", block: "start" }));
}
document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-rolar]");
    if (!link) return;
    e.preventDefault();
    rolarPara = link.dataset.rolar;
    if ((location.hash.replace(/^#/, "") || "/") === "/") rolarSecao();
    else location.hash = "#/";
});
$("btnMenu").addEventListener("click", () => abrirGaveta("menuLateral"));
$("btnBusca").addEventListener("click", () => { $("formBusca").hidden = !$("formBusca").hidden; if (!$("formBusca").hidden) $("campoBusca").focus(); });
$("formBusca").addEventListener("submit", (e) => {
    e.preventDefault();
    const termo = $("campoBusca").value.trim();
    if (!termo) return;
    $("formBusca").hidden = true;
    location.hash = `#/busca/${encodeURIComponent(termo)}`;
});

// ---------- Rotas ----------
function rota() {
    fecharGavetas();
    atualizarContador();
    const h = location.hash.replace(/^#/, "") || "/";
    if (h === "/") telaInicio();
    else if (h.startsWith("/c/")) telaLista(h.slice(3));
    else if (h.startsWith("/busca/")) telaLista("todos", decodeURIComponent(h.slice(7)));
    else if (h.startsWith("/p/")) telaProduto(h.slice(3));
    else if (h === "/sacola") telaCarrinho();
    else if (h === "/finalizar") telaFinalizar();
    else if (h === "/pedido") telaPedido();
    else telaNaoEncontrada();
    window.scrollTo(0, 0);
    rolarSecao();
}
window.addEventListener("hashchange", rota);
atualizarContador();
rota();
})();
