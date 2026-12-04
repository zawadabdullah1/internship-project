import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateLeadQualification,
  getQualificationCategory,
  getQualificationStatus,
} from "../src/services/leadQualificationService.js";

test("qualification awards 20 points for each satisfied criterion", () => {
  const result = calculateLeadQualification({
    businessName: "Example Studio",
    industry: "Technology",
    location: "Sample City",
    description: "A fictional technology studio.",
    email: "hello@example.test",
    website: "https://example.test",
    phone: "+1 202 555 0100",
  });

  assert.equal(result.score, 100);
  assert.equal(result.category, "High Potential");
  assert.equal(result.status, "Qualified");
  assert.equal(result.criteria.filter((criterion) => criterion.earned).length, 5);
});

test("invalid contacts and incomplete profiles do not earn points", () => {
  const result = calculateLeadQualification({
    businessName: "Example Studio",
    industry: "Other",
    location: "",
    description: "",
    email: "not-an-email",
    website: "javascript:alert(1)",
    phone: "",
  });

  assert.equal(result.score, 0);
  assert.equal(result.category, "Low Potential");
  assert.equal(result.status, "Unqualified");
});

test("Other is not treated as a relevant industry and score thresholds are exact", () => {
  const otherIndustry = calculateLeadQualification({
    businessName: "Example Services",
    industry: "Other",
    location: "Sample City",
    description: "A fictional business.",
    email: "contact@example.test",
    website: "example.test",
    phone: "+1 202 555 0100",
  });

  assert.equal(otherIndustry.score, 80);
  assert.equal(otherIndustry.category, "High Potential");
  assert.equal(getQualificationCategory(79), "Medium Potential");
  assert.equal(getQualificationCategory(50), "Medium Potential");
  assert.equal(getQualificationCategory(49), "Low Potential");
  assert.equal(getQualificationStatus(80), "Qualified");
  assert.equal(getQualificationStatus(50), "Pending");
  assert.equal(getQualificationStatus(49), "Unqualified");
});
