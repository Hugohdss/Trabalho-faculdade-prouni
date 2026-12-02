/* ==========================================================
   CONFIGURAÇÃO DO BACK-END
   ========================================================== */

// Informe aqui o endereço do endpoint criado no back-end.
// Exemplo: http://localhost:3000/api/analisar-perfil
const URL_BACKEND = "http://127.0.0.1:5000/api/analisar-perfil";

// Enquanto o back-end não estiver pronto, true exibe apenas um retorno demonstrativo.
// Altere para false quando configurar URL_BACKEND.
const MODO_DEMONSTRACAO = false;

// Erro com mensagem vinda do back-end (ex.: campo faltando, valor inválido).
class ErroApi extends Error {}

/* ==========================================================
   MENU RESPONSIVO
   ========================================================== */
const menuButton = document.getElementById("menuButton");
const mainNav = document.getElementById("mainNav");

menuButton?.addEventListener("click", () => mainNav.classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(link => {
    link.addEventListener("click", () => mainNav.classList.remove("open"));
});

/* ==========================================================
   ANÁLISE INTELIGENTE — ENVIO DOS 7 PARÂMETROS
   ========================================================== */
/* ----------------------------------------------------------
   LISTA DE CURSOS DO MODELO
   O modelo foi treinado com os 40 cursos mais frequentes + "Outros".
   Lista extraída da base (Orange/Pivot), na grafia exata. Alguns nomes são
   variações do mesmo curso na base (ex.: "Educação Física" e "Educaçao Física").
   ---------------------------------------------------------- */
const CURSOS_TOP40 = [
    "Administração",
    "Direito",
    "Pedagogia",
    "Ciências Contábeis",
    "Educação Física",
    "Engenharia Civil",
    "Enfermagem",
    "Psicologia",
    "Gestão De Recursos Humanos",
    "Fisioterapia",
    "Arquitetura E Urbanismo",
    "Engenharia De Produção",
    "Serviço Social",
    "Nutrição",
    "Farmácia",
    "Comunicação Social",
    "Análise E Desenvolvimento De Sistemas",
    "Engenharia Elétrica",
    "Engenharia Mecânica",
    "Educaçao Física",
    "Logística",
    "Odontologia",
    "Biomedicina",
    "Sistemas De Informação",
    "Marketing",
    "Processos Gerenciais",
    "Medicina Veterinária",
    "História",
    "Gestão Financeira",
    "Ciências Biológicas",
    "Comunicação Social - Publicidade E Propaganda",
    "Pedagogia(Ead)",
    "Sistema De Informação",
    "Comunicação Social Com Habilitação Em Publicidade E Propaganda",
    "Matemática",
    "Medicina",
    "Publicidade E Propaganda",
    "Estética E Cosmética",
    "Gestão Comercial",
    "Gastronomia"
];

const selectCurso = document.getElementById("iaCurso");
if (selectCurso) {
    [...CURSOS_TOP40, "Outros"].forEach(curso => {
        const opcao = document.createElement("option");
        opcao.value = curso;
        opcao.textContent = curso === "Outros" ? "Outros (demais cursos)" : curso;
        selectCurso.appendChild(opcao);
    });
}

/* ----------------------------------------------------------
   MODALIDADE x TURNO
   Na base, turno "Curso a distância" só existe na modalidade EAD.
   ---------------------------------------------------------- */
const selectModalidade = document.getElementById("iaModalidade");
const selectTurno = document.getElementById("iaTurno");
const TURNO_EAD = "Curso a distância";

function sincronizarModalidadeTurno(origem) {
    if (!selectModalidade || !selectTurno) return;
    const opcaoEad = [...selectTurno.options].find(o => o.value === TURNO_EAD);

    if (origem === "turno" && selectTurno.value === TURNO_EAD) {
        selectModalidade.value = "EAD";
    }

    if (selectModalidade.value === "EAD") {
        selectTurno.value = TURNO_EAD;
        selectTurno.disabled = true;
    } else {
        selectTurno.disabled = false;
        if (selectModalidade.value === "Presencial" && selectTurno.value === TURNO_EAD) {
            selectTurno.value = "";
        }
    }
    if (opcaoEad) opcaoEad.hidden = selectModalidade.value === "Presencial";
}

selectModalidade?.addEventListener("change", () => sincronizarModalidadeTurno("modalidade"));
selectTurno?.addEventListener("change", () => sincronizarModalidadeTurno("turno"));

const aiButton = document.getElementById("aiButton");
const aiResult = document.getElementById("aiResult");

aiButton?.addEventListener("click", async () => {
    const parametros = obterParametros();
    const faltando = Object.entries(parametros)
        .filter(([, valor]) => valor === null || valor === "")
        .map(([chave]) => rotulosParametros[chave]);

    if (faltando.length > 0) {
        mostrarErro(`Preencha todos os campos. Faltando: ${faltando.join(", ")}.`);
        return;
    }

    mostrarCarregamento();
    aiButton.disabled = true;

    try {
        const resultado = MODO_DEMONSTRACAO
            ? await gerarResultadoDemonstracao(parametros)
            : await enviarParaBackend(parametros);
        mostrarResultado(resultado);
    } catch (error) {
        console.error("Erro ao consultar o back-end:", error);
        mostrarErro(error instanceof ErroApi
            ? error.message
            : "Não foi possível realizar a análise. Verifique se o back-end está ativo e se o endereço da API está correto.");
    } finally {
        aiButton.disabled = false;
    }
});

function obterParametros() {
    const valor = id => {
        const elemento = document.getElementById(id);
        return elemento && elemento.value.trim() ? elemento.value.trim() : null;
    };

    // Os nomes das propriedades formam o contrato JSON sugerido para o back-end.
    return {
        modalidadeEnsino: valor("iaModalidade"),
        nomeCurso: valor("iaCurso"),
        turnoCurso: valor("iaTurno"),
        sexoBeneficiario: valor("iaSexo"),
        racaCorBeneficiario: valor("iaRaca"),
        beneficiarioDeficienciaFisica: valor("iaDeficiencia"),
        ufBeneficiario: valor("iaUF")
    };
}

async function enviarParaBackend(parametros) {
    if (!URL_BACKEND || URL_BACKEND === "COLOQUE_A_URL_DO_BACKEND_AQUI") {
        throw new Error("Configure a URL do back-end em URL_BACKEND.");
    }

    const response = await fetch(URL_BACKEND, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parametros)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new ErroApi(data.erro || `Falha no back-end: HTTP ${response.status}`);
    }

    // O back-end pode retornar { resultado: "..." }, { resumo: "..." } ou { mensagem: "..." }.
    const texto = data.resultado || data.resumo || data.mensagem || data.predicao;
    if (!texto) throw new Error("A resposta do back-end não contém resultado/resumo/mensagem/predicao.");

    return {
        titulo: data.titulo || "Resultado da análise",
        resumo: typeof texto === "string" ? texto : JSON.stringify(texto),
        indicadores: Array.isArray(data.indicadores) ? data.indicadores : [
            { valor: "2017", legenda: "Ano da base analisada" },
            { valor: "7", legenda: "Parâmetros enviados" }
        ],
        observacao: data.observacao || "Resultado recebido do serviço de inteligência artificial."
    };
}

function gerarResultadoDemonstracao(parametros) {
    return new Promise(resolve => setTimeout(() => {
        const selecionados = Object.entries(parametros)
            .filter(([, valor]) => valor !== null)
            .map(([chave, valor]) => `${rotulosParametros[chave]}: ${textoDoCampo(chave) || valor}`);

        resolve({
            titulo: "Prévia dos parâmetros selecionados",
            resumo: `Os filtros foram organizados para envio ao back-end. ${selecionados.join(" | ")}`,
            indicadores: [
                { valor: String(selecionados.length), legenda: "Parâmetros preenchidos" },
                { valor: "2017", legenda: "Ano da base" },
                { valor: "Demonstração", legenda: "Status da análise" }
            ],
            observacao: "Esta é apenas uma prévia da interface. Nenhuma previsão foi calculada e nenhum dado foi consultado. Quando o back-end estiver conectado, desative MODO_DEMONSTRACAO para receber o resultado real da IA."
        });
    }, 500));
}

const idsCampos = {
    modalidadeEnsino: "iaModalidade", nomeCurso: "iaCurso", turnoCurso: "iaTurno",
    sexoBeneficiario: "iaSexo", racaCorBeneficiario: "iaRaca",
    beneficiarioDeficienciaFisica: "iaDeficiencia", ufBeneficiario: "iaUF"
};

// Texto exibido no campo (ex.: "Feminino"), enquanto o valor enviado é o da base (ex.: "F").
function textoDoCampo(chave) {
    const el = document.getElementById(idsCampos[chave]);
    return el && el.selectedIndex >= 0 ? el.options[el.selectedIndex].text : null;
}

const rotulosParametros = {
    modalidadeEnsino: "Modalidade de ensino",
    nomeCurso: "Curso",
    turnoCurso: "Turno",
    sexoBeneficiario: "Sexo",
    racaCorBeneficiario: "Raça/cor",
    beneficiarioDeficienciaFisica: "Pessoa com deficiência",
    ufBeneficiario: "Estado (UF)"
};

/* ==========================================================
   GRÁFICOS DO PERFIL — DADOS ILUSTRATIVOS JÁ EXISTENTES
   ========================================================== */
const dadosPerfil = {
    // Fonte: EDA da Etapa 1 (236.636 registros): 128.976 feminino e 107.660 masculino.
    sexo: [{ nome: "Feminino", valor: 54.5 }, { nome: "Masculino", valor: 45.5 }],
    // Fonte: contagens do Orange (Pivot) sobre os 236.636 registros.
    raca: [
        { nome: "Parda", valor: 45.31 },
        { nome: "Branca", valor: 39.92 },
        { nome: "Preta", valor: 12.99 },
        { nome: "Amarela", valor: 1.69 },
        { nome: "Indígena", valor: 0.08 },
        { nome: "Não informada", valor: 0.01 }
    ]
};

const graficoPerfil = document.getElementById("graficoPerfil");
if (graficoPerfil) {
    function criarGrupoGrafico(titulo, dados) {
        const grupo = document.createElement("div");
        grupo.className = "grafico-grupo";
        const tituloGrupo = document.createElement("h4");
        tituloGrupo.textContent = titulo;
        grupo.appendChild(tituloGrupo);

        dados.forEach(item => {
            const linha = document.createElement("div");
            linha.className = "barra-linha";
            const nome = document.createElement("span");
            nome.className = "barra-nome";
            nome.textContent = item.nome;
            const area = document.createElement("div");
            area.className = "barra-area";
            const barra = document.createElement("div");
            barra.className = "barra-valor";
            barra.style.width = `${item.valor}%`;
            const percentual = document.createElement("span");
            percentual.className = "barra-percentual";
            percentual.textContent = `${item.valor.toLocaleString("pt-BR")}%`;
            area.appendChild(barra);
            linha.append(nome, area, percentual);
            grupo.appendChild(linha);
        });
        return grupo;
    }
    graficoPerfil.append(criarGrupoGrafico("Sexo", dadosPerfil.sexo));
    if (dadosPerfil.raca.length > 0) {
        graficoPerfil.append(criarGrupoGrafico("Raça/Cor", dadosPerfil.raca));
    }
}

/* ==========================================================
   EXIBIÇÃO DE ESTADOS DA INTERFACE
   ========================================================== */
function mostrarCarregamento() {
    aiResult.innerHTML = `<div class="loading"><div class="spinner"></div><span>Enviando parâmetros e aguardando análise...</span></div>`;
}

function mostrarResultado(resultado) {
    const indicadores = resultado.indicadores || [];
    aiResult.innerHTML = `
        <div class="result-content">
            <h3>${escapeHTML(resultado.titulo)}</h3>
            <div class="result-summary">${escapeHTML(resultado.resumo)}</div>
            <div class="result-grid">${indicadores.map(item => `
                <div class="result-box"><strong>${escapeHTML(item.valor)}</strong><span>${escapeHTML(item.legenda)}</span></div>
            `).join("")}</div>
            <p class="result-observation"><strong>Observação:</strong> ${escapeHTML(resultado.observacao)}</p>
        </div>`;
    document.getElementById("ia-results").scrollIntoView({ behavior: "smooth", block: "start" });
}

function mostrarErro(mensagem) {
    aiResult.innerHTML = `<div class="result-empty"><div class="result-icon">!</div><h3>Não foi possível realizar a análise</h3><p>${escapeHTML(mensagem)}</p></div>`;
}

function escapeHTML(texto) {
    return String(texto).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
