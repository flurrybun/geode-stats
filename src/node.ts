// this may seem massively overengineered, but svg doesn't support layouts like flexbox
// so i had to build my own basic layout engine

import { env } from "cloudflare:workers";
import { Buffer } from "node:buffer";
import { FontData } from "./font-data";
import { Color, FontDefs } from "./font-defs";
import { renderFont } from "./render-font";

export interface RenderResult {
	svg: string;
	width: number;
	height: number;
}

type FlexAxis = "row" | "column";
type FlexAlignment = "start" | "center" | "end";

const baseTemplate = `
<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 __WIDTH__ __HEIGHT__"
	width="__WIDTH__"
	height="__HEIGHT__"
>
	__DEFS__
	__CONTENT__
</svg>
`;

abstract class Node {
	abstract render(defs: FontDefs): Promise<RenderResult>;

	async renderAsBase(): Promise<string> {
		const defs = new FontDefs();
		const res = await this.render(defs);

		return baseTemplate
			.replace("__DEFS__", defs.svg())
			.replace("__CONTENT__", String(res.svg))
			.replaceAll("__WIDTH__", String(res.width))
			.replaceAll("__HEIGHT__", String(res.height));
	}
}

class Axis extends Node {
	private axis: FlexAxis;
	private alignment: FlexAlignment = "center";
	private gap: number = 5;
	private children: Node[] = [];

	constructor(axis: FlexAxis) {
		super();
		this.axis = axis;
	}

	addChild(child: Node) {
		this.children.push(child);
	}

	addChildren(children: Node[]) {
		this.children.push(...children);
	}

	setGap(gap: number): Axis {
		this.gap = gap;
		return this;
	}

	setAlignment(alignment: FlexAlignment): Axis {
		this.alignment = alignment;
		return this;
	}

	async render(defs: FontDefs): Promise<RenderResult> {
		const items = await Promise.all(this.children.map((node) => node.render(defs)));

		const isRow = this.axis === "row";
		const crossAxisMax = Math.max(...items.map((item) => (isRow ? item.height : item.width)));

		let current = 0;

		const children = items.map((item, index) => {
			const crossSize = isRow ? item.height : item.width;
			const mainSize = isRow ? item.width : item.height;

			let crossOffset = 0;
			if (this.alignment === "center") crossOffset = (crossAxisMax - crossSize) / 2;
			else if (this.alignment === "end") crossOffset = crossAxisMax - crossSize;

			const itemX = isRow ? current : crossOffset;
			const itemY = isRow ? crossOffset : current;

			current += mainSize + (index < items.length - 1 ? this.gap : 0);

			return `<g transform="translate(${itemX}, ${itemY})">${item.svg}</g>`;
		});

		const totalWidth = isRow ? current : crossAxisMax;
		const totalHeight = isRow ? crossAxisMax : current;

		return {
			svg: `<g>\n${children.join("\n")}\n</g>`,
			width: totalWidth,
			height: totalHeight
		};
	}
}

export class Row extends Axis {
	constructor(children?: Node[]) {
		super("row");

		if (children !== undefined) {
			this.addChildren(children);
		}
	}
}

export class Column extends Axis {
	constructor(children?: Node[]) {
		super("column");

		if (children !== undefined) {
			this.addChildren(children);
		}
	}
}

export class Label extends Node {
	private str: string;
	private font: FontData;
	private scale: number;
	private color?: Color;

	constructor(str: string, font: FontData, scale: number = 0.3, color?: Color) {
		super();
		this.str = str;
		this.font = font;
		this.scale = scale;
		this.color = color;
	}

	setScale(scale: number): Label {
		this.scale = scale;
		return this;
	}

	async render(defs: FontDefs): Promise<RenderResult> {
		const rendered = await renderFont(this.str, this.font, defs);

		const filter = this.color === undefined ? "" : ` filter="url(#${defs.filter(this.color)})"`;
		const svg = `<g transform="scale(${this.scale})"${filter}>${rendered.svg}</g>`;

		return {
			svg,
			width: rendered.width * this.scale,
			height: rendered.height * this.scale
		};
	}
}

export class Image extends Node {
	private url: string;
	private width: number;
	private height: number;

	constructor(url: string, width: number, height: number) {
		super();
		this.url = url;
		this.width = width;
		this.height = height;
	}

	async render(_defs: FontDefs): Promise<RenderResult> {
		const svg = await fetchImageElement(this.url, this.width, this.height);

		return {
			svg,
			width: this.width,
			height: this.height
		};
	}
}

export class Backdrop extends Node {
	private url: string;
	private width: number;
	private height: number;
	private child: Node;

	constructor(url: string, width: number, height: number, child: Node) {
		super();
		this.url = url;
		this.width = width;
		this.height = height;
		this.child = child;
	}

	async render(defs: FontDefs): Promise<RenderResult> {
		const [image, child] = await Promise.all([
			fetchImageElement(this.url, this.width, this.height),
			this.child.render(defs)
		]);

		const x = (this.width - child.width) / 2;
		const y = (this.height - child.height) / 2;

		const svg = `${image}\n<g transform="translate(${x}, ${y})">${child.svg}</g>`;

		return {
			svg,
			width: this.width,
			height: this.height
		};
	}
}

async function fetchImageElement(url: string, width: number, height: number): Promise<string> {
	const response = url.startsWith("http://assets/")
		? await env.ASSETS.fetch(url)
		: await fetch(url);

	if (!response.ok) {
		throw new Error(
			`failed to fetch image "${url}": ${response.status} ${response.statusText}`
		);
	}

	const buffer = Buffer.from(await response.arrayBuffer());
	const base64 = buffer.toString("base64");
	const type = getImageType(url);

	return `<image width="${width}" height="${height}" href="data:${type};base64,${base64}" />`;
}

function getImageType(url: string): string {
	if (url.endsWith(".png")) return "image/png";
	if (url.endsWith(".webp")) return "image/webp";

	throw new Error(`unsupported image format "${url}" (only png and webp are supported)`);
}
