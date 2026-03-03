import { init } from 'z3-solver';

const { Context } = await init();
const { Solver, Int, Distinct, Or, Not } = new Context("main");

const PET = {
  CAT: 0,
  DOG: 1,
  FISH: 2,
  BIRD: 3,
};

const bob = Int.const('bobPet');
const mary = Int.const('maryPet');
const cathy = Int.const('cathyPet');
const sue = Int.const('suePet');

const solver = new Solver();

const allPets = Object.values(PET);
const inDomain = (v) => Or(...allPets.map((p) => v.eq(p)));
solver.add(inDomain(bob), inDomain(mary), inDomain(cathy), inDomain(sue));

solver.add(Distinct(bob, mary, cathy, sue));

solver.add(bob.eq(PET.DOG));

solver.add(sue.eq(PET.BIRD));

solver.add(Not(mary.eq(PET.FISH)));

if (await solver.check() !== "sat") {
  console.log("unsat. No solution under the current constraints.");
  process.exit(1);
}

const model = solver.model();
const decodePet = (val) => {
  const n = parseInt(val.toString());
  const entry = Object.entries(PET).find(([, v]) => v === n);
  return entry ? entry[0] : `UNKNOWN(${n})`;
};

console.log("sat. One solution:");
console.log(`bob   -> ${decodePet(model.eval(bob))}`);
console.log(`mary  -> ${decodePet(model.eval(mary))}`);
console.log(`cathy -> ${decodePet(model.eval(cathy))}`);
console.log(`sue   -> ${decodePet(model.eval(sue))}`);
