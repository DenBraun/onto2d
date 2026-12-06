// A bug report from the page: the address of the bug form of the repository
// with its field "Environment and version" filled in, so that the visitor
// only writes what happened. No DOM access.

const FORM = "https://github.com/DenBraun/Onto2D/issues/new";
/** The form of the repository that the report opens, and the field of it that the page fills in. */
export const TEMPLATE = { file: "bug_report.yml", field: "environment" };

/**
 * @param {string} about what the report is about: the title of the form starts with it
 * @param {string[]} lines what the page knows about itself, a line each
 */
export function reportAddress(about, lines) {
  return `${FORM}?${new URLSearchParams({ template: TEMPLATE.file, title: `[Bug]: ${about}`, [TEMPLATE.field]: lines.join("\n") })}`;
}
