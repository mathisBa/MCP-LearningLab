import robotsParser from "robots-parser";

export const USER_AGENT =
  "ModelContextProtocol/1.0 (Autonomous; +https://github.com/modelcontextprotocol/servers)";
export const BASE_URL = "https://www.airbnb.fr";
export const ROBOTS_ERROR_MESSAGE =
  "Ce chemin est interdit par le robots.txt d'Airbnb pour ce User-Agent. Vous pouvez lancer le serveur avec '--ignore-robots-txt' si vous souhaitez ignorer cette contrainte.";

const args = process.argv.slice(2);
const ignoreRobotsTxtFromCli = args.includes("--ignore-robots-txt");
const debugFromCli = args.includes("--debug");

let robotsTxtContent = "";

export function shouldIgnoreRobotsTxt() {
  return ignoreRobotsTxtFromCli;
}

export function isDebugEnabled() {
  return debugFromCli;
}

export async function fetchWithUserAgent(url) {
  return fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.7"
    }
  });
}

export async function ensureRobotsTxtLoaded() {
  if (shouldIgnoreRobotsTxt() || robotsTxtContent) {
    return;
  }

  try {
    const response = await fetchWithUserAgent(`${BASE_URL}/robots.txt`);
    robotsTxtContent = await response.text();
  } catch (error) {
    console.error("Erreur lors de la recuperation du robots.txt :", error);
    robotsTxtContent = "";
  }
}

export function isPathAllowed(path) {
  if (shouldIgnoreRobotsTxt() || !robotsTxtContent) {
    return true;
  }

  const robots = robotsParser(path, robotsTxtContent);
  return robots.isAllowed(path, USER_AGENT);
}

export function buildRobotsError(url) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            error: ROBOTS_ERROR_MESSAGE,
            url
          },
          null,
          2
        )
      }
    ],
    isError: true
  };
}
