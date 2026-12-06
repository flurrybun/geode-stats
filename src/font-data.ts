import { env } from "cloudflare:workers";

export interface Character {
	id: number;
	x: number;
	y: number;
	width: number;
	height: number;
	xoffset: number;
	yoffset: number;
	xadvance: number;
}

export type CharacterMap = Partial<Record<string, Character>>;

export interface Kerning {
	first: number;
	second: number;
	amount: number;
}

export interface FontData {
	name: string;
	characters: CharacterMap;
	kerning: Kerning[];
	glyphs: Record<string, string>;
}

export type Fonts = Record<string, FontData>;

// fonts are static assets so they can be global to reduce resource fetches
let fonts: Promise<Fonts> | undefined;

export function getFonts(): Promise<Fonts> {
	if (fonts === undefined) {
		fonts = loadFonts();
	}
	return fonts;
}

async function loadFonts(): Promise<Fonts> {
	const url = "http://assets/font.json";

	const response = await env.ASSETS.fetch(new Request(url));
	if (!response.ok) {
		throw new Error(
			`failed to fetch fonts "${url}": ${response.status} ${response.statusText}`
		);
	}

	return (await response.json()) as Fonts;
}
