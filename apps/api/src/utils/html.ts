const ENTITIES: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;',
}

function escapeHtml(value: string) {
	return value.replace(/[&<>"']/g, (character) => ENTITIES[character])
}

/** Template tag that escapes every value placed in the HTML. */
export function html(strings: TemplateStringsArray, ...values: string[]) {
	return String.raw({ raw: strings }, ...values.map(escapeHtml))
}
