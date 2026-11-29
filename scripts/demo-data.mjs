// Setzt die App auf den Stand für die Präsentation zurück und legt die Demo-Daten an.
// Aufruf aus dem Projektordner, während die App läuft:
//   node scripts/demo-data.mjs                         (Docker, http://localhost:8081)
//   node scripts/demo-data.mjs http://localhost:8080   (Backend aus IntelliJ)
// Achtung: löscht alle Rezepte, den Wochenplan, den Vorrat und die Einkaufsliste.

const base = (process.argv[2] ?? 'http://localhost:8081').replace(/\/$/, '');

async function call(method, path, body) {
    const response = await fetch(base + path, {
        method,
        headers: {'Content-Type': 'application/json'},
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    if (!response.ok) {
        throw new Error(`${method} ${path} antwortet mit ${response.status}: ${text.slice(0, 200)}`);
    }
    return text ? JSON.parse(text) : null;
}

// 1. Alles leeren
async function reset() {
    await call('DELETE', '/api/meal-plan');
    for (const recipe of await call('GET', '/api/recipes')) {
        await call('DELETE', `/api/recipes/${recipe.id}`);
    }
    for (const item of await call('GET', '/api/pantry')) {
        await call('DELETE', `/api/pantry/${item.id}`);
    }
    // Die Einkaufsliste hat keinen Endpunkt zum Leeren: alles abhaken, dann Erledigte löschen
    for (const item of await call('GET', '/api/shopping-list')) {
        await call('PATCH', `/api/shopping-list/items/${item.id}`, {checked: true});
    }
    await call('DELETE', '/api/shopping-list/checked-items');
}

// 2. Demo-Daten anlegen
async function seed() {
    // Aus TheMealDB gespeichert (werden dabei ins Deutsche übersetzt)
    const handi = await call('POST', '/api/recipes/from-external/52795');      // Hühnchen-Handi
    const tahini = await call('POST', '/api/recipes/from-external/52869');     // Tahini-Linsen
    const kuchen = await call('POST', '/api/recipes/from-external/52970');     // Tunesischer Orangenkuchen

    // Eigene Rezepte, Zutaten heißen wie in den übersetzten Rezepten (Zwiebel, Knoblauch, Olivenöl)
    const pfanne = await call('POST', '/api/recipes', {
        title: 'Gemüsepfanne mit Reis',
        category: 'Vegetarian',
        region: null,
        imageUrl: null,
        instructions: 'Reis nach Packungsanleitung kochen.\n'
            + 'Zwiebel und Knoblauch in Olivenöl glasig dünsten.\n'
            + 'Zucchini und Paprika in Würfel schneiden, dazugeben und etwa 8 Minuten braten.\n'
            + 'Mit Salz und Pfeffer abschmecken und mit dem Reis servieren.',
        ingredients: [
            {name: 'Zwiebel', measure: '1'},
            {name: 'Knoblauch', measure: '2 Zehen'},
            {name: 'Olivenöl', measure: '2 EL'},
            {name: 'Zucchini', measure: '1'},
            {name: 'Rote Paprika', measure: '1'},
            {name: 'Reis', measure: '200 g'},
        ],
    });
    const suppe = await call('POST', '/api/recipes', {
        title: 'Linsensuppe',
        category: 'Vegan',
        region: null,
        imageUrl: null,
        instructions: 'Zwiebel und Möhren klein schneiden und im Topf kurz anbraten.\n'
            + 'Linsen, Kreuzkümmel und Gemüsebrühe dazugeben.\n'
            + 'Alles etwa 20 Minuten köcheln lassen, bis die Linsen weich sind.\n'
            + 'Nach Belieben pürieren und abschmecken.',
        ingredients: [
            {name: 'Linsen', measure: '250 g'},
            {name: 'Zwiebel', measure: '1'},
            {name: 'Möhren', measure: '2'},
            {name: 'Kreuzkümmel', measure: '1 TL'},
            {name: 'Gemüsebrühe', measure: '1 l'},
        ],
    });

    await call('PATCH', `/api/recipes/${kuchen.id}/favorite`, {favorite: true});
    await call('PATCH', `/api/recipes/${pfanne.id}/favorite`, {favorite: true});

    for (const name of ['Olivenöl', 'Reis', 'Mehl', 'Eier', 'Salz']) {
        await call('POST', '/api/pantry', {name, measure: null});
    }

    const plan = [
        ['MONDAY', 'LUNCH', pfanne],
        ['MONDAY', 'DINNER', handi],
        ['WEDNESDAY', 'DINNER', tahini],
        ['THURSDAY', 'LUNCH', suppe],
        ['SATURDAY', 'LUNCH', pfanne],
        ['SUNDAY', 'LUNCH', kuchen],
    ];
    for (const [day, mealType, recipe] of plan) {
        await call('PUT', `/api/meal-plan/${day}/${mealType}`, {recipeId: recipe.id});
    }
}

try {
    console.log(`Demo-Daten für ${base}`);
    await reset();
    console.log('Alte Daten gelöscht.');
    await seed();
    const recipes = await call('GET', '/api/recipes');
    console.log('Fertig. Rezepte: ' + recipes.map((recipe) => recipe.title).join(', '));
} catch (error) {
    console.error('Abgebrochen: ' + error.message);
    console.error('Läuft die App? Bei Docker: docker compose up -d');
    process.exitCode = 1;
}
