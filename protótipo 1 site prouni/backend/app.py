"""
Back-end do projeto ProUni 2017 (Flask).
Recebe os 7 parâmetros do formulário, aplica o modelo e devolve as probabilidades.

Uso (dentro da pasta backend):  python app.py
Endereço da API:               http://127.0.0.1:5000/api/analisar-perfil
"""
import json
import os

import joblib
import pandas as pd
from flask import Flask, jsonify, request

PASTA = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)

# ---------------------------------------------------------------
# Carrega o modelo e as opções válidas uma única vez, ao iniciar
# ---------------------------------------------------------------
modelo = joblib.load(os.path.join(PASTA, "modelo_prouni.pkl"))
with open(os.path.join(PASTA, "opcoes.json"), encoding="utf-8") as f:
    OPCOES = json.load(f)
CAMPOS_MODELO = OPCOES["campos"]

# Nome do campo no JSON do front-end  ->  nome da coluna usada no treino
MAPA_CAMPOS = {
    "modalidadeEnsino": "MODALIDADE_ENSINO_BOLSA",
    "nomeCurso": "NOME_CURSO_BOLSA",
    "turnoCurso": "NOME_TURNO_CURSO_BOLSA",
    "sexoBeneficiario": "SEXO_BENEFICIARIO_BOLSA",
    "racaCorBeneficiario": "RACA_BENEFICIARIO_BOLSA",
    "beneficiarioDeficienciaFisica": "BENEFICIARIO_DEFICIENTE_FISICO",
    "ufBeneficiario": "SIGLA_UF_BENEFICIARIO_BOLSA",
}
TURNO_EAD = "Curso a distância"


# ---------------------------------------------------------------
# CORS: permite que o site (outra origem) chame esta API
# ---------------------------------------------------------------
@app.after_request
def liberar_cors(resposta):
    resposta.headers["Access-Control-Allow-Origin"] = "*"
    resposta.headers["Access-Control-Allow-Headers"] = "Content-Type"
    resposta.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return resposta


def fmt_pct(valor):
    """62.3 -> '62,3%'"""
    return f"{valor:.1f}".replace(".", ",") + "%"


def nome_amigavel(classe):
    return "bolsa integral (100%)" if "INTEGRAL" in classe else "bolsa parcial (50%)"


# ---------------------------------------------------------------
# Rotas
# ---------------------------------------------------------------
@app.get("/")
@app.get("/api/saude")
def saude():
    return jsonify({"status": "ok", "classes": [str(c) for c in modelo.classes_]})


@app.get("/api/opcoes")
def opcoes():
    return jsonify(OPCOES)


@app.route("/api/analisar-perfil", methods=["POST", "OPTIONS"])
def analisar_perfil():
    if request.method == "OPTIONS":
        return ("", 204)

    dados = request.get_json(silent=True)
    if not isinstance(dados, dict):
        return jsonify({"erro": "Envie um JSON com os 7 parâmetros do perfil."}), 400

    # 1) Todos os campos precisam vir preenchidos
    linha, faltando = {}, []
    for chave_json, coluna in MAPA_CAMPOS.items():
        valor = dados.get(chave_json)
        if valor is None or str(valor).strip() == "":
            faltando.append(CAMPOS_MODELO[coluna]["rotulo"])
        else:
            linha[coluna] = str(valor).strip()
    if faltando:
        return jsonify({"erro": "Campos obrigatórios não preenchidos: " + ", ".join(faltando) + "."}), 400

    # 2) Os valores precisam existir na base de treino
    invalidos = [
        CAMPOS_MODELO[col]["rotulo"]
        for col, valor in linha.items()
        if valor not in CAMPOS_MODELO[col]["opcoes"]
    ]
    if invalidos:
        return jsonify({"erro": "Valor inválido em: " + ", ".join(invalidos) + "."}), 400

    # 3) Modalidade e turno precisam ser coerentes (EAD <-> "Curso a distância")
    eh_ead = linha["MODALIDADE_ENSINO_BOLSA"] == "EAD"
    turno_ead = linha["NOME_TURNO_CURSO_BOLSA"] == TURNO_EAD
    if eh_ead != turno_ead:
        return jsonify({"erro": 'Combinação inválida: o turno "Curso a distância" só existe na modalidade EAD.'}), 400

    # 4) Previsão
    quadro = pd.DataFrame([linha])
    probs = modelo.predict_proba(quadro)[0]
    classes = [str(c) for c in modelo.classes_]
    pcts = {c: round(float(p) * 100, 1) for c, p in zip(classes, probs)}
    classe_prevista = max(pcts, key=pcts.get)

    indicadores = [
        {"valor": fmt_pct(pcts[c]), "legenda": "Probabilidade de " + nome_amigavel(c)}
        for c in classes
    ]
    indicadores.append({"valor": "2017", "legenda": "Ano da base de treino"})

    return jsonify({
        "titulo": "Resultado da análise",
        "predicao": classe_prevista,
        "probabilidades": pcts,
        "resumo": (
            f"Para o perfil informado, o modelo indica maior probabilidade de "
            f"{nome_amigavel(classe_prevista)}: {fmt_pct(pcts[classe_prevista])}."
        ),
        "indicadores": indicadores,
        "observacao": (
            "Estimativa estatística baseada em beneficiários do Prouni 2017. O modelo acerta "
            "cerca de 70% dos casos e identifica menos da metade das bolsas parciais. Ele não "
            "verifica elegibilidade nem a chance de aprovação no programa."
        ),
    })


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
