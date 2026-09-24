/* ==========================================================
   CONFIGURAÇÃO DA IA
   ========================================================== */

/*
 * LOCAL DA IA
 *
 * Coloque aqui a chave/API da IA quando conectar o projeto.
 *
 * IMPORTANTE:
 * Em um projeto real, NÃO é recomendado deixar uma chave secreta
 * diretamente no JavaScript do navegador. O ideal é chamar um
 * backend e guardar a chave no servidor/variável de ambiente.
 *
 * Para testar a interface agora, deixe USE_DEMO = true.
 */

const LOCAL_DA_IA = "COLOQUE_A_CHAVE_API_DA_IA_AQUI";
const URL_DA_IA = "COLOQUE_A_URL_DA_API_DA_IA_AQUI";
const USE_DEMO = true;


/* ==========================================================
   MENU RESPONSIVO
   ========================================================== */

const menuButton = document.getElementById("menuButton");
const mainNav = document.getElementById("mainNav");

menuButton.addEventListener("click", () => {
    mainNav.classList.toggle("open");
});

document.querySelectorAll(".main-nav a").forEach(link => {
    link.addEventListener("click", () => {
        mainNav.classList.remove("open");
    });
});


/* ==========================================================
   FORMULÁRIO DE CONSULTA
   ========================================================== */

const searchForm = document.getElementById("searchForm");

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const curso = document.getElementById("curso").value;
    const instituicao = document.getElementById("instituicao").value;
    const municipio = document.getElementById("municipio").value;

    const mensagem = [
        curso ? `Curso: ${curso}` : "Curso: todos",
        instituicao ? `Instituição: ${instituicao}` : "Instituição: todas",
        municipio ? `Município: ${municipio}` : "Município: todos"
    ].join(" | ");

    alert(
        `Consulta realizada!\n\n${mensagem}\n\n` +
        `Esta área poderá ser ligada diretamente à base de dados do Prouni.`
    );
});


/* ==========================================================
   IA — BUSCA E RESULTADOS
   ========================================================== */

const aiButton = document.getElementById("aiButton");
const aiResult = document.getElementById("aiResult");

aiButton.addEventListener("click", async () => {

    const parametros = obterParametros();

    if (
        !parametros.tipoBolsa &&
        !parametros.sexo &&
        !parametros.regiao &&
        !parametros.curso
    ) {
        mostrarErro(
            "Selecione ou informe pelo menos um parâmetro para realizar a análise."
        );

        return;
    }

    mostrarCarregamento();

    try {

        let resultado;

        if (USE_DEMO) {
            resultado = await gerarResultadoDemonstracao(parametros);
        } else {
            resultado = await consultarIA(parametros);
        }

        mostrarResultado(resultado, parametros);

    } catch (error) {

        console.error(error);

        mostrarErro(
            "Não foi possível gerar a análise. " +
            "Verifique a configuração da API da IA."
        );
    }
});


/* ==========================================================
   PEGAR OS PARÂMETROS INFORMADOS PELO USUÁRIO
   ========================================================== */

function obterParametros() {

    return {

        tipoBolsa:
            document.getElementById("iaTipoBolsa").value,

        sexo:
            document.getElementById("iaSexo").value,

        regiao:
            document.getElementById("iaRegiao").value,

        curso:
            document.getElementById("iaCurso").value.trim()
    };
}


/* ==========================================================
   MODO DEMONSTRAÇÃO
   ========================================================== */

/*
 * Essa função permite testar a plataforma sem ter uma IA
 * conectada ainda.
 */

function gerarResultadoDemonstracao(parametros) {

    return new Promise(resolve => {

        setTimeout(() => {

            let descricao =
                "A análise foi gerada considerando os filtros selecionados.";

            if (parametros.curso) {

                descricao +=
                    ` O curso informado foi "${parametros.curso}".`;
            }

            if (parametros.regiao !== "todas") {

                descricao +=
                    ` A região selecionada foi ` +
                    `${formatarTexto(parametros.regiao)}.`;
            }

            if (parametros.tipoBolsa !== "todos") {

                descricao +=
                    ` O tipo de bolsa analisado foi ` +
                    `${formatarTexto(parametros.tipoBolsa)}.`;
            }

            resolve({

                titulo: "Resultado da análise",

                resumo: descricao,

                indicadores: [

                    {
                        valor: "100%",
                        legenda: "Variável-alvo: tipo de bolsa"
                    },

                    {
                        valor: "15",
                        legenda: "Variáveis disponíveis na base"
                    },

                    {
                        valor: "236.636",
                        legenda: "Registros analisados"
                    }

                ],

                observacao:
                    "Este resultado é demonstrativo. " +
                    "Quando a API da IA e a base de dados forem conectadas, " +
                    "os valores e interpretações serão calculados " +
                    "dinamicamente a partir dos dados reais."

            });

        }, 1200);

    });
}
/*
===========================
fazendo fráfico funncional
===========================
*/

const dadosPerfil = {
    sexo: [
        {
            nome: "Feminino",
            valor: 60
        },
        {
            nome: "Masculino",
            valor: 40
        }
    ],

    raca: [
        {
            nome: "Parda",
            valor: 15.5
        },
        {
            nome: "Branca",
            valor: 34.9
        },
        {
            nome: "Preta",
            valor: 13.5
        },
        {
            nome: "Amarela",
            valor: 2.4
        },
        {
            nome: "Indígena",
            valor: 0.1
        }
    ]
};
{
    const graficoPerfil = document.getElementById("graficoPerfil");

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
        barra.style.width = item.valor + "%";

        const valor = document.createElement("span");
        valor.className = "barra-percentual";
        valor.textContent = item.valor + "%";

        area.appendChild(barra);

        linha.appendChild(nome);
        linha.appendChild(area);
        linha.appendChild(valor);

        grupo.appendChild(linha);
    });

    return grupo;
}

graficoPerfil.appendChild(
    criarGrupoGrafico("Sexo", dadosPerfil.sexo)
);

graficoPerfil.appendChild(
    criarGrupoGrafico("Raça/Cor", dadosPerfil.raca)
);
}
/* ==========================================================
   CONEXÃO COM A API DA IA
   ========================================================== */

async function consultarIA(parametros) {

    if (
        LOCAL_DA_IA ===
        "COLOQUE_A_CHAVE_API_DA_IA_AQUI"
    ) {

        throw new Error(
            "A chave da IA ainda não foi configurada."
        );
    }


    if (
        URL_DA_IA ===
        "COLOQUE_A_URL_DA_API_DA_IA_AQUI"
    ) {

        throw new Error(
            "A URL da API ainda não foi configurada."
        );
    }


    /*
     * PROMPT ENVIADO PARA A IA
     */

    const prompt = `

Você é um analista de dados especializado no Prouni.

Analise os dados do Prouni de 2017 considerando:

- Tipo de bolsa: ${parametros.tipoBolsa}
- Sexo: ${parametros.sexo}
- Região: ${parametros.regiao}
- Curso: ${parametros.curso || "não informado"}

A variável-alvo é TIPO_BOLSA.

Explique os possíveis padrões encontrados
de forma objetiva.

Não invente números que não estejam presentes nos dados.

`;


    /*
     * REQUISIÇÃO PARA A API
     */

    const response = await fetch(
        URL_DA_IA,
        {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json",

                "Authorization":
                    `Bearer ${LOCAL_DA_IA}`
            },

            body: JSON.stringify({

                messages: [

                    {
                        role: "user",
                        content: prompt
                    }

                ]

            })

        }
    );


    /*
     * VERIFICAR SE A API RESPONDEU CORRETAMENTE
     */

    if (!response.ok) {

        throw new Error(
            `Erro da API: ${response.status}`
        );
    }


    /*
     * TRANSFORMAR A RESPOSTA DA API EM JSON
     */

    const data = await response.json();


    /*
     * PEGAR O TEXTO GERADO PELA IA
     *
     * Esse formato pode precisar ser alterado
     * dependendo da API escolhida.
     */

    const texto =
        data?.choices?.[0]?.message?.content;


    if (!texto) {

        throw new Error(
            "A API não retornou um texto de análise."
        );
    }


    /*
     * RETORNAR O RESULTADO PARA A INTERFACE
     */

    return {

        titulo:
            "Resultado da análise da IA",

        resumo:
            texto,

        indicadores: [

            {
                valor: "IA",
                legenda: "Análise gerada"
            },

            {
                valor: "2017",
                legenda: "Ano da base"
            },

            {
                valor: "TIPO_BOLSA",
                legenda: "Variável-alvo"
            }

        ],

        observacao:
            "Resultado obtido por meio da API de " +
            "inteligência artificial configurada no projeto."

    };
}


/* ==========================================================
   MOSTRAR CARREGAMENTO
   ========================================================== */

function mostrarCarregamento() {

    aiResult.innerHTML = `

        <div class="loading">

            <div class="spinner"></div>

            <span>
                Analisando os parâmetros...
            </span>

        </div>

    `;
}


/* ==========================================================
   MOSTRAR RESULTADO DA IA
   ========================================================== */

function mostrarResultado(resultado, parametros) {

    const indicadores =
        resultado.indicadores || [];


    aiResult.innerHTML = `

        <div class="result-content">

            <h3>
                ${escapeHTML(resultado.titulo)}
            </h3>


            <div class="result-summary">

                ${escapeHTML(resultado.resumo)}

            </div>


            <div class="result-grid">

                ${indicadores.map(item => `

                    <div class="result-box">

                        <strong>
                            ${escapeHTML(item.valor)}
                        </strong>

                        <span>
                            ${escapeHTML(item.legenda)}
                        </span>

                    </div>

                `).join("")}

            </div>


            <p class="result-observation">

                <strong>Observação:</strong>

                ${escapeHTML(resultado.observacao)}

            </p>

        </div>

    `;


    /*
     * Levar o usuário automaticamente
     * para a área do resultado.
     */

    document
        .getElementById("ia-results")
        .scrollIntoView({

            behavior: "smooth",

            block: "start"

        });
}


/* ==========================================================
   MOSTRAR ERRO
   ========================================================== */

function mostrarErro(mensagem) {

    aiResult.innerHTML = `

        <div class="result-empty">

            <div class="result-icon">
                !
            </div>

            <h3>
                Não foi possível realizar a análise
            </h3>

            <p>
                ${escapeHTML(mensagem)}
            </p>

        </div>

    `;
}


/* ==========================================================
   FORMATAR TEXTOS
   ========================================================== */

function formatarTexto(texto) {

    const mapa = {

        integral:
            "bolsa integral",

        parcial:
            "bolsa parcial",

        feminino:
            "sexo feminino",

        masculino:
            "sexo masculino",

        norte:
            "Norte",

        nordeste:
            "Nordeste",

        "centro-oeste":
            "Centro-Oeste",

        sudeste:
            "Sudeste",

        sul:
            "Sul"

    };


    return mapa[texto] || texto;
}


/* ==========================================================
   SEGURANÇA
   ========================================================== */

/*
 * Impede que conteúdo retornado pela IA seja interpretado
 * como código HTML.
 */

function escapeHTML(texto) {

    return String(texto)

        .replaceAll("&", "&amp;")

        .replaceAll("<", "&lt;")

        .replaceAll(">", "&gt;")

        .replaceAll('"', "&quot;")

        .replaceAll("'", "&#039;");
}