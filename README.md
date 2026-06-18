# DarkGPT

<div align="center">

**Lokalny asystent AI dla programistów - bez chmury, bez limitów** 🚀

![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Windows-0078d4)

[🌐 CzatGPT Plugin Store](./website/index.html) | [📖 Dokumentacja](#dokumentacja) | [🐛 Issues](https://github.com/DarkGPT/issues)

</div>

## 🎯 O projekcie

DarkGPT to lekka aplikacja desktopowa dla Windows z interfejsem przypominającym Cursor i integracją z lokalnym Ollama.

Nowa ikona projektu znajduje się w `assets/app-icon.svg`. Dodaj aktualny skrót z tej wersji, jeśli na pulpicie masz starszą ikonę.

**Dlaczego DarkGPT?**
- ✅ Całkowita prywatność - wszystko działa lokalnie
- ✅ Brak limitów zapytań
- ✅ Darmowa i open-source
- ✅ Szybkie odpowiedzi
- ✅ System wtyczek (plugins)

## 🚀 Szybki start

### Wymagania
- Windows 10+
- Node.js 16+
- [Ollama](https://ollama.ai) zainstalowana lokalnie

### Instalacja

```bash
# Klonuj repo
git clone https://github.com/DarkGPT/darkgpt.git
cd DarkGPT

# Instalacja zależności
npm install

# Uruchomienie
npm start
```

### Pakowanie aplikacji

```bash
npm run package-win
```

Gotowa aplikacja pojawi się w `dist/DarkGPT-win32-x64`

## 🔌 System Wtyczek

DarkGPT obsługuje zainstalowywanie, uruchamianie i zarządzanie wtyczkami. Na tę chwilę dostępna jest tylko jedna wtyczka: **Code**.

### Instalacja wtyczki

1. Przejdź do [CzatGPT Plugin Store](./website/index.html)
2. Skopiuj kod wtyczki
3. W DarkGPT → Sekcja **Wtyczki**
4. Wklej kod, wpisz nazwę i kliknij **Dodaj wtyczkę**
5. Wpisz dane wejściowe i kliknij **Uruchom**

### Tworzenie wtyczki

Utwórz plik `my-plugin.js` w `%USERPROFILE%/DarkGPT/plugins/`:

```javascript
/**
 * My Custom Plugin
 */
async function execute(input) {
  // Twoja logika tutaj
  return `Result: ${input}`;
}
```

### Jak działa plugin

- Każda wtyczka musi eksportować funkcję `execute(input)`
- Wtyczka jest zapisywana lokalnie w folderze `DarkGPT/plugins`
- Po dodaniu wtyczki możesz ją uruchamiać bezpośrednio z aplikacji

## 📖 Dokumentacja

### Struktura projektu

```
DarkGPT/
├── main.js              # Główny proces Electron
├── renderer.js          # Logika UI
├── renderer.html        # Interfejs
├── renderer.css         # Style
├── preload.js           # Bridge IPC
├── package.json         # Zależności
├── website/             # CzatGPT Plugin Store
└── plugin-examples/     # Przykładowe wtyczki
```

### Zmienne środowiskowe

- `OLLAMA_MODEL` - Domyślny model (default: `mistral-nemo:latest`)

```powershell
$env:OLLAMA_MODEL = "llama2"
npm start
```

## 🎨 Dostępne modele

Wymaga zainstalowanego Ollama:

```bash
ollama pull mistral-nemo
ollama pull llama2
ollama pull neural-chat
```

## 🤝 Tworzenie issues i PR

Zapraszamy do kontrybuowania!

1. Fork repo
2. Stwórz branch (`git checkout -b feature/AmazingFeature`)
3. Commituj zmiany (`git commit -m 'Add some AmazingFeature'`)
4. Pushuj do branch (`git push origin feature/AmazingFeature`)
5. Otwórz Pull Request

## 📄 Licencja

MIT License - zobacz [LICENSE](LICENSE)

## 🙋 FAQ

**P: Czy moje dane są bezpieczne?**  
O: Tak! Wszystko działa lokalnie na Twoim komputerze.

**P: Jakie są wymagania sprzętowe?**  
O: Zależy od wybranego modelu AI. Minimum 4GB RAM.

**P: Czy mogę używać inne modele Ollama?**  
O: Oczywiście! Wpisz nazwę modelu w ustawieniach.

---

**Stworzono z ❤️ dla programistów**
