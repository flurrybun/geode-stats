import { env } from "cloudflare:workers";
import { Buffer } from "node:buffer";
import { Character, FontData } from "./font-data";

const defTemplate = `
<image
	id="__ID__"
	width="__WIDTH__"
	height="__HEIGHT__"
	href="data:image/webp;base64,__BASE64__"
/>
`;

const filterTemplate = `
  <filter id="__ID__" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="__VALUES__" />
  </filter>
`;

interface Glyph {
	id: string;
	width: number;
	height: number;
	base64: string;
}

export type Color = [number, number, number];

export class FontDefs {
	private glyphs = new Map<string, Glyph>();
	private filters = new Map<string, string>();

	async register(char: string, character: Character, font: FontData): Promise<string> {
		const id = `${font.name}-${character.id}`;

		if (this.glyphs.has(id) || character.width <= 0 || character.height <= 0) return id;

		this.glyphs.set(id, {
			id,
			width: character.width,
			height: character.height,
			base64: await getGlyphBase64(char, font)
		});

		return id;
	}

	filter(color: Color): string {
		const id = `color-${color[0]}-${color[1]}-${color[2]}`;
		if (!this.filters.has(id)) this.filters.set(id, createColorFilter(id, color));
		return id;
	}

	svg(): string {
		const glyphs = [...this.glyphs.values()].map((glyph) =>
			defTemplate
				.replace("__ID__", glyph.id)
				.replace("__WIDTH__", String(glyph.width))
				.replace("__HEIGHT__", String(glyph.height))
				.replace("__BASE64__", glyph.base64)
		);

		if (glyphs.length === 0 && this.filters.size === 0) return "";

		return `<defs>\n${[...glyphs, ...this.filters.values()].join("\n")}\n</defs>`;
	}
}

function createColorFilter(id: string, color: Color): string {
	const [r, g, b] = color;
	const nr = (r / 255).toFixed(4);
	const ng = (g / 255).toFixed(4);
	const nb = (b / 255).toFixed(4);

	return filterTemplate
		.replace("__ID__", id)
		.replace("__VALUES__", `${nr} 0 0 0 0   0 ${ng} 0 0 0   0 0 ${nb} 0 0   0 0 0 1 0`);
}

async function getGlyphBase64(char: string, font: FontData): Promise<string> {
	const url = `http://assets/${font.name}/${char.codePointAt(0)}.webp`;

	const response = await env.ASSETS.fetch(new Request(url));
	if (!response.ok) {
		throw new Error(
			`failed to fetch image "${url}": ${response.status} ${response.statusText}`
		);
	}

	return Buffer.from(await response.arrayBuffer()).toString("base64");
}
