import path from "path";
import sharp from "sharp";
import { bigFontData, FontData, getFontData, goldFontData } from "../src/font-data";
import fs from "node:fs/promises";

splitFont(bigFontData);
splitFont(goldFontData);

async function splitFont(font: FontData) {
	const image = sharp(path.join("scripts", "fonts", `${font.name}-uhd.png`));

	const outputDir = path.join("public", font.name);
	await fs.mkdir(outputDir, { recursive: true });

	const tasks = Object.entries(font.characters)
		.map(([character, info]) => {
			if (!info) return undefined;

			const code = character.codePointAt(0);
			const outputPath = path.join(outputDir, `${code}.webp`);

			if (info.width <= 0 || info.height <= 0) return undefined;

			return image
				.clone()
				.extract({
					left: info.x,
					top: info.y,
					width: info.width,
					height: info.height
				})
				.webp()
				.toFile(outputPath);
		})
		.filter((task) => task !== undefined);

	Promise.all(tasks);
}
