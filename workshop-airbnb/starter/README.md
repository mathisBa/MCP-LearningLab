# Airbnb MCP Starter

Version de depart pour le workshop.

## Ce qui est deja fourni

- separation entre `server` et `data`
- `server.registerTool(...)`
- une `resource` liee a la recherche Airbnb
- un `prompt` lie a la recherche Airbnb
- un tool `airbnb_search`
- la fonction `getAirbnbListingDetails(...)` deja prete dans `src/data/airbnb-details.js`

## Travail des apprenants

Ajouter un deuxieme tool :

- `airbnb_listing_details`

L'idee est de conserver la meme structure :

- logique de scrape dans `src/data/`
- declaration MCP dans `src/server.js`

## Bonus suggere

Si vous terminez vite, vous pouvez aussi ajouter :

- une `resource` dynamique pour le detail d'une annonce
- un `prompt` pour comparer plusieurs logements

## Tache bonus avancee

Vous pouvez aussi enrichir `Gemini CLI` avec un second MCP lie au voyage.

Exemples :

- activites
- hotels
- vols
- agenda de voyage

Catalogue :

- `https://mcpservers.org/`

### Vigilance securite

Avant d'ajouter un MCP tiers :

- lisez sa documentation
- identifiez le depot source
- verifiez s'il est officiel ou au moins clairement maintenu
- regardez s'il demande des tokens, des secrets ou des droits d'ecriture
- preferez un MCP a faible privilege et simple a auditer

Pour ce workshop, le bon reflexe est :

- **lecture avant installation**
- **comprehension avant connexion**

## Installation

```bash
npm install
```

## Lancement

```bash
npm run server
```

## Lancement en mode debug

```bash
node src/server.js --debug
```

## Avec Gemini CLI

Depuis ce dossier :

```bash
gemini
```

Puis dans Gemini CLI :

- `/mcp` pour verifier que le serveur `airbnb` est bien detecte
- `/tools` pour verifier que `airbnb_search` est visible

Exemple de prompt :

```text
Cherche des logements Airbnb a Marseille du 18 mai 2026 au 21 mai 2026 pour 2 adultes.
```

## Avec MCP Inspector

Depuis ce dossier :

```bash
npx @modelcontextprotocol/inspector
```

Puis dans l'interface :

- choisir `Stdio`
- `Command` : `node`
- `Arguments` : `src/server.js --debug`

Vous pourrez ensuite :

- verifier les `resources`
- verifier les `prompts`
- verifier les `tools`
- tester `airbnb_search`

## En ignorant robots.txt

```bash
node src/server.js --ignore-robots-txt
```
