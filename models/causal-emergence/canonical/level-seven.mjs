import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { SOCIAL_ANIMAL_RECORDS, SCOPES as animalScopes } from "./social-animals.mjs";
import { SOCIAL_INSTITUTION_RECORDS, SCOPES as institutionScopes } from "./social-institutions.mjs";
import { SOCIAL_INFORMATION_RECORDS, SCOPES as informationScopes } from "./social-information.mjs";
import { SOCIAL_HOLIDAY_RECORDS, SCOPES as holidayScopes } from "./social-holidays.mjs";

const groups = [SOCIAL_ANIMAL_RECORDS, SOCIAL_INSTITUTION_RECORDS, SOCIAL_INFORMATION_RECORDS, SOCIAL_HOLIDAY_RECORDS];
const inventories = new Map();
export const SOCIAL_SYSTEMS_RECORDS = Object.fromEntries(
  ["sources", "entities", "claims", "relations", "studies", "comparisons", "readiness"].map((kind) => {
    const records = new Map();
    for (const group of groups) for (const record of group[kind]) {
      const id = kind === "readiness" ? record.nodeId : record.id;
      assert.ok(!records.has(id), `Duplicate Level-7 ${kind}: ${id}`);
      records.set(id, record);
    }
    inventories.set(kind, records);
    return [kind, [...records.values()]];
  })
);
export const SOCIAL_SYSTEMS_SCOPES = [...animalScopes, ...institutionScopes, ...informationScopes, ...holidayScopes].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
export const SOCIAL_SYSTEMS_CLAIM_IDS = new Set(SOCIAL_SYSTEMS_RECORDS.claims.map((record) => record.id));
export const SOCIAL_SYSTEMS_STUDY_TYPES = new Map(SOCIAL_SYSTEMS_RECORDS.studies.map((record) => [record.id, record.studyType]));
export function isReviewedSocialSystemsRecord(kind, record) {
  const expected = inventories.get(kind)?.get(kind === "readiness" ? record.nodeId : record.id);
  return expected !== undefined && isDeepStrictEqual(record, expected);
}
export function isReviewedSocialSystemsDescription(relation) {
  return relation.kind === "descriptive" && isReviewedSocialSystemsRecord("relations", relation);
}
