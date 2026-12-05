<script lang="ts">
	let modId = $state(getRandomModId());
	let copied = $state(false);

	const id = $derived(modId.trim());
	const url = $derived(`https://geode-stats.bun.garden/${id}`);
	const code = $derived(`<a href="https://geode-sdk.org/mods/${id}"><img src="${url}" alt="${id}"></a>`);

	let timeout: number | undefined;

	function handleCopy() {
		navigator.clipboard.writeText(code);
		copied = true;
		clearTimeout(timeout);
		timeout = setTimeout(() => (copied = false), 1500);
	}

	function getRandomModId() {
		const mods = [
			"geode.node-ids",
			"dankmeme.globed2",
			"fleym.nongd",
			"thesillydoggo.qolmod",
			"geode.custom-keybinds",
			"eclipse.eclipse-menu",
			"cdc.level_thumbnails",
			"cvolton.betterinfo",
			"hiimjustin000.more_icons",
			"elohmrow.death_tracker",
			"syzzi.click_between_frames",
			"mat.run-info",
			"firee.object-workshop",
			"alphalaneous.alphas-ui-pack",
			"alphalaneous.alphas-ui-pack",
			"alk.allium",
			"geode.devtools",
			"iliashdz.bismuth",
			"ninkaz.editor_utils",
			"alphalaneous.tinker"
		];

		return mods[Math.floor(Math.random() * mods.length)];
	}

	function handleRandom() {
		modId = getRandomModId();
	}
</script>

<main>
	<div class="before"></div>
	<div class="after"></div>
	<div class="content">
		<section class="header">
			<h1>
				<span>geode-stats</span>
				<a class="github" href="https://github.com/flurrybun/geode-stats" aria-label="Github Repo"></a>
			</h1>
			<p class="grow">beautiful readme header images for geode mods</p>
		</section>

		<section>
			<label for="mod-id">mod id</label>
			<div class="code-row">
				<input id="mod-id" type="text" bind:value={modId} />
				<button onclick={handleRandom}>random</button>
			</div>
		</section>

		<section>
			<h2>markdown</h2>
			<p>put this at the top of your readme file.</p>
			<div class="code-row">
				<pre><code>{code}</code></pre>
				<button onclick={handleCopy}>
					{copied ? "copied!" : "copy"}
				</button>
			</div>
		</section>

		<section>
			<h2>preview</h2>
			<img src={url} alt={id} />
		</section>
	</div>
</main>

<style>
	*, *::before, *::after {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
	}

	input, button {
		font: inherit;
	}

	:global(body) {
		margin: 0;
		height: 100dvh;
		overflow: hidden;
		background-color: #F6F8FA;
		/* background-image: url("./assets/background.svg");
		background-size: 2613px 1729px;
		background-position: center;
		background-repeat: no-repeat;
		background-attachment: fixed; */
	}

	main {
		position: relative;
		width: 1000px;
		height: 100dvh;
		/* display: grid;
		place-items: center; */
		/* display: flex; */
		/* align-items: center; */
		margin: auto;
		font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji";
		color: #1F2328;
		background-color: white;
		border-left: 1px solid #D1D9E0;
		border-right: 1px solid #D1D9E0;
	}

	.content {
		padding: 3rem;
	}

	.before {
		position: absolute;
		left: 0;
		transform: translateX(calc(-100% - 20px));
		width: 864px;
		height: 1727px;
		background-image: url("./assets/bg-left.svg");
		background-size: 864px 1727px;
		background-position: center;
		background-repeat: no-repeat;
		background-attachment: fixed;
	}

	.after {
		position: absolute;
		right: 0;
		transform: translateX(calc(100% + 20px));
		width: 1000px;
		height: 1727px;
		background-image: url("./assets/bg-right.svg");
		background-size: 1000px 1727px;
		background-position: center;
		background-repeat: no-repeat;
		background-attachment: fixed;
	}

	.header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding-bottom: 10px;
		/* margin-bottom: 15px; */
		border-bottom: 1px solid #D1D9E0;

	}

	.github {
		width: 24px;
		height: 24px;
		background-image: url("./assets/github.svg");
		/* background-color: #58636E;
		mask: url("./assets/github.svg") no-repeat center / contain; */
	}

	.github:hover {
		opacity: 0.8;
	}

	h1 {
		font-size: 1.75rem;
		display: flex;
		align-items: center;
		gap: 10px;
	}

	input {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #D1D9E0;
		border-radius: 6px;
	}

	section {
		margin-bottom: 2rem;
	}

	h2, label {
		display: block;
		font-weight: 600;
		font-size: 1.1rem;
		margin-bottom: 10px;
	}

	.code-row {
		margin-top: 10px;
		display: flex;
		gap: 5px;
	}

	pre {
		padding: 0.75rem 1rem;
		border-radius: 6px;
		background: #F6F8FA;
		overflow-x: auto;
	}

	code {
		font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
		font-size: 0.875rem;
	}

	button {
		padding: 0.4rem 1rem;
		border: 1px solid #D1D9E0;
		border-radius: 6px;
		background: #F6F8FA;
		cursor: pointer;
	}

	button:hover {
		background: #EFF2F5;
	}

	img {
		width: 100%;
		aspect-ratio: 1280 / 400;
		object-fit: cover;
		display: block;
	}
</style>
