export default {
	async fetch(request, env, ctx) {
		const url = new URL(request.url);
		const path = url.pathname;
		const method = request.method;

		// Log pra gente ver no terminal o que está chegando
		console.log("Incoming request:", method, path);

		// Rota: GET /chapters/{n}
		if (method === "GET" && path.startsWith("/chapters/")) {
			const parts = path.split("/"); // ["", "chapters", "1"]
			const chapterNumber = parts[2] || "";
			return handleGetChapter(chapterNumber, env);
		}

		// Rota: GET /image/{id}
		if (method === "GET" && path.startsWith("/image/")) {
			const fileId = path.replace("/image/", "");
			return handleGetImage(fileId, env);
		}

		return new Response("Not found", { status: 404 });
	},
};

/**
 * Retorna JSON no formato:
 * {
 *   "files": [
 *     { "id": "...", "name": "pagina1.jpg" }
 *   ]
 * }
 */
async function handleGetChapter(chapterNumber, env) {
	if (!chapterNumber) {
		return jsonResponse({ error: "Capítulo inválido" }, 400);
	}

	const folderId = getFolderIdForChapter(chapterNumber, env);
	if (!folderId) {
		return jsonResponse(
			{ error: "Capítulo não encontrado" },
			404
		);
	}

	const apiKey = env.DRIVE_API_KEY;

	const driveUrl = new URL("https://www.googleapis.com/drive/v3/files");
	driveUrl.searchParams.set("key", apiKey);
	driveUrl.searchParams.set("q", `'${folderId}' in parents and trashed = false`);
	driveUrl.searchParams.set("fields", "files(id, name, mimeType)");
	driveUrl.searchParams.set("orderBy", "name");

	const res = await fetch(driveUrl.toString());

	if (!res.ok) {
		const text = await res.text();
		return jsonResponse(
			{ error: "Drive error", detail: text },
			502
		);
	}

	const data = await res.json();
	const files = (data.files || [])
		.filter((f) => f.mimeType && f.mimeType.startsWith("image/"))
		.map((f) => ({
			id: f.id,
			name: f.name,
		}));

	return jsonResponse({ files }, 200);
}

/**
 * Proxy de imagem: /image/{id} → conteúdo da imagem
 */
async function handleGetImage(fileId, env) {
	if (!fileId) {
		return jsonResponse({ error: "ID inválido" }, 400);
	}

	const apiKey = env.DRIVE_API_KEY;

	const url = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${apiKey}`;

	const res = await fetch(url);

	if (!res.ok) {
		const text = await res.text();
		return jsonResponse(
			{ error: "Drive error", detail: text },
			502
		);
	}

	const headers = new Headers(res.headers);

	if (!headers.get("Content-Type")) {
		headers.set("Content-Type", "image/jpeg");
	}

	headers.set("Access-Control-Allow-Origin", "https://omnitrixlegacy.github.io");

	return new Response(res.body, {
		status: 200,
		headers,
	});
}

/**
 * Mapeia número do capítulo para ID da pasta do Drive.
 * Lê de secrets do Worker.
 */
function getFolderIdForChapter(chapterNumber, env) {
	const map = {
		"1": env.CHAPTER1_FOLDER_ID,
		"2": env.CHAPTER2_FOLDER_ID,
		"3": env.CHAPTER3_FOLDER_ID,
		"4": env.CHAPTER4_FOLDER_ID,
		"5": env.CHAPTER5_FOLDER_ID,
	};
	return map[chapterNumber];
}

function jsonResponse(obj, status = 200) {
	return new Response(JSON.stringify(obj), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Access-Control-Allow-Origin": "https://omnitrixlegacy.github.io",
		},
	});
}
