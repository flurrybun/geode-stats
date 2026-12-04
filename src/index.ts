import { render } from "./render-main";

interface BaseRequest<T> {
	error: string;
	payload: T;
}

interface ServerMod {
	id: string;
	featured: boolean;
	developers: {
		id: number;
		username: string;
		display_name: string;
		is_owner: boolean;
	}[];
	download_count: number;
	versions: {
		name: string;
		geode: string;
		version: string;
		gd: GDVersion;
		mod_id: string;
	}[];
	created_at: string;
	updated_at: string;
}

type GDVersion = {
	win: string | null;
	"mac-intel": string | null;
	"mac-arm": string | null;
	ios: string | null;
	android32: string | null;
	android64: string | null;
};

const pattern = new URLPattern({ pathname: "/:mod" });

export default {
	async fetch(request): Promise<Response> {
		const match = pattern.exec(request.url);

		const modId = match?.pathname.groups.mod ?? "geode.node-ids";

		const response = await fetch(`https://api.geode-sdk.org/v1/mods/${modId}`);

		if (!response.ok) {
			throw new Error(
				`failed to fetch mod info for "${modId}": ${response.status} ${response.statusText}`
			);
		}

		const res = (await response.json()) as BaseRequest<ServerMod>;

		if (res.error) {
			throw new Error(`failed to fetch mod info for "${modId}": ${res.error}`);
		}

		const mod = res.payload;
		const version = mod.versions.at(0);

		if (version === undefined) {
			throw new Error(`failed to fetch mod info for "${mod}": no versions found`);
		}

		const svg = await render({
			name: version.name,
			developers: mod.developers.map((dev) => dev.display_name),
			version: version.version,
			downloads: mod.download_count,
			lastUpdated: mod.updated_at,
			gd: getGDVersion(version.gd),
			logoUrl: `https://cdn.geode-sdk.org/mods/${mod.id}/logo.png`
		});

		return new Response(svg, {
			headers: {
				"Content-Type": "image/svg+xml; charset=utf-8",
				"Cache-Control": "public, max-age=3600"
			}
		});
	}
} satisfies ExportedHandler<Env>;

function getGDVersion(gd: GDVersion) {
	const versions = Object.values(gd).filter((version) => version !== null);

	let max = -1;
	let maxIdx = -1;

	for (let i = 0; i < versions.length; i++) {
		const num = parseFloat(versions[i]);
		if (num > max) {
			max = num;
			maxIdx = i;
		}
	}

	return versions[maxIdx];
}
