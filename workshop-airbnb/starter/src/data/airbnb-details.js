import * as cheerio from "cheerio";
import {
  BASE_URL,
  buildRobotsError,
  fetchWithUserAgent,
  isDebugEnabled,
  isPathAllowed
} from "./airbnb-client.js";
import {
  cleanObject,
  findFirstNestedMatch,
  flattenArraysInObject,
  pickBySchema
} from "../util.js";

const DETAIL_SECTION_SCHEMA = {
  LOCATION_DEFAULT: {
    lat: true,
    lng: true,
    subtitle: true,
    title: true
  },
  POLICIES_DEFAULT: {
    title: true,
    houseRulesSections: {
      title: true,
      items: {
        title: true
      }
    }
  },
  HIGHLIGHTS_DEFAULT: {
    highlights: {
      title: true
    }
  },
  DESCRIPTION_DEFAULT: {
    htmlDescription: {
      htmlText: true
    }
  },
  AMENITIES_DEFAULT: {
    title: true,
    seeAllAmenitiesGroups: {
      title: true,
      amenities: {
        title: true
      }
    }
  }
};

export function buildListingDetailsUrl(params) {
  const {
    id,
    checkin,
    checkout,
    adults = 1,
    children = 0,
    infants = 0,
    pets = 0
  } = params;

  const listingUrl = new URL(`${BASE_URL}/rooms/${id}`);

  if (checkin) {
    listingUrl.searchParams.append("check_in", checkin);
  }
  if (checkout) {
    listingUrl.searchParams.append("check_out", checkout);
  }

  const adultsInt = parseInt(adults.toString(), 10);
  const childrenInt = parseInt(children.toString(), 10);
  const infantsInt = parseInt(infants.toString(), 10);
  const petsInt = parseInt(pets.toString(), 10);

  if (adultsInt + childrenInt > 0) {
    listingUrl.searchParams.append("adults", adultsInt.toString());
    listingUrl.searchParams.append("children", childrenInt.toString());
    listingUrl.searchParams.append("infants", infantsInt.toString());
    listingUrl.searchParams.append("pets", petsInt.toString());
  }

  return listingUrl;
}

export async function getAirbnbListingDetails(params) {
  const { ignoreRobotsText = false } = params;
  const listingUrl = buildListingDetailsUrl(params);
  const path = listingUrl.pathname + listingUrl.search;

  if (!ignoreRobotsText && !isPathAllowed(path)) {
    return buildRobotsError(listingUrl.toString());
  }

  try {
    const response = await fetchWithUserAgent(listingUrl.toString());
    const html = await response.text();
    const $ = cheerio.load(html);
    const debug = {
      status: response.status,
      listingUrl: listingUrl.toString(),
      htmlLength: html.length,
      hasDeferredState: $("#data-deferred-state-0").length > 0,
      hasNiobeMinimalClientData: html.includes("niobeMinimalClientData")
    };

    if (isDebugEnabled()) {
      console.error("DEBUG airbnb_listing_details", debug);
    }

    const scriptElement = $("#data-deferred-state-0").first();
    if (!scriptElement.length) {
      throw new Error(
        `Impossible de trouver #data-deferred-state-0 dans la page detail Airbnb. ${JSON.stringify(debug)}`
      );
    }

    const rawScript = $(scriptElement).text();
    if (!rawScript) {
      throw new Error(
        `Le script #data-deferred-state-0 est vide sur la page detail Airbnb. ${JSON.stringify(debug)}`
      );
    }

    const parsedState = JSON.parse(rawScript);
    const sectionsContainer = findFirstNestedMatch(
      parsedState,
      (value) =>
        Array.isArray(value?.sections) &&
        value.sections.some((section) => typeof section?.sectionId === "string")
    );
    const sections = sectionsContainer?.sections;

    if (!Array.isArray(sections)) {
      throw new Error(
        `Structure Airbnb inattendue pour le detail d'annonce. ${JSON.stringify({
          ...debug,
          deferredStatePreviewKeys: Object.keys(parsedState).slice(0, 10)
        })}`
      );
    }

    sections.forEach((section) => cleanObject(section));

    const details = sections
      .filter((section) => Object.prototype.hasOwnProperty.call(DETAIL_SECTION_SCHEMA, section.sectionId))
      .map((section) => ({
        id: section.sectionId,
        ...flattenArraysInObject(
          pickBySchema(section.section, DETAIL_SECTION_SCHEMA[section.sectionId])
        )
      }));

    if (details.length === 0) {
      throw new Error(
        `La page detail Airbnb a ete parsee mais aucune section exploitable n'a ete trouvee. ${JSON.stringify(debug)}`
      );
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              debug,
              listingUrl: listingUrl.toString(),
              details
            },
            null,
            2
          )
        }
      ],
      isError: false
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              error: error instanceof Error ? error.message : String(error),
              listingUrl: listingUrl.toString()
            },
            null,
            2
          )
        }
      ],
      isError: true
    };
  }
}
