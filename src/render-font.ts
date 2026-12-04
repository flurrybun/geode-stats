import { FontData } from "./font-data";
import { FontDefs } from "./font-defs";
import { RenderResult } from "./node";

const useTemplate = `
<use href="#__ID__" x="__X_POS__" y="__Y_POS__" />
`;

export async function renderFont(
	str: string,
	font: FontData,
	defs: FontDefs
): Promise<RenderResult> {
	await Promise.all(
		[...new Set(str)].map(async (char) => {
			const character = font.characters[char];
			if (character) await defs.register(char, character, font);
		})
	);

	let minYOffset = Infinity;
	for (const char of new Set(str)) {
		const character = font.characters[char];
		if (character && character.width > 0 && character.height > 0) {
			minYOffset = Math.min(minYOffset, character.yoffset);
		}
	}
	if (minYOffset === Infinity) minYOffset = 0;

	const uses: string[] = [];
	let width = 0,
		height = 0,
		xPos = 0;

	for (let i = 0; i < str.length; i++) {
		const char = str[i];
		const nextChar = str.at(i + 1);

		const character = font.characters[char];
		if (!character) continue;

		const id = await defs.register(char, character, font);

		uses.push(
			useTemplate
				.replace("__ID__", id)
				.replace("__X_POS__", String(xPos))
				.replace("__Y_POS__", String(character.yoffset - minYOffset))
		);

		width = xPos + character.width;
		height = Math.max(height, character.height + character.yoffset - minYOffset);

		xPos += character.xadvance + getKernAmount(char, nextChar, font);
	}

	return { svg: uses.join("\n"), width, height };
}

function getKernAmount(char: string, nextChar: string | undefined, font: FontData) {
	if (nextChar === undefined) return 0;

	const kern = font.kerning.find(
		(kern) => kern.first === char.codePointAt(0) && kern.second === nextChar.codePointAt(0)
	);
	return kern ? kern.amount : 0;
}
