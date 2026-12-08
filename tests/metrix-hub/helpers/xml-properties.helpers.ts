import { APIRequestContext } from "@playwright/test";
import { Parser, parseStringPromise, processors } from "xml2js";
import { DriverXmlResponse } from "../types/driverXmlResponse";

const API_URL = `${process.env.API_URL}/api`;
const IGNORED_DRIVERS = new Set(["EXPRESSION_BUILDER", "INTERNAL_DRIVER"]);
const xmlParser = new Parser({
    explicitArray: false,
    mergeAttrs: true,
    trim: true,
    valueProcessors: [processors.parseNumbers, processors.parseBooleans],
});

type DriverProperty = {
    $: {
        Name: string;
        Value?: string;
    };
};

type DriverGroup = {
    Property?: DriverProperty[];
};

type DriverSection = {
    Group?: DriverGroup[];
};

type DriverTemplateResponse = {
    DriverSection?: DriverSection;
};

export type DriverXmlFetcher<T = DriverXmlResponse> = (
    request: APIRequestContext,
    driverName: string,
    token: string,
) => Promise<T>;

export async function getDrivers(
    request: APIRequestContext,
    token: string,
): Promise<string[]> {
    const response = await request.get(`${API_URL}/drivers`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    if (!response.ok()) {
        throw new Error(
            `Failed to get drivers: ${response.status()} ${response.statusText()}`,
        );
    }

    const drivers: string[] = await response.json();

    return drivers.filter((driver) => !IGNORED_DRIVERS.has(driver));
}

export async function getTestProperties(
    request: APIRequestContext,
    driver: string,
    token: string,
): Promise<Record<string, string>> {
    const response = await request.get(
        `${API_URL}/connections/driver-template/${encodeURIComponent(driver)}`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        },
    );

    if (!response.ok()) {
        throw new Error(
            `Failed to get test properties for ${driver}: ${response.status()} ${response.statusText()}`,
        );
    }

    const xml = await response.text();
    const result = (await parseStringPromise(xml)) as DriverTemplateResponse;
    const properties: DriverProperty[] =
        result.DriverSection?.Group?.flatMap((group) => group.Property ?? []) ??
        [];

    return Object.fromEntries(
        properties.map(({ $: { Name, Value } }) => [Name, Value ?? ""]),
    );
}

export async function parseXmlStringToJson<T = Record<string, unknown>>(
    xmlString: string,
): Promise<T> {
    const result = await xmlParser.parseStringPromise(xmlString);
    return result as T;
}

const createDriverXmlFetcher =
    (endpointPath: string): DriverXmlFetcher<DriverXmlResponse> =>
    async (request, driverName, token) => {
        const normalizedDriver = encodeURIComponent(
            driverName.trim().toLowerCase(),
        );
        const url = `${API_URL}/${endpointPath}/${normalizedDriver}`;
        const response = await request.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!response.ok()) {
            throw new Error(
                `Failed to fetch XML for driver "${driverName}" from "${url}" (${response.status()} ${response.statusText()})`,
            );
        }

        const xmlText = await response.text();
        return parseXmlStringToJson<DriverXmlResponse>(xmlText);
    };

export const fetchInstanceXmlAsJson = createDriverXmlFetcher(
    "connections/driver-template",
);

export const fetchDriverXmlAsJson = createDriverXmlFetcher(
    "variable-xml/drivers",
);

export async function fetchAllDriverSchemas<T = DriverXmlFetcher>(
    request: APIRequestContext,
    token: string,
    fetcherFunction: DriverXmlFetcher<T> = fetchDriverXmlAsJson as DriverXmlFetcher<T>,
    driverNames?: string[],
): Promise<T[]> {
    const drivers = driverNames ?? (await getDrivers(request, token));

    return Promise.all(
        drivers.map((driverName) =>
            fetcherFunction(request, driverName, token),
        ),
    );
}
