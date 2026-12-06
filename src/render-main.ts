import { fromNowAbbreviated } from "./date";
import { getFonts } from "./font-data";
import { Backdrop, Column, Image, Label, Row } from "./node";

export interface RenderInfo {
	name: string;
	developers: string[];
	version: string;
	downloads: number;
	lastUpdated: string;
	gd: string;
	logoUrl: string;
}

export async function render(info: RenderInfo) {
	const { bigFont, goldFont } = await getFonts();
	const root = new Backdrop(
		"http://assets/backdrop.webp",
		1280,
		400,
		new Column([
			new Row([
				new Image(info.logoUrl, 117.5, 117.5),
				new Column([
					new Row([
						new Label(truncate(info.name, 30), bigFont),
						new Label(info.version, bigFont, 0.25, [112, 235, 41])
					]),
					new Label(formatDevelopers(info.developers), goldFont, 0.33)
				])
					.setGap(10)
					.setAlignment("start")
			]).setGap(20),
			new Row(
				[
					new Row([
						new Image("http://assets/download.png", 32.1, 32.1),
						new Label(abbreviateNumber(info.downloads), bigFont, 0.27)
					]),
					new Row([
						new Image("http://assets/recent.png", 34.3, 32.1),
						new Label(
							serverTimestampToAgoString(info.lastUpdated) ?? "Unknown",
							bigFont,
							0.27
						)
					]),
					new Row([
						new Image("http://assets/version.png", 35.5, 32.1),
						new Label(info.gd, bigFont, 0.27)
					])
				].map((row) => row.setGap(10))
			).setGap(30)
		]).setGap(30)
	);

	return await root.renderAsBase();
}

function abbreviateNumber(num: number): string {
	return Intl.NumberFormat("en-US", {
		notation: "compact",
		maximumSignificantDigits: 3,
		roundingMode: "trunc"
	}).format(num);
}

function serverTimestampToAgoString(timestamp: string): string | undefined {
	const stamp = Date.parse(timestamp);
	if (isNaN(stamp)) return undefined;

	return fromNowAbbreviated(stamp);
}

function formatDevelopers(developers: string[]) {
	const devs = new Intl.ListFormat("en", {
		style: "long",
		type: "conjunction"
	}).format(developers);

	return truncate(`By ${devs}`, 35);
}

function truncate(str: string, max: number): string {
	const ELLIPSIS = "...";

	if (str.length <= max) return str;
	if (max <= ELLIPSIS.length) return ELLIPSIS.slice(0, max);

	return str.slice(0, max - ELLIPSIS.length) + ELLIPSIS;
}
