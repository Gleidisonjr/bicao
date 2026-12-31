"""Abre o APK no emulador, percorre telas pelo texto e falha se o app cair."""
import os, re, subprocess, sys, time

PKG = "com.gleidisonjr.bicao"
os.makedirs("telas", exist_ok=True)
sh = lambda *a: subprocess.run(["adb", *a], capture_output=True, timeout=120)


def tree():
    sh("shell", "uiautomator", "dump", "/sdcard/ui.xml")
    return sh("shell", "cat", "/sdcard/ui.xml").stdout.decode("utf8", "ignore")


def find(label, tries=20):
    for _ in range(tries):
        for node in re.findall(r"<node[^>]*>", tree()):
            if re.search(r'(text|content-desc|hint)="[^"]*' + re.escape(label), node):
                x1, y1, x2, y2 = map(int, re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node).groups())
                if x2 > x1 and y2 > y1:
                    return (x1 + x2) // 2, (y1 + y2) // 2
        time.sleep(1.5)
    shot("erro")
    print(sh("logcat", "-d", "-t", "300", "*:E").stdout.decode("utf8", "ignore")[-6000:])
    sys.exit(f"não achei na tela: {label}")


def tap(label):
    x, y = find(label)
    sh("shell", "input", "tap", str(x), str(y))
    time.sleep(1.2)


def shot(name):
    open(f"telas/{name}.png", "wb").write(sh("exec-out", "screencap", "-p").stdout)


print(sh("install", "-r", "bicao.apk").stdout.decode())
sh("shell", "monkey", "-p", PKG, "-c", "android.intent.category.LAUNCHER", "1")
find("Bic", 40)
time.sleep(1)
shot("1-inicio")
english = "Play on this phone" in tree()
w = (lambda pt, en: en) if english else (lambda pt, en: pt)
tap(w("Jogar neste celular", "Play on this phone"))
for name in ("Ana", "Bia", "Caio"):
    tap(w("Nome do jogador", "Player name"))
    sh("shell", "input", "text", name)
    time.sleep(0.5)
    sh("shell", "input", "keyevent", "66")
    time.sleep(1)
    find(name)
sh("shell", "input", "keyevent", "111")
time.sleep(1)
shot("2-jogadores")


def convites():
    """Cada pessoa pega o celular, segura o convite e passa adiante."""
    for _ in range(3):
        tap(w("Sou eu, ", "me, "))
        x, y = find(w("Segure para abrir", "Hold to open"))
        p = subprocess.Popen(["adb", "shell", "input", "swipe", str(x), str(y), str(x), str(y), "2500"])
        time.sleep(1.5)
        shot("3-convite")
        p.wait()
        time.sleep(0.6)
        tap(w("Já vi", "Got it"))


tap(w("Começar", "Start"))
convites()
find(w("Ir para a vota", "Go to the vote"))
shot("4-conversa")

tap(w("Voltar", "Back"))
tap(w("Sair\"", "Leave\""))
tap(w("Desenho", "Drawing"))
tap(w("Começar", "Start"))
convites()
x, y = find(w("Um traço só", "One stroke only"))
larg = int(re.search(r"(\d+)x\d+", sh("shell", "wm", "size").stdout.decode()).group(1))
risco = [larg * 0.25, y + larg * 0.3, larg * 0.75, y + larg * 0.65]
sh("shell", "input", "swipe", *[str(int(v)) for v in risco], "600")
find(w("Valer este", "Keep this"))
shot("5-desenho")
tap(w("Valer este", "Keep this"))
find(w("Fino", "Thin"))

tap(w("Voltar", "Back"))
tap(w("Sair\"", "Leave\""))
tap(w("Voltar", "Back"))
tap(w("Jogar online", "Play online"))
tap(w("Como te chamam", "What people call you"))
sh("shell", "input", "text", "Ana")
tap(w("Criar sala", "Create a room"))
tap(w("Criar sala", "Create a room")) if w("Criar sala", "Create a room") in tree() else None
find(w("Código da sala", "Room code"), 25)
shot("6-sala-online")
if not sh("shell", "pidof", PKG).stdout.strip():
    sys.exit("o app caiu")
print("ok")
