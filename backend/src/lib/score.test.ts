
import { computeScore, hasBudgetOverlap } from "./score";
import { strict as assert } from "node:assert";

// My profile
const me = {
  budgetMin: 5000,
  budgetMax: 11000,
  area: "Gomti Nagar",
  sleepType: "early",
  cleanliness: 4,
  food: "veg",
  smoking: false,
  drinking: false,
  guestPolicy: "sometimes"
};

// Test 1: Identical profile
const same = { ...me };

// Test 2: Different preferences
const opposite = {
  ...me,
  area: "Hazratganj",
  sleepType: "night",
  cleanliness: 1,
  food: "nonveg",
  smoking: true,
  drinking: true,
  guestPolicy: "often"
};

// Test 3: Partial match
const partial = {
  ...me,
  budgetMin: 8000,
  budgetMax: 13000,
  cleanliness: 3,
  guestPolicy: "rare"
};

// Test 4: No budget overlap
const noOverlap = {
  ...me,
  budgetMin: 15000,
  budgetMax: 20000
};

assert.equal(computeScore(me, same), 100);
console.log("Test 1 PASSED: Identical profile = 100");

assert.equal(computeScore(me, opposite), 35);
console.log("Test 2 PASSED: Opposite profile = 35");

assert.equal(computeScore(me, partial), 80);
console.log("Test 3 PASSED: Partial match = 80");

assert.equal(hasBudgetOverlap(me, noOverlap), false);
assert.equal(computeScore(me, noOverlap), 0);
console.log("Test 4 PASSED: No budget overlap");

console.log("All tests passed successfully!");
