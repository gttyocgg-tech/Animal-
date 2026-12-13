"""Troca as palavras que o Whisper ouviu errado pelas palavras do roteiro, mantendo os tempos.

O Whisper às vezes erra nomes ("Purussaurus" -> "puro sorus"). Como o roteiro é conhecido,
alinhamos as duas sequências e usamos o texto do roteiro com o tempo do áudio.

Uso:
  python whisper/alinhar_roteiro.py roteiro.txt palavras_whisper.json saida.json
"""
import difflib
import json
import re
import sys
import unicodedata


def norm(p):
    p = unicodedata.normalize("NFD", p.lower())
    p = "".join(c for c in p if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", p)


texto, wjson, saida = sys.argv[1:4]
roteiro = open(texto, encoding="utf-8").read().split()
ouvido = json.load(open(wjson, encoding="utf-8"))

a = [norm(w) for w in roteiro]
b = [norm(w["palavra"]) for w in ouvido]
res = [None] * len(roteiro)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1):
            w = ouvido[j1 + k]
            res[i1 + k] = (w["inicio"], w["fim"])
    elif j2 > j1:
        # bloco diferente: espalha o tempo do trecho ouvido pelas palavras do roteiro
        ini, fim = ouvido[j1]["inicio"], ouvido[j2 - 1]["fim"]
        n = i2 - i1
        for k in range(n):
            res[i1 + k] = (ini + (fim - ini) * k / n, ini + (fim - ini) * (k + 1) / n)

# palavras sem tempo (não ouvidas): encaixa entre vizinhas
for i, r in enumerate(res):
    if r is None:
        antes = next((res[j][1] for j in range(i - 1, -1, -1) if res[j]), 0.0)
        depois = next((res[j][0] for j in range(i + 1, len(res)) if res[j]), antes + 0.3)
        res[i] = (antes, depois)

out = [{"palavra": w, "inicio": round(r[0], 3), "fim": round(r[1], 3)} for w, r in zip(roteiro, res)]
json.dump(out, open(saida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "palavras ->", saida)
