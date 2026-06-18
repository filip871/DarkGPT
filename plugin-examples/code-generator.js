/**
 * Code Generator Plugin
 * Generuje szablon kodu na podstawie opisu
 */

async function execute(input) {
  if (!input || !input.trim()) {
    return 'Podaj opis funkcji/klasy do wygenerowania';
  }

  return `
// Wygenerowany kod:
// Opis: ${input}

// TODO: Tutaj będzie wygenerowany kod
function example() {
  console.log('Kod wygenerowany przez plugin Code Generator');
}

// Pamiętaj: To jest szablon. Dostosuj kod do swoich potrzeb!
`;
}
