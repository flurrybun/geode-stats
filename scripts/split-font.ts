import path from "path";
import sharp from "sharp";
import type { CharacterMap, FontData, Kerning } from "../src/font-data";
import fs from "node:fs/promises";

const fontsDir = path.join("scripts", "fonts");

async function main() {
	const files = (await fs.readdir(fontsDir)).filter((file) => file.endsWith(".fnt"));

	if (files.length === 0) {
		console.error(`no .fnt files found in "${fontsDir}"`);
		process.exit(1);
	}

	const fonts: Record<string, FontData> = {};

	for (const file of files) {
		const name = file.replace(".fnt", "").replace("-uhd", "");
		fonts[name] = await buildFont(name, file);
	}

	await fs.writeFile(path.join("public", "font.json"), JSON.stringify(fonts));
}

async function buildFont(name: string, fntFile: string): Promise<FontData> {
	const fnt = await fs.readFile(path.join(fontsDir, fntFile), "utf-8");
	const { characters, kerning } = parseFnt(fnt);

	const atlas = await sharp(path.join(fontsDir, fntFile.replace(".fnt", ".png")))
		.raw()
		.toBuffer({ resolveWithObject: true });

	const glyphTasks = Object.entries(characters)
		.map(([character, info]) => {
			if (!info) return undefined;
			if (info.width <= 0 || info.height <= 0) return undefined;

			return sharp(atlas.data, {
				raw: {
					width: atlas.info.width,
					height: atlas.info.height,
					channels: atlas.info.channels
				}
			})
				.extract({
					left: info.x,
					top: info.y,
					width: info.width,
					height: info.height
				})
				.webp()
				.toBuffer()
				.then((buffer) => [String(info.id), buffer.toString("base64")]);
		})
		.filter((task) => task !== undefined);

	return {
		name,
		characters,
		kerning,
		glyphs: Object.fromEntries(await Promise.all(glyphTasks))
	};
}

function parseFnt(fnt: string) {
	const lines = fnt.split("\n");
	const characterMap: CharacterMap = {};
	const kerningPairs: Kerning[] = [];

	lines.forEach((line) => {
		if (line.startsWith("char ") && line.includes("letter=")) {
			const character = parseCharacterLine(line);
			characterMap[character.key] = character.value;
		} else if (line.startsWith("kerning ")) {
			const kerning = parseKerningLine(line);
			kerningPairs.push(kerning);
		}
	});

	return { characters: characterMap, kerning: kerningPairs };
}

function parseCharacterLine(line: string) {
	const params = parsePairs(line);

	return {
		key: params["letter"][1],
		value: {
			id: Number(params["id"]),
			x: Number(params["x"]),
			y: Number(params["y"]),
			width: Number(params["width"]),
			height: Number(params["height"]),
			xoffset: Number(params["xoffset"]),
			yoffset: Number(params["yoffset"]),
			xadvance: Number(params["xadvance"])
		}
	};
}

function parseKerningLine(line: string) {
	const params = parsePairs(line);

	return {
		first: Number(params["first"]),
		second: Number(params["second"]),
		amount: Number(params["amount"])
	};
}

function parsePairs(line: string) {
	const params = line.trim().split(/\s+/);

	return params.reduce<Record<string, string>>((acc, paramString) => {
		const idx = paramString.indexOf("=");
		if (idx === -1) return acc;

		const key = paramString.slice(0, idx);
		const value = paramString.slice(idx + 1);
		acc[key] = value;

		return acc;
	}, {});
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
