# Le partite registrate di "Drop the silence" (link #registra, Luca, 1 gen 2027): legge SOLO l'account di DRP e SOLO la registrazione del gioco (voce gr di memoria.p).
# Si lancia a mano: Actions > "DRP manda gli avvisi" con "gioco". Il registro di GitHub è pubblico: esce cifrata, la apre solo chi ha la chiave del progetto.
import base64, json, os

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from avvisi import CAPO, Dati

CHIAVE = b"""-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqUIa5sg7479ixLtCRrkp
Ww+eVDQZFgdZ/SuxRYiQV+ypQGr4vEcnnFGIi4ndbG9hD3HFmvMW9v6saP9BhNG3
ZYqiIVY7vE/zWJcpvrjxeQtvRzy+P8q6HzjhG7XUS8ONAF880ebHTE33rTWg6iMb
ddDQqDztdy8tbumFOgjV9iSRS27n08ZQxO/ouf1HQfeg1LtrNzfH2BDZHM2jKcys
2fKDYb2thS5+LnhvqlxSAhfcoJcfmcNcKwyRHfXUSsfWXwG29eomiUCx9xySkH0G
CTsj6SsR8RJJKd4hz3RS6KNFnUy3DX3YM5i2sz9ELqjx2+h3LyXWdTVz9qIlpdE1
OwIDAQAB
-----END PUBLIC KEY-----
"""


def cifra(t):
    k, n = AESGCM.generate_key(bit_length=256), os.urandom(12)
    c = serialization.load_pem_public_key(CHIAVE).encrypt(k, padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None))
    return base64.b64encode(c + n + AESGCM(k).encrypt(n, t.encode(), None)).decode()


if __name__ == "__main__":
    x = Dati().molti(["memoria/" + CAPO], ["p"]).get("memoria/" + CAPO) or {}
    L = json.loads(x.get("p") or "{}").get("gr") or []
    print(len(L), "partite registrate")
    if L:
        print("PARTITA:" + cifra(json.dumps(L, ensure_ascii=False)))
