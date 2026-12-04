import { readFile } from "fs";
import { CharacterMap, FontData, Kerning } from "../src/font-data";

const fileName = process.argv[2];

if (!fileName) {
	console.error("error: provide a .fnt file as an argument");
	process.exit(1);
}

readFile(fileName, "utf-8", (err, data) => {
	if (err) {
		console.error(`error reading file ${fileName}:`, err);
		process.exit(1);
	}

	parseFnt(data);
});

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

	const font: FontData = {
		characters: characterMap,
		kerning: kerningPairs
	};

	console.log(JSON.stringify(font));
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

function parseKerningLine(line: string): Kerning {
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
