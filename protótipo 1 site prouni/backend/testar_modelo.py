"""
TESTE 1 - testa o modelo sozinho, sem servidor e sem site.
Uso (dentro da pasta backend):  python testar_modelo.py
"""
import json
import os
import warnings

import joblib
import pandas as pd

PASTA = os.path.dirname(os.path.abspath(__file__))

modelo = joblib.load(os.path.join(PASTA, "modelo_prouni.pkl"))
print("Modelo carregado com sucesso.")
print("Classes do modelo:", [str(c) for c in modelo.classes_])
print()

perfis = {
    "Perfil 1 (EAD, Administração, PE)": {
        "MODALIDADE_ENSINO_BOLSA": "EAD",
        "NOME_CURSO_BOLSA": "Administração",
        "NOME_TURNO_CURSO_BOLSA": "Curso a distância",
        "SEXO_BENEFICIARIO_BOLSA": "F",
        "RACA_BENEFICIARIO_BOLSA": "Parda",
        "BENEFICIARIO_DEFICIENTE_FISICO": "N",
        "SIGLA_UF_BENEFICIARIO_BOLSA": "PE",
    },
    "Perfil 2 (Presencial, Direito, noturno, SP)": {
        "MODALIDADE_ENSINO_BOLSA": "Presencial",
        "NOME_CURSO_BOLSA": "Direito",
        "NOME_TURNO_CURSO_BOLSA": "Noturno",
        "SEXO_BENEFICIARIO_BOLSA": "M",
        "RACA_BENEFICIARIO_BOLSA": "Branca",
        "BENEFICIARIO_DEFICIENTE_FISICO": "N",
        "SIGLA_UF_BENEFICIARIO_BOLSA": "SP",
    },
    "Perfil 3 (Presencial, Medicina, integral, BA)": {
        "MODALIDADE_ENSINO_BOLSA": "Presencial",
        "NOME_CURSO_BOLSA": "Medicina",
        "NOME_TURNO_CURSO_BOLSA": "Integral",
        "SEXO_BENEFICIARIO_BOLSA": "F",
        "RACA_BENEFICIARIO_BOLSA": "Preta",
        "BENEFICIARIO_DEFICIENTE_FISICO": "S",
        "SIGLA_UF_BENEFICIARIO_BOLSA": "BA",
    },
}

for nome, perfil in perfis.items():
    probs = modelo.predict_proba(pd.DataFrame([perfil]))[0]
    print(nome)
    for classe, p in zip(modelo.classes_, probs):
        print(f"   {classe}: {p * 100:.1f}%")
print()
print("Se apareceram as probabilidades acima, o modelo está funcionando.")
