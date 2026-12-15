import sqlite3, json, os

db = r"C:\ProgramData\Epic\EpicGamesLauncher\VaultCache\FabLibrary\listings_v1.db"
c = sqlite3.connect(db)
tables = [r[0] for r in c.execute("select name from sqlite_master where type='table'")]
print("tables:", tables)
for t in tables:
    cols = [d[1] for d in c.execute(f"pragma table_info({t})")]
    print(f"\n[{t}] cols={cols}")
    rows = list(c.execute(f"select * from {t} limit 3"))
    for r in rows:
        print(" ", str(r)[:400])

cfg = r"C:\Users\18007\AppData\Local\FabPlugins\settings_v1.json"
print("\n=== settings keys ===")
d = json.load(open(cfg, encoding="utf-8"))
print(list(d.keys())[:40])
s = json.dumps(d, ensure_ascii=False)
for kw in ["vault", "Vault", "install", "Install", "path", "Path", "cache", "Cache"]:
    i = s.find(kw)
    if i > 0:
        print(f"\n--{kw}--", s[max(0, i - 120):i + 200])
